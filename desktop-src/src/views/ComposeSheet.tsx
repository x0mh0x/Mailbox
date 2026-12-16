import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react'
import { toMailboxError } from '../api/client'
import type {
  ComposeContentType,
  ComposeMode,
  ComposePayload,
  DraftAttachment,
  DraftResult,
  ImproveAction,
  ImproveDraftOptions,
  ImproveDraftResult,
  ImproveTone,
  MailAccount,
  MailContact,
  MailDraft,
  MailMessageDetail,
  MailboxErrorInfo,
  ReplyDraftOptions,
  ReplyDraftResult,
  ReplyIntent,
  ReplyLength,
  ReplyTone,
  SendResult,
  SmartComposeOptions,
  SmartComposeResult,
  SubjectLinesResult,
  UploadedAttachment,
} from '../api/types'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import { TextArea, TextInput } from '../components/Input'
import { RichTextEditor, htmlToText, textToHtml } from '../components/RichTextEditor'
import { SegmentedControl } from '../components/SegmentedControl'

export interface ComposeSheetProps {
  account: MailAccount | null
  contacts: MailContact[]
  mode?: ComposeMode
  sourceMessage?: MailMessageDetail | null
  draft?: MailDraft | null
  initialBody?: string | null
  onClose: () => void
  onSaveDraft: (payload: ComposePayload) => Promise<DraftResult>
  onSend: (payload: ComposePayload) => Promise<SendResult>
  onReply: (messageId: string, payload: ComposePayload) => Promise<SendResult>
  onForward: (messageId: string, payload: ComposePayload) => Promise<SendResult>
  onUploadAttachment: () => Promise<UploadedAttachment | null>
  onDraftReply: (
    messageId: string,
    options: ReplyDraftOptions
  ) => Promise<ReplyDraftResult>
  onImproveDraft: (options: ImproveDraftOptions) => Promise<ImproveDraftResult>
  onSmartCompose: (options: SmartComposeOptions) => Promise<SmartComposeResult>
  onSuggestSubjects: (text: string) => Promise<SubjectLinesResult>
}

type RecipientKey = 'to' | 'cc' | 'bcc'
type RecipientMap = Record<RecipientKey, string[]>
type DraftMap = Record<RecipientKey, string>

interface ComposeErrors {
  to?: string
  cc?: string
  bcc?: string
  subject?: string
  body?: string
  general?: string
}

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

function normalizeEmail(raw: string): string {
  const text = raw.trim()
  const match = text.match(/<([^<>@\s]+@[^<>@\s]+)>/)
  return (match ? match[1] : text).trim()
}

function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value)
}

function generateIdempotencyKey(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return `mailbox-${crypto.randomUUID()}`
    }
  } catch {
    // fall through
  }
  return `mailbox-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('') || 'Z'
}

function formatBytes(size: number): string {
  if (!size || size < 0) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function initialSubject(mode: ComposeMode, source: MailMessageDetail | null | undefined): string {
  if (!source) return ''
  const base = source.subject || ''
  if (!base) return ''
  if (mode === 'reply') return /^re:/i.test(base) ? base : `Re: ${base}`
  if (mode === 'forward') return /^(fwd|fw):/i.test(base) ? base : `Fwd: ${base}`
  return ''
}

function parseDraft(raw: string): { emails: string[]; invalid?: string } {
  const items = raw
    .split(/[,;]/)
    .map((item) => item.trim())
    .filter(Boolean)
  const emails: string[] = []
  for (const item of items) {
    const email = normalizeEmail(item)
    if (!isValidEmail(email)) return { emails: [], invalid: item }
    emails.push(email)
  }
  return { emails }
}

export function filterContactSuggestions(
  contacts: MailContact[],
  query: string,
  exclude: string[]
): MailContact[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const excluded = new Set(exclude.map((email) => email.trim().toLowerCase()))
  const seen = new Set<string>()
  const matches: MailContact[] = []
  for (const contact of contacts) {
    const email = String(contact.email || '').trim()
    const lowered = email.toLowerCase()
    if (!email || !lowered.includes('@') || excluded.has(lowered) || seen.has(lowered)) {
      continue
    }
    const name = String(contact.name || '').trim()
    if (!name.toLowerCase().includes(needle) && !lowered.includes(needle)) continue
    seen.add(lowered)
    matches.push({ name: name || email, email })
    if (matches.length >= 6) break
  }
  return matches
}

interface RecipientFieldProps {
  label: string
  recipients: string[]
  draft: string
  onDraftChange: (value: string) => void
  onCommit: () => void
  onRemove: (email: string) => void
  error?: string
  placeholder?: string
  autoFocus?: boolean
  action?: ReactNode
  suggestions?: MailContact[]
  onPick?: (email: string) => void
}

function RecipientField({
  label,
  recipients,
  draft,
  onDraftChange,
  onCommit,
  onRemove,
  error,
  placeholder,
  autoFocus,
  action,
  suggestions = [],
  onPick,
}: RecipientFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const inputId = useId()
  const listId = useId()
  const [focused, setFocused] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const matches = filterContactSuggestions(suggestions, draft, recipients)
  const showSuggestions = focused && matches.length > 0
  const activeContact = activeIndex >= 0 && activeIndex < matches.length ? matches[activeIndex] : null

  useEffect(() => {
    setActiveIndex(-1)
  }, [draft])

  function handleKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape' && showSuggestions) {
      event.preventDefault()
      event.stopPropagation()
      setFocused(false)
      setActiveIndex(-1)
      return
    }
    if (showSuggestions && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      setActiveIndex((current) => {
        if (event.key === 'ArrowDown') return current < matches.length - 1 ? current + 1 : 0
        return current > 0 ? current - 1 : matches.length - 1
      })
      return
    }
    if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
      if (event.key === 'Enter' && showSuggestions && activeContact && onPick) {
        event.preventDefault()
        onPick(activeContact.email)
        setActiveIndex(-1)
        return
      }
      if (draft.trim()) {
        event.preventDefault()
        onCommit()
      } else if (event.key === 'Enter') {
        event.preventDefault()
      }
      return
    }
    if (event.key === 'Backspace' && !draft && recipients.length) {
      onRemove(recipients[recipients.length - 1]!)
    }
  }

  return (
    <div className="mb-field">
      <div className="mb-compose-row">
        <label className="mb-label" htmlFor={inputId}>
          {label}
        </label>
        <div className="mb-reader-spacer" />
        {action}
      </div>
      <div className="mb-recipient-wrap">
      <div
        className={`mb-recipient-field ${error ? 'is-invalid' : ''}`.trim()}
        onClick={() => inputRef.current?.focus()}
      >
        {recipients.map((email) => (
          <span className="mb-chip" key={email}>
            {email}
            <button
              type="button"
              aria-label={`Remove ${email}`}
              onClick={(event) => {
                event.stopPropagation()
                onRemove(email)
              }}
            >
              <Icon name="close" size={10} />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={inputId}
          className="mb-recipient-input"
          aria-label={label}
          value={draft}
          placeholder={recipients.length ? '' : placeholder}
          autoFocus={autoFocus}
          role="combobox"
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? listId : undefined}
          aria-activedescendant={
            showSuggestions && activeContact ? `${listId}-${activeIndex}` : undefined
          }
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false)
            setActiveIndex(-1)
            if (draft.trim()) onCommit()
          }}
        />
      </div>
      {showSuggestions ? (
        <div
          className="mb-recipient-suggestions"
          id={listId}
          role="listbox"
          aria-label={`${label} suggestions`}
        >
          {matches.map((contact, index) => (
            <button
              type="button"
              role="option"
              aria-selected={index === activeIndex}
              id={`${listId}-${index}`}
              className={`mb-recipient-suggestion ${index === activeIndex ? 'is-active' : ''}`.trim()}
              key={contact.email.toLowerCase()}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => {
                onPick?.(contact.email)
                setActiveIndex(-1)
              }}
            >
              <span className="mb-recipient-suggestion__name">{contact.name}</span>
              <span className="mb-recipient-suggestion__email">{contact.email}</span>
            </button>
          ))}
        </div>
      ) : null}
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

export function ComposeSheet({
  account,
  contacts,
  mode = 'new',
  sourceMessage = null,
  draft = null,
  initialBody = null,
  onClose,
  onSaveDraft,
  onSend,
  onReply,
  onForward,
  onUploadAttachment,
  onDraftReply,
  onImproveDraft,
  onSmartCompose,
  onSuggestSubjects,
}: ComposeSheetProps) {
  const [to, setTo] = useState<string[]>(() => {
    if (mode === 'reply' && sourceMessage?.senderEmail) return [sourceMessage.senderEmail]
    if (mode === 'draft' && draft) return [...draft.to]
    return []
  })
  const [cc, setCc] = useState<string[]>(() => (mode === 'draft' && draft ? [...draft.cc] : []))
  const [bcc, setBcc] = useState<string[]>(() => (mode === 'draft' && draft ? [...draft.bcc] : []))
  const [drafts, setDrafts] = useState<DraftMap>({ to: '', cc: '', bcc: '' })
  const [showCc, setShowCc] = useState(
    () => Boolean((mode === 'draft' && draft && (draft.cc.length || draft.bcc.length)))
  )
  const [subject, setSubject] = useState(() =>
    mode === 'draft' && draft ? draft.subject : initialSubject(mode, sourceMessage)
  )
  const [body, setBody] = useState(() => (mode === 'draft' && draft ? draft.content : initialBody ?? ''))
  const [contentType, setContentType] = useState<ComposeContentType>(() =>
    mode === 'draft' && draft ? draft.contentType : 'plaintext'
  )
  const [attachments, setAttachments] = useState<UploadedAttachment[]>([])
  const [draftAttachments, setDraftAttachments] = useState<DraftAttachment[]>(() =>
    mode === 'draft' && draft ? [...draft.attachments] : []
  )
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [aiIntent, setAiIntent] = useState<ReplyIntent>('agree')
  const [aiTone, setAiTone] = useState<ReplyTone>('professional')
  const [aiLength, setAiLength] = useState<ReplyLength>('standard')
  const [aiInstruction, setAiInstruction] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [aiModel, setAiModel] = useState<string | null>(null)
  const [improveTone, setImproveTone] = useState<ImproveTone>('professional')
  const [improveBusy, setImproveBusy] = useState(false)
  const [improveError, setImproveError] = useState<string | null>(null)
  const [improveModel, setImproveModel] = useState<string | null>(null)
  const [composePrompt, setComposePrompt] = useState('')
  const [composeTone, setComposeTone] = useState<ReplyTone>('professional')
  const [composeLength, setComposeLength] = useState<ReplyLength>('standard')
  const [composeBusy, setComposeBusy] = useState(false)
  const [composeError, setComposeError] = useState<string | null>(null)
  const [composeModel, setComposeModel] = useState<string | null>(null)
  const [subjectSuggestions, setSubjectSuggestions] = useState<string[] | null>(null)
  const [subjectBusy, setSubjectBusy] = useState(false)
  const [subjectError, setSubjectError] = useState<string | null>(null)
  const [includeSignature, setIncludeSignature] = useState(() => mode !== 'draft')
  const [includeOriginalContent, setIncludeOriginalContent] = useState(true)
  const [draftId, setDraftId] = useState<string | undefined>(() =>
    mode === 'draft' && draft ? draft.draftId : undefined
  )
  const [idempotencyKey, setIdempotencyKey] = useState(() => generateIdempotencyKey())
  const [errors, setErrors] = useState<ComposeErrors>({})
  const [error, setError] = useState<MailboxErrorInfo | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [confirmedRecipients, setConfirmedRecipients] = useState<RecipientMap | null>(null)
  const [busy, setBusy] = useState<'draft' | 'send' | null>(null)
  const dialogRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (typeof document === 'undefined') return
    const previous = document.activeElement as HTMLElement | null
    const dialog = dialogRef.current
    if (dialog) {
      const preferred =
        mode === 'reply'
          ? dialog.querySelector<HTMLElement>('textarea.mb-textarea')
          : dialog.querySelector<HTMLElement>('.mb-recipient-input')
      const fallback = dialog.querySelector<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
      ;(preferred ?? fallback)?.focus()
    }
    return () => {
      if (previous && typeof previous.focus === 'function') {
        if (!('isConnected' in previous) || previous.isConnected) previous.focus()
      }
    }
  }, [mode])

  useEffect(() => {
    if (!confirming || typeof document === 'undefined') return
    const back = dialogRef.current?.querySelector<HTMLElement>('[data-confirm-back]')
    back?.focus()
  }, [confirming])

  function handleDialogKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    if (event.key !== 'Tab' || typeof document === 'undefined') return
    const dialog = dialogRef.current
    if (!dialog) return
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null || element === document.activeElement)
    if (!focusable.length) {
      event.preventDefault()
      return
    }
    const first = focusable[0]!
    const last = focusable[focusable.length - 1]!
    if (event.shiftKey) {
      if (document.activeElement === first || !dialog.contains(document.activeElement)) {
        event.preventDefault()
        last.focus()
      }
    } else if (document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  const contentSignature = JSON.stringify([
    to,
    cc,
    bcc,
    subject,
    body,
    contentType,
    includeSignature,
    includeOriginalContent,
    attachments.map((attachment) => attachment.reference),
    draftAttachments.map((attachment) => attachment.id),
  ])

  useEffect(() => {
    setIdempotencyKey(generateIdempotencyKey())
    setStatus(null)
  }, [contentSignature])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && busy !== 'send') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [busy, onClose])

  function updateRecipients(key: RecipientKey, value: string[]) {
    if (key === 'to') setTo(value)
    else if (key === 'cc') setCc(value)
    else setBcc(value)
  }

  function addRecipients(key: RecipientKey, raw: string): boolean {
    const parsed = parseDraft(raw)
    if (parsed.invalid) {
      setErrors((current) => ({
        ...current,
        [key]: `Invalid email address: ${parsed.invalid}`,
      }))
      return false
    }
    const current = key === 'to' ? to : key === 'cc' ? cc : bcc
    const seen = new Set(current.map((email) => email.toLowerCase()))
    const next = [...current]
    for (const email of parsed.emails) {
      const lowered = email.toLowerCase()
      if (seen.has(lowered)) continue
      seen.add(lowered)
      next.push(email)
    }
    updateRecipients(key, next)
    setDrafts((currentDrafts) => ({ ...currentDrafts, [key]: '' }))
    setErrors((currentErrors) => ({ ...currentErrors, [key]: undefined }))
    return true
  }

  function removeRecipient(key: RecipientKey, email: string) {
    const current = key === 'to' ? to : key === 'cc' ? cc : bcc
    updateRecipients(
      key,
      current.filter((item) => item !== email)
    )
  }

  function prepareRecipients(): { ok: boolean; recipients: RecipientMap } {
    const next: RecipientMap = {
      to: [...to],
      cc: [...cc],
      bcc: [...bcc],
    }
    const nextErrors: ComposeErrors = {}
    for (const key of ['to', 'cc', 'bcc'] as RecipientKey[]) {
      const parsed = parseDraft(drafts[key])
      if (parsed.invalid) {
        nextErrors[key] = `Invalid email address: ${parsed.invalid}`
        continue
      }
      const seen = new Set(next[key].map((email) => email.toLowerCase()))
      for (const email of parsed.emails) {
        const lowered = email.toLowerCase()
        if (seen.has(lowered)) continue
        seen.add(lowered)
        next[key].push(email)
      }
    }
    if (Object.keys(nextErrors).length) {
      setErrors((current) => ({ ...current, ...nextErrors }))
      return { ok: false, recipients: next }
    }
    setTo(next.to)
    setCc(next.cc)
    setBcc(next.bcc)
    setDrafts({ to: '', cc: '', bcc: '' })
    setErrors((current) => ({ ...current, to: undefined, cc: undefined, bcc: undefined }))
    return { ok: true, recipients: next }
  }

  function plainBody(): string {
    return contentType === 'html' ? htmlToText(body) : body
  }

  function validate(recipients: RecipientMap): ComposeErrors {
    const next: ComposeErrors = {}
    if (!account?.accountId) next.general = 'No Zoho account connected.'
    if (mode === 'new' || mode === 'draft') {
      if (!recipients.to.length && !recipients.cc.length && !recipients.bcc.length) {
        next.to = 'Add at least one recipient.'
      }
      if (!subject.trim()) next.subject = 'Add a subject.'
      if (!plainBody().trim()) next.body = 'Write a message.'
    } else if (mode === 'reply') {
      if (!sourceMessage) next.general = 'The source message is no longer available.'
      if (!plainBody().trim()) next.body = 'Write a reply.'
    } else if (mode === 'forward') {
      if (!sourceMessage) next.general = 'The source message is no longer available.'
      if (!recipients.to.length && !recipients.cc.length && !recipients.bcc.length) {
        next.to = 'Add at least one recipient.'
      }
    }
    return next
  }

  function buildPayload(recipients: RecipientMap, includeKey: boolean): ComposePayload {
    const payload: ComposePayload = {
      fromAddress: account?.email ?? '',
      toAddress: recipients.to.join(', '),
      ccAddress: recipients.cc.join(', '),
      bccAddress: recipients.bcc.join(', '),
      subject: subject.trim(),
      content: body,
      contentType,
      includeSignature,
      includeOriginalContent,
      draftId,
    }
    if (attachments.length) {
      payload.attachments = attachments.map((attachment) => attachment.reference)
    }
    if (draftAttachments.length && draft?.messageId) {
      payload.attachmentsCopy = draftAttachments.map((attachment) => ({
        messageId: draft.messageId,
        attachmentId: attachment.id,
      }))
    }
    if (includeKey) payload.idempotencyKey = idempotencyKey
    return payload
  }

  function handleContentTypeChange(next: ComposeContentType) {
    if (next === contentType) return
    setBody((current) => (next === 'html' ? textToHtml(current) : htmlToText(current)))
    setContentType(next)
    setErrors((current) => ({ ...current, body: undefined }))
  }

  async function handleAddAttachment() {
    if (uploading) return
    setUploadError(null)
    setUploading(true)
    try {
      const uploaded = await onUploadAttachment()
      if (uploaded) {
        setAttachments((current) => [...current, uploaded])
      }
    } catch (caught) {
      setUploadError(toMailboxError(caught).message)
    } finally {
      setUploading(false)
    }
  }

  function removeAttachment(index: number) {
    setAttachments((current) => current.filter((_, position) => position !== index))
  }

  async function handleImproveDraft(action: ImproveAction) {
    if (improveBusy) return
    const current = plainBody().trim()
    if (!current) {
      setImproveError('Write a message before using AI improve.')
      return
    }
    setImproveBusy(true)
    setImproveError(null)
    try {
      const result = await onImproveDraft({
        text: current,
        action,
        tone: action === 'change_tone' ? improveTone : undefined,
      })
      const text = result.text.trim()
      setBody(contentType === 'html' ? textToHtml(text) : text)
      setImproveModel(result.model || null)
      setErrors((currentErrors) => ({ ...currentErrors, body: undefined }))
    } catch (caught) {
      setImproveError(toMailboxError(caught).message)
    } finally {
      setImproveBusy(false)
    }
  }

  async function handleSmartCompose() {
    const prompt = composePrompt.trim()
    if (!prompt || composeBusy) return
    setComposeBusy(true)
    setComposeError(null)
    try {
      const result = await onSmartCompose({ prompt, tone: composeTone, length: composeLength })
      const text = result.body.trim()
      if (!subject.trim() && result.subject.trim()) setSubject(result.subject.trim())
      setBody(contentType === 'html' ? textToHtml(text) : text)
      setComposeModel(result.model || null)
      setErrors((current) => ({ ...current, subject: undefined, body: undefined }))
    } catch (caught) {
      setComposeError(toMailboxError(caught).message)
    } finally {
      setComposeBusy(false)
    }
  }

  async function handleSuggestSubjects() {
    const text = plainBody().trim()
    if (!text) {
      setSubjectError('Write a message before suggesting subject lines.')
      return
    }
    if (subjectBusy) return
    setSubjectBusy(true)
    setSubjectError(null)
    setSubjectSuggestions(null)
    try {
      const result = await onSuggestSubjects(text)
      setSubjectSuggestions(result.subjects)
    } catch (caught) {
      setSubjectError(toMailboxError(caught).message)
    } finally {
      setSubjectBusy(false)
    }
  }

  async function handleGenerateReply() {
    if (!sourceMessage || aiBusy) return
    if (aiIntent === 'custom' && !aiInstruction.trim()) {
      setAiError('Add an instruction for the custom reply.')
      return
    }
    setAiBusy(true)
    setAiError(null)
    try {
      const result = await onDraftReply(sourceMessage.id, {
        intent: aiIntent,
        tone: aiTone,
        length: aiLength,
        instruction: aiIntent === 'custom' ? aiInstruction.trim() : undefined,
      })
      const text = result.draft.text.trim()
      setBody(contentType === 'html' ? textToHtml(text) : text)
      setAiModel(result.draft.model || null)
      setErrors((current) => ({ ...current, body: undefined }))
    } catch (caught) {
      setAiError(toMailboxError(caught).message)
    } finally {
      setAiBusy(false)
    }
  }

  function handleReview() {
    setError(null)
    setStatus(null)
    const prepared = prepareRecipients()
    if (!prepared.ok) return
    const validationErrors = validate(prepared.recipients)
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors)
      return
    }
    setErrors({})
    setConfirmedRecipients(prepared.recipients)
    setConfirming(true)
  }

  async function handleConfirmSend() {
    if (!confirmedRecipients || busy) return
    setBusy('send')
    setError(null)
    const payload = buildPayload(confirmedRecipients, true)
    try {
      if (mode === 'reply' && sourceMessage) {
        await onReply(sourceMessage.id, payload)
      } else if (mode === 'forward' && sourceMessage) {
        await onForward(sourceMessage.id, payload)
      } else {
        await onSend(payload)
      }
      onClose()
    } catch (caught) {
      setError(toMailboxError(caught))
      setConfirming(false)
    } finally {
      setBusy(null)
    }
  }

  async function handleSaveDraft() {
    if (busy) return
    setError(null)
    setStatus(null)
    const prepared = prepareRecipients()
    if (!prepared.ok) return
    setBusy('draft')
    try {
      const result = await onSaveDraft(buildPayload(prepared.recipients, false))
      if (result.draftId) setDraftId(result.draftId)
      setStatus('Draft saved to Zoho Mail.')
    } catch (caught) {
      setError(toMailboxError(caught))
    } finally {
      setBusy(null)
    }
  }

  const title =
    mode === 'reply'
      ? 'Reply'
      : mode === 'forward'
        ? 'Forward'
        : mode === 'draft'
          ? 'Edit draft'
          : 'New message'
  const badge =
    mode === 'reply'
      ? 'Reply'
      : mode === 'forward'
        ? 'Forward'
        : mode === 'draft'
          ? 'Draft'
          : 'New'
  const canCompose = Boolean(account?.accountId && account?.email)
  const fromName = account?.displayName || 'No Zoho account connected'
  const fromEmail = account?.email || 'Connect Zoho Mail in Hermes MCP settings'

  return (
    <div
      className="mb-overlay"
      role="presentation"
      onClick={() => {
        if (busy !== 'send') onClose()
      }}
    >
      <section
        ref={dialogRef}
        className="mb-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mb-compose-title"
        aria-describedby="mb-compose-subtitle"
        onClick={(event) => event.stopPropagation()}
        onKeyDown={handleDialogKeyDown}
      >
        <header className="mb-sheet-header">
          <div>
            <h2 className="mb-sheet-title" id="mb-compose-title">
              {title}
            </h2>
            <span className="mb-brand-meta" id="mb-compose-subtitle">Husain · Zoho Mail</span>
          </div>
          <span className="mb-tag">{badge}</span>
          <div className="mb-reader-spacer" />
          <button
            type="button"
            className="mb-icon-button"
            aria-label="Close compose"
            title="Close compose"
            disabled={busy === 'send'}
            onClick={onClose}
          >
            <Icon name="close" size={16} />
          </button>
        </header>

        <div className="mb-sheet-body">
          {error ? (
            <div className="mb-banner mb-banner--danger" role="alert">
              <Icon name="alert" size={14} />
              <div className="mb-banner__body">{error.message}</div>
            </div>
          ) : null}
          {status ? (
            <div className="mb-banner mb-banner--info" role="status">
              <Icon name="check" size={14} />
              <div className="mb-banner__body">{status}</div>
            </div>
          ) : null}
          {errors.general ? (
            <div className="mb-banner mb-banner--warning" role="alert">
              <Icon name="alert" size={14} />
              <div className="mb-banner__body">{errors.general}</div>
            </div>
          ) : null}
          {!canCompose ? (
            <div className="mb-banner mb-banner--warning" role="alert">
              <Icon name="alert" size={14} />
              <div className="mb-banner__body">
                No Zoho account is connected. Reconnect Zoho Mail before composing.
              </div>
            </div>
          ) : null}

          <div className="mb-account-card" aria-label="Sending account">
            <span className="mb-avatar">{initials(fromName)}</span>
            <span className="mb-account-copy">
              <span className="mb-account-name">{fromName}</span>
              <span className="mb-account-meta">From · {fromEmail}</span>
            </span>
          </div>

          {mode !== 'new' && sourceMessage ? (
            <div className="mb-info-banner" role="status">
              <Icon name={mode === 'reply' ? 'reply' : 'forward'} size={14} />
              <span>
                {mode === 'reply'
                  ? `Replying to ${sourceMessage.senderName}`
                  : `Forwarding “${sourceMessage.subject}”`}
              </span>
            </div>
          ) : null}

          {confirming && confirmedRecipients ? (
            <div className="mb-confirm-card">
              <h3 className="mb-confirm-title">Review before sending</h3>
              <div className="mb-banner mb-banner--warning" role="status">
                <Icon name="alert" size={14} />
                <div className="mb-banner__body">
                  Check the recipients and content. Confirming sends this message through Zoho Mail.
                </div>
              </div>
              <dl className="mb-confirm-list">
                <div>
                  <dt>From</dt>
                  <dd>{account?.email || '—'}</dd>
                </div>
                <div>
                  <dt>To</dt>
                  <dd>{confirmedRecipients.to.join(', ') || '—'}</dd>
                </div>
                {confirmedRecipients.cc.length ? (
                  <div>
                    <dt>Cc</dt>
                    <dd>{confirmedRecipients.cc.join(', ')}</dd>
                  </div>
                ) : null}
                {confirmedRecipients.bcc.length ? (
                  <div>
                    <dt>Bcc</dt>
                    <dd>{confirmedRecipients.bcc.join(', ')}</dd>
                  </div>
                ) : null}
                <div>
                  <dt>Subject</dt>
                  <dd>{subject || '(No subject)'}</dd>
                </div>
                <div>
                  <dt>Format</dt>
                  <dd>{contentType === 'html' ? 'HTML' : 'Plain text'}</dd>
                </div>
                {attachments.length || draftAttachments.length ? (
                  <div>
                    <dt>Attachments</dt>
                    <dd>
                      {[
                        ...draftAttachments.map(
                          (attachment) =>
                            `${attachment.name} (${formatBytes(attachment.size)}) · from draft`
                        ),
                        ...attachments.map(
                          (attachment) =>
                            `${attachment.fileName} (${formatBytes(attachment.size)})`
                        ),
                      ].join(', ')}
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt>Signature</dt>
                  <dd>{includeSignature ? 'On' : 'Off'}</dd>
                </div>
              </dl>
              <pre className="mb-confirm-body">
                {(() => {
                  const preview = plainBody()
                  return preview.length > 600 ? `${preview.slice(0, 600)}\n…` : preview
                })()}
              </pre>
            </div>
          ) : (
            <>
              <RecipientField
                label="To"
                recipients={to}
                draft={drafts.to}
                onDraftChange={(value) => setDrafts((current) => ({ ...current, to: value }))}
                onCommit={() => addRecipients('to', drafts.to)}
                onRemove={(email) => removeRecipient('to', email)}
                error={errors.to}
                placeholder="name@example.com"
                suggestions={contacts}
                onPick={(email) => addRecipients('to', email)}
                autoFocus={mode !== 'reply'}
                action={
                  <Button
                    variant="ghost"
                    compact
                    aria-expanded={showCc}
                    onClick={() => setShowCc((value) => !value)}
                  >
                    Cc / Bcc
                  </Button>
                }
              />

              {showCc ? (
                <>
                  <RecipientField
                    label="Cc"
                    recipients={cc}
                    draft={drafts.cc}
                    onDraftChange={(value) => setDrafts((current) => ({ ...current, cc: value }))}
                    onCommit={() => addRecipients('cc', drafts.cc)}
                    onRemove={(email) => removeRecipient('cc', email)}
                    error={errors.cc}
                    placeholder="cc@example.com"
                    suggestions={contacts}
                    onPick={(email) => addRecipients('cc', email)}
                  />
                  <RecipientField
                    label="Bcc"
                    recipients={bcc}
                    draft={drafts.bcc}
                    onDraftChange={(value) => setDrafts((current) => ({ ...current, bcc: value }))}
                    onCommit={() => addRecipients('bcc', drafts.bcc)}
                    onRemove={(email) => removeRecipient('bcc', email)}
                    error={errors.bcc}
                    placeholder="bcc@example.com"
                    suggestions={contacts}
                    onPick={(email) => addRecipients('bcc', email)}
                  />
                </>
              ) : null}

              <div className="mb-subject-field">
                <TextInput
                  label="Subject"
                  placeholder="Subject"
                  value={subject}
                  error={errors.subject}
                  onChange={(event) => {
                    setSubject(event.target.value)
                    setSubjectSuggestions(null)
                  }}
                />
                <Button
                  variant="secondary"
                  compact
                  icon={<Icon name="sparkles" size={14} />}
                  disabled={subjectBusy || !plainBody().trim()}
                  onClick={() => void handleSuggestSubjects()}
                >
                  {subjectBusy ? 'Suggesting…' : 'Suggest'}
                </Button>
              </div>
              {subjectError ? (
                <span className="mb-field-error" role="alert">
                  <Icon name="alert" size={13} />
                  {subjectError}
                </span>
              ) : null}
              {subjectSuggestions?.length ? (
                <div
                  className="mb-subject-suggestions"
                  role="group"
                  aria-label="Suggested subject lines"
                >
                  {subjectSuggestions.map((suggestion, index) => (
                    <button
                      type="button"
                      className="mb-quick-reply"
                      key={index}
                      onClick={() => {
                        setSubject(suggestion)
                        setSubjectSuggestions(null)
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="mb-compose-options">
                <div className="mb-compose-option">
                  <span className="mb-label">Body format</span>
                  <SegmentedControl
                    ariaLabel="Body format"
                    options={[
                      { label: 'Plain text', value: 'plaintext' },
                      { label: 'HTML', value: 'html' },
                    ]}
                    value={contentType}
                    onChange={handleContentTypeChange}
                  />
                </div>
                <div className="mb-compose-checks">
                  <label className="mb-check-row">
                    <input
                      type="checkbox"
                      checked={includeSignature}
                      onChange={(event) => setIncludeSignature(event.target.checked)}
                    />
                    Append Zoho signature
                  </label>
                  {mode !== 'new' ? (
                    <label className="mb-check-row">
                      <input
                        type="checkbox"
                        checked={includeOriginalContent}
                        onChange={(event) => setIncludeOriginalContent(event.target.checked)}
                      />
                      Include original message
                    </label>
                  ) : null}
                </div>
              </div>

              {mode === 'new' ? (
                <section className="mb-ai-reply mb-ai-compose" aria-label="AI smart compose">
                  <div className="mb-ai-reply-head">
                    <span className="mb-ai-reply-title">
                      <Icon name="sparkles" size={14} />
                      AI smart compose
                    </span>
                    {composeModel ? <span className="mb-tag">{composeModel}</span> : null}
                    <span className="mb-reader-spacer" />
                  </div>
                  <div className="mb-ai-compose-row">
                    <input
                      className="mb-input"
                      type="text"
                      aria-label="Describe the email"
                      placeholder='Describe the email, e.g. "Ask Avery to confirm the handoff by Friday"'
                      value={composePrompt}
                      onChange={(event) => setComposePrompt(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault()
                          void handleSmartCompose()
                        }
                      }}
                    />
                    <select
                      className="mb-input mb-select"
                      aria-label="Smart compose tone"
                      value={composeTone}
                      onChange={(event) => setComposeTone(event.target.value as ReplyTone)}
                    >
                      <option value="professional">Professional</option>
                      <option value="friendly">Friendly</option>
                      <option value="direct">Direct</option>
                    </select>
                    <select
                      className="mb-input mb-select"
                      aria-label="Smart compose length"
                      value={composeLength}
                      onChange={(event) => setComposeLength(event.target.value as ReplyLength)}
                    >
                      <option value="short">Short</option>
                      <option value="standard">Standard</option>
                      <option value="detailed">Detailed</option>
                    </select>
                    <Button
                      variant="secondary"
                      compact
                      icon={<Icon name="sparkles" size={14} />}
                      disabled={composeBusy || !composePrompt.trim()}
                      onClick={() => void handleSmartCompose()}
                    >
                      {composeBusy ? 'Writing…' : 'Generate'}
                    </Button>
                  </div>
                  {composeError ? (
                    <span className="mb-field-error" role="alert">
                      <Icon name="alert" size={13} />
                      {composeError}
                    </span>
                  ) : null}
                  <span className="mb-compose-hint">
                    Writes a subject and message you can edit before sending.
                  </span>
                </section>
              ) : null}

              {mode === 'reply' && sourceMessage ? (
                <section className="mb-ai-reply" aria-label="AI reply draft">
                  <div className="mb-ai-reply-head">
                    <span className="mb-ai-reply-title">
                      <Icon name="sparkles" size={14} />
                      AI reply draft
                    </span>
                    {aiModel ? <span className="mb-tag">{aiModel}</span> : null}
                    <span className="mb-reader-spacer" />
                  </div>
                  <div className="mb-ai-reply-controls">
                    <label className="mb-field">
                      <span className="mb-label">Intent</span>
                      <select
                        className="mb-input mb-select"
                        aria-label="Reply intent"
                        value={aiIntent}
                        onChange={(event) => setAiIntent(event.target.value as ReplyIntent)}
                      >
                        <option value="agree">Agree / accept</option>
                        <option value="decline">Decline politely</option>
                        <option value="ask_info">Ask for information</option>
                        <option value="custom">Custom instruction</option>
                      </select>
                    </label>
                    <label className="mb-field">
                      <span className="mb-label">Tone</span>
                      <select
                        className="mb-input mb-select"
                        aria-label="Reply tone"
                        value={aiTone}
                        onChange={(event) => setAiTone(event.target.value as ReplyTone)}
                      >
                        <option value="professional">Professional</option>
                        <option value="friendly">Friendly</option>
                        <option value="direct">Direct</option>
                      </select>
                    </label>
                    <label className="mb-field">
                      <span className="mb-label">Length</span>
                      <select
                        className="mb-input mb-select"
                        aria-label="Reply length"
                        value={aiLength}
                        onChange={(event) => setAiLength(event.target.value as ReplyLength)}
                      >
                        <option value="short">Short</option>
                        <option value="standard">Standard</option>
                        <option value="detailed">Detailed</option>
                      </select>
                    </label>
                  </div>
                  {aiIntent === 'custom' ? (
                    <TextInput
                      label="Instruction"
                      placeholder="e.g. Ask for the invoice by Monday"
                      value={aiInstruction}
                      onChange={(event) => setAiInstruction(event.target.value)}
                    />
                  ) : null}
                  {aiError ? (
                    <span className="mb-field-error" role="alert">
                      <Icon name="alert" size={13} />
                      {aiError}
                    </span>
                  ) : null}
                  <div className="mb-ai-reply-actions">
                    <span className="mb-compose-hint">
                      {plainBody().trim()
                        ? 'Generating replaces the current message body.'
                        : 'Drafts a reply you can edit before sending.'}
                    </span>
                    <div className="mb-reader-spacer" />
                    <Button
                      variant="secondary"
                      compact
                      icon={<Icon name="sparkles" size={14} />}
                      disabled={aiBusy || busy === 'send'}
                      onClick={() => void handleGenerateReply()}
                    >
                      {aiBusy ? 'Drafting…' : 'Generate draft'}
                    </Button>
                  </div>
                </section>
              ) : null}

              {contentType === 'html' ? (
                <RichTextEditor
                  value={body}
                  onChange={setBody}
                  placeholder="Write your message…"
                  error={errors.body}
                />
              ) : (
                <TextArea
                  label="Message"
                  placeholder="Write your message…"
                  value={body}
                  error={errors.body}
                  className="mb-textarea"
                  onChange={(event) => setBody(event.target.value)}
                />
              )}

              <section className="mb-ai-improve" aria-label="AI improve draft">
                <div className="mb-ai-improve-head">
                  <span className="mb-ai-reply-title">
                    <Icon name="sparkles" size={14} />
                    AI improve draft
                  </span>
                  {improveModel ? <span className="mb-tag">{improveModel}</span> : null}
                  <span className="mb-reader-spacer" />
                </div>
                <div className="mb-ai-improve-actions">
                  <Button
                    variant="secondary"
                    compact
                    disabled={improveBusy || busy === 'send' || !plainBody().trim()}
                    onClick={() => void handleImproveDraft('rewrite')}
                  >
                    Rewrite
                  </Button>
                  <Button
                    variant="secondary"
                    compact
                    disabled={improveBusy || busy === 'send' || !plainBody().trim()}
                    onClick={() => void handleImproveDraft('shorten')}
                  >
                    Shorten
                  </Button>
                  <Button
                    variant="secondary"
                    compact
                    disabled={improveBusy || busy === 'send' || !plainBody().trim()}
                    onClick={() => void handleImproveDraft('expand')}
                  >
                    Expand
                  </Button>
                  <span className="mb-ai-improve-tone">
                    <select
                      className="mb-input mb-select mb-ai-tone-select"
                      aria-label="Tone for change tone"
                      value={improveTone}
                      onChange={(event) => setImproveTone(event.target.value as ImproveTone)}
                    >
                      <option value="professional">Professional</option>
                      <option value="friendly">Friendly</option>
                      <option value="direct">Direct</option>
                    </select>
                    <Button
                      variant="secondary"
                      compact
                      disabled={improveBusy || busy === 'send' || !plainBody().trim()}
                      onClick={() => void handleImproveDraft('change_tone')}
                    >
                      Change tone
                    </Button>
                  </span>
                  {improveBusy ? <span className="mb-compose-hint">Improving…</span> : null}
                </div>
                {improveError ? (
                  <span className="mb-field-error" role="alert">
                    <Icon name="alert" size={13} />
                    {improveError}
                  </span>
                ) : null}
                <span className="mb-compose-hint">
                  Rewrites the current message body. You can edit it afterwards.
                </span>
              </section>

              <div className="mb-compose-attachments">
                <div className="mb-compose-row">
                  <span className="mb-label">Attachments</span>
                  <div className="mb-reader-spacer" />
                  <Button
                    variant="secondary"
                    compact
                    icon={<Icon name="attachment" size={14} />}
                    disabled={uploading || attachments.length >= 10}
                    onClick={() => void handleAddAttachment()}
                  >
                    {uploading ? 'Uploading…' : 'Attach file'}
                  </Button>
                </div>
                {draftAttachments.length ? (
                  <ul className="mb-attachment-list" aria-label="Attachments from draft">
                    {draftAttachments.map((attachment, index) => (
                      <li className="mb-attachment" key={`draft-${attachment.id}`}>
                        <Icon name="attachment" size={14} />
                        <span className="mb-attachment__copy">
                          <strong>{attachment.name}</strong>
                          <span className="mb-attachment__meta">
                            {formatBytes(attachment.size)} · From draft
                          </span>
                        </span>
                        <button
                          type="button"
                          className="mb-chip-remove"
                          aria-label={`Remove draft attachment ${attachment.name}`}
                          title="Remove attachment"
                          disabled={uploading}
                          onClick={() =>
                            setDraftAttachments((current) =>
                              current.filter((_, position) => position !== index)
                            )
                          }
                        >
                          <Icon name="close" size={11} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {attachments.length ? (
                  <ul className="mb-attachment-list">
                    {attachments.map((attachment, index) => (
                      <li className="mb-attachment" key={`${attachment.fileName}-${index}`}>
                        <Icon name="attachment" size={14} />
                        <span className="mb-attachment__copy">
                          <strong>{attachment.fileName}</strong>
                          <span className="mb-attachment__meta">
                            {formatBytes(attachment.size)}
                          </span>
                        </span>
                        <button
                          type="button"
                          className="mb-chip-remove"
                          aria-label={`Remove attachment ${attachment.fileName}`}
                          title="Remove attachment"
                          disabled={uploading}
                          onClick={() => removeAttachment(index)}
                        >
                          <Icon name="close" size={11} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : draftAttachments.length ? null : (
                  <span className="mb-compose-hint">
                    Up to 10 MB per file. Executable and script files are blocked.
                  </span>
                )}
                {uploadError ? (
                  <span className="mb-field-error" role="alert">
                    <Icon name="alert" size={13} />
                    {uploadError}
                  </span>
                ) : null}
              </div>
            </>
          )}
        </div>

        <footer className="mb-sheet-footer">
          {confirming ? (
            <>
              <Button
                variant="secondary"
                data-confirm-back="true"
                disabled={busy === 'send'}
                onClick={() => {
                  setConfirming(false)
                  setConfirmedRecipients(null)
                }}
              >
                Back
              </Button>
              <Button
                variant="primary"
                icon={<Icon name="send" size={15} />}
                disabled={busy === 'send' || !canCompose}
                onClick={() => void handleConfirmSend()}
              >
                {busy === 'send' ? 'Sending…' : 'Confirm send'}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="secondary"
                icon={<Icon name="draft" size={15} />}
                disabled={busy !== null || uploading || aiBusy || improveBusy || composeBusy || !canCompose}
                onClick={() => void handleSaveDraft()}
              >
                {busy === 'draft' ? 'Saving…' : 'Save draft'}
              </Button>
              <Button
                variant="primary"
                icon={<Icon name="send" size={15} />}
                disabled={busy !== null || uploading || aiBusy || improveBusy || composeBusy || !canCompose}
                onClick={handleReview}
              >
                Review &amp; send
              </Button>
            </>
          )}
        </footer>
      </section>
    </div>
  )
}
