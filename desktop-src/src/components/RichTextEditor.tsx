import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent as ReactClipboardEvent } from 'react'
import { Icon } from './Icon'

export interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  label?: string
  placeholder?: string
  error?: string
}

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] ?? char)
}

export function textToHtml(text: string): string {
  const normalized = text.replace(/\r\n?/g, '\n')
  if (!normalized.trim()) return ''
  return normalized
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
    .join('')
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_match, code) => {
      const value = Number.parseInt(code, 10)
      return Number.isFinite(value) ? String.fromCodePoint(value) : ''
    })
    .replace(/&#x([0-9a-f]+);/gi, (_match, code) => {
      const value = Number.parseInt(code, 16)
      return Number.isFinite(value) ? String.fromCodePoint(value) : ''
    })
}

export function htmlToText(html: string): string {
  if (!html) return ''
  return decodeEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|blockquote|h[1-6])>/gi, '\n')
      .replace(/<li[^>]*>/gi, '• ')
      .replace(/<[^>]+>/g, '')
  )
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function normalizeUrl(raw: string): string {
  const text = raw.trim()
  if (!text) return ''
  if (/^(https?:|mailto:)/i.test(text)) return text
  if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return ''
  return `https://${text}`
}

export function RichTextEditor({
  value,
  onChange,
  label = 'Message',
  placeholder = 'Write your message…',
  error,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const mountHtmlRef = useRef(value)
  const lastEmittedRef = useRef(value)
  const savedRangeRef = useRef<Range | null>(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return
    if (value !== lastEmittedRef.current) {
      editor.innerHTML = value
      lastEmittedRef.current = value
    }
  }, [value])

  function saveSelection() {
    if (typeof window === 'undefined') return
    const selection = window.getSelection()
    if (!selection || selection.rangeCount === 0) return
    const range = selection.getRangeAt(0)
    if (editorRef.current?.contains(range.commonAncestorContainer)) {
      savedRangeRef.current = range.cloneRange()
    }
  }

  function restoreSelection() {
    const editor = editorRef.current
    if (!editor) return
    editor.focus()
    if (typeof window === 'undefined') return
    const selection = window.getSelection()
    if (!selection) return
    const range = savedRangeRef.current
    if (range && editor.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges()
      selection.addRange(range)
    }
  }

  function emitChange() {
    const html = editorRef.current?.innerHTML ?? ''
    lastEmittedRef.current = html
    onChange(html)
  }

  function runCommand(command: string, argument?: string) {
    restoreSelection()
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return
    document.execCommand(command, false, argument)
    emitChange()
    saveSelection()
  }

  function toggleQuote() {
    restoreSelection()
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return
    const current = String(document.queryCommandValue('formatBlock') || '').toLowerCase()
    document.execCommand('formatBlock', false, current === 'blockquote' ? 'p' : 'blockquote')
    emitChange()
    saveSelection()
  }

  function clearFormatting() {
    restoreSelection()
    if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return
    document.execCommand('removeFormat', false)
    document.execCommand('formatBlock', false, 'p')
    emitChange()
    saveSelection()
  }

  function openLink() {
    saveSelection()
    setLinkOpen(true)
  }

  function applyLink() {
    const url = normalizeUrl(linkUrl)
    if (!url) {
      setLinkOpen(false)
      setLinkUrl('')
      return
    }
    restoreSelection()
    if (typeof document !== 'undefined' && typeof document.execCommand === 'function') {
      const selection = typeof window !== 'undefined' ? window.getSelection() : null
      const collapsed = !selection || selection.isCollapsed
      if (collapsed) {
        document.execCommand(
          'insertHTML',
          false,
          `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`
        )
      } else {
        document.execCommand('createLink', false, url)
      }
    }
    emitChange()
    saveSelection()
    setLinkOpen(false)
    setLinkUrl('')
  }

  function handlePaste(event: ReactClipboardEvent<HTMLDivElement>) {
    // Keep pasted content plain so foreign markup and styles never enter the draft.
    if (typeof document === 'undefined') return
    const text = event.clipboardData?.getData('text/plain')
    if (typeof text !== 'string') return
    event.preventDefault()
    if (typeof document.execCommand === 'function') {
      document.execCommand('insertText', false, text)
      emitChange()
    }
  }

  const tools: Array<{ label: string; icon: 'bold' | 'italic' | 'underline' | 'list' | 'list-ordered' | 'quote' | 'link' | 'clear-format'; run: () => void }> = [
    { label: 'Bold', icon: 'bold', run: () => runCommand('bold') },
    { label: 'Italic', icon: 'italic', run: () => runCommand('italic') },
    { label: 'Underline', icon: 'underline', run: () => runCommand('underline') },
    { label: 'Bulleted list', icon: 'list', run: () => runCommand('insertUnorderedList') },
    { label: 'Numbered list', icon: 'list-ordered', run: () => runCommand('insertOrderedList') },
    { label: 'Quote', icon: 'quote', run: toggleQuote },
    { label: 'Link', icon: 'link', run: openLink },
    { label: 'Clear formatting', icon: 'clear-format', run: clearFormatting },
  ]

  return (
    <div className="mb-field">
      <span className="mb-label">{label}</span>
      <div className={`mb-rich ${error ? 'is-invalid' : ''}`.trim()}>
        <div className="mb-rich-toolbar" role="toolbar" aria-label="Text formatting">
          {tools.map((tool) => (
            <button
              key={tool.label}
              type="button"
              className="mb-rich-tool"
              aria-label={tool.label}
              title={tool.label}
              onMouseDown={(event) => event.preventDefault()}
              onClick={tool.run}
            >
              <Icon name={tool.icon} size={14} />
            </button>
          ))}
        </div>
        {linkOpen ? (
          <div className="mb-rich-link-row">
            <input
              className="mb-input mb-rich-link-input"
              type="url"
              aria-label="Link URL"
              placeholder="https://example.com"
              value={linkUrl}
              autoFocus
              onChange={(event) => setLinkUrl(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  applyLink()
                }
                if (event.key === 'Escape') {
                  event.preventDefault()
                  setLinkOpen(false)
                  setLinkUrl('')
                }
              }}
            />
            <button type="button" className="mb-btn mb-btn--secondary mb-btn--compact" onClick={applyLink}>
              Apply link
            </button>
            <button
              type="button"
              className="mb-btn mb-btn--ghost mb-btn--compact"
              onClick={() => {
                setLinkOpen(false)
                setLinkUrl('')
              }}
            >
              Cancel
            </button>
          </div>
        ) : null}
        <div
          ref={editorRef}
          className="mb-rich-editor"
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          aria-invalid={Boolean(error)}
          data-placeholder={placeholder}
          dangerouslySetInnerHTML={{ __html: mountHtmlRef.current }}
          onInput={() => {
            emitChange()
            saveSelection()
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          onPaste={handlePaste}
        />
      </div>
      {error ? (
        <span className="mb-field-error" role="alert">
          <Icon name="alert" size={13} />
          {error}
        </span>
      ) : null}
    </div>
  )
}
