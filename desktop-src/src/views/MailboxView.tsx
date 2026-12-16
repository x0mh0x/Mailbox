import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { BentoCard } from '../components/BentoCard'
import { Button } from '../components/Button'
import { Icon } from '../components/Icon'
import type { IconName } from '../components/Icon'
import { SegmentedControl } from '../components/SegmentedControl'
import { ThemeSwitch } from '../components/ThemeSwitch'
import { MAILBOX_STYLESHEET } from '../design/tokens'
import { toggleTheme, useHusainTheme } from '../state/theme'
import { closeCompose, openCompose, useComposeIntent } from '../state/ui'
import type {
  MailFilter,
  MailFolder,
  MailMessageSummary,
  MailboxErrorInfo,
  SearchFilters,
  SearchStatus,
} from '../api/types'
import { ComposeSheet } from './ComposeSheet'
import { OrganizePanel } from './OrganizePanel'
import type { MailboxViewActions, MailboxViewState } from './useMailbox'
import { CURRENT_FOLDER_SCOPE } from './useMailbox'

export interface MailboxViewProps {
  state: MailboxViewState
  actions: MailboxViewActions
}

const FILTER_OPTIONS: Array<{ label: string; value: MailFilter }> = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'unread' },
]

const SEARCH_STATUS_OPTIONS: Array<{ label: string; value: SearchStatus }> = [
  { label: 'Any', value: '' },
  { label: 'Unread', value: 'unread' },
  { label: 'Read', value: 'read' },
]

const SHORTCUTS: Array<{ keys: string[]; label: string }> = [
  { keys: ['j', '↓'], label: 'Next message' },
  { keys: ['k', '↑'], label: 'Previous message' },
  { keys: ['r'], label: 'Reply to selected message' },
  { keys: ['f'], label: 'Forward selected message' },
  { keys: ['u'], label: 'Toggle read / unread' },
  { keys: ['e'], label: 'Archive / unarchive' },
  { keys: ['#'], label: 'Move to Trash / restore' },
  { keys: ['/'], label: 'Focus search' },
  { keys: ['?'], label: 'Show keyboard shortcuts' },
  { keys: ['Esc'], label: 'Close dialogs or advanced search' },
]

const TRANSLATE_LANGUAGES = [
  'English',
  'Arabic',
  'Urdu',
  'Hindi',
  'Spanish',
  'French',
  'German',
  'Portuguese',
  'Italian',
  'Chinese',
  'Japanese',
  'Russian',
]

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
  const value = parts.map((part) => part[0]?.toUpperCase() ?? '').join('')
  return value || '?'
}

function formatBytes(size: number): string {
  if (!size || size < 0) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

function formatMessageTime(epochMs: number): string {
  if (!epochMs) return ''
  const date = new Date(epochMs)
  if (Number.isNaN(date.getTime())) return ''
  const now = new Date()
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  if (now.getTime() - date.getTime() < 7 * 24 * 60 * 60 * 1000) {
    return date.toLocaleDateString([], { weekday: 'short' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function messageTimeLabel(message: MailMessageSummary): string {
  return formatMessageTime(message.receivedAt) || message.receivedLabel || ''
}

function formatDetailTime(epochMs: number): string {
  if (!epochMs) return ''
  const date = new Date(epochMs)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function describeSearchFilters(
  filters: SearchFilters,
  folders: MailFolder[],
  selectedFolder: MailFolder | undefined
): string {
  const parts: string[] = []
  if (filters.text.trim()) parts.push(`“${filters.text.trim()}”`)
  if (filters.from.trim()) parts.push(`from ${filters.from.trim()}`)
  if (filters.dateFrom || filters.dateTo) {
    parts.push(`${filters.dateFrom || 'start'} → ${filters.dateTo || 'today'}`)
  }
  if (filters.status) parts.push(filters.status)
  if (filters.hasAttachment) parts.push('with attachments')
  if (filters.folderId === CURRENT_FOLDER_SCOPE) {
    parts.push(`in ${selectedFolder?.name ?? 'current folder'}`)
  } else if (filters.folderId) {
    parts.push(`in ${folders.find((folder) => folder.id === filters.folderId)?.name ?? 'folder'}`)
  } else {
    parts.push('all folders')
  }
  return parts.join(' · ')
}

function Banner({
  tone,
  children,
  action,
  icon = 'alert',
  center = false,
}: {
  tone: 'info' | 'warning' | 'danger'
  children: ReactNode
  action?: ReactNode
  icon?: IconName
  center?: boolean
}) {
  return (
    <div
      className={`mb-banner mb-banner--${tone} ${center ? 'mb-banner--center' : ''}`
        .replace(/\s+/g, ' ')
        .trim()}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <Icon name={icon} size={14} />
      <div className="mb-banner__body">{children}</div>
      {action ? <div className="mb-banner__action">{action}</div> : null}
    </div>
  )
}

function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: IconName
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <div className="mb-empty-state">
      <span className="mb-empty-state__icon">
        <Icon name={icon} size={20} />
      </span>
      <h3 className="mb-empty-state__title">{title}</h3>
      <p className="mb-empty-state__text">{text}</p>
      {action}
    </div>
  )
}

function ListSkeleton() {
  return (
    <div aria-label="Loading messages" aria-busy="true">
      {Array.from({ length: 6 }).map((_, index) => (
        <div className="mb-skeleton mb-skeleton--row" key={index} />
      ))}
    </div>
  )
}

function ReaderSkeleton() {
  return (
    <div aria-label="Loading message" aria-busy="true">
      <div className="mb-skeleton mb-skeleton--title" />
      <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
      <div className="mb-skeleton mb-skeleton--line mb-skeleton--short" />
      <div className="mb-skeleton mb-skeleton--reader" />
    </div>
  )
}

function errorTitle(error: MailboxErrorInfo): string {
  if (error.code === 'reauth_required') return 'Reconnect Zoho Mail'
  if (error.code === 'oauth_scope_missing') return 'Update Zoho Mail permissions'
  if (error.code === 'mcp_unavailable') return 'Zoho Mail MCP is unavailable'
  if (error.code === 'empty_search') return 'Add a search term'
  return 'Mailbox could not load'
}

export function MailboxView({ state, actions }: MailboxViewProps) {
  const theme = useHusainTheme()
  const composeIntent = useComposeIntent()
  const selectedAccount =
    state.accounts.find((account) => account.accountId === state.selectedAccountId) ??
    state.accounts[0]
  const selectedFolder =
    state.folders.find((folder) => folder.id === state.selectedFolderId) ?? state.folders[0]
  const selectedMessage = state.selectedMessage
  const loading = state.bootLoading || state.messagesLoading || state.searchLoading
  const isTrashFolder = Boolean(
    selectedFolder &&
      (selectedFolder.type.toLowerCase() === 'trash' ||
        selectedFolder.name.toLowerCase() === 'trash')
  )
  const isArchiveFolder = Boolean(
    selectedFolder &&
      (selectedFolder.type.toLowerCase() === 'archive' ||
        selectedFolder.name.toLowerCase() === 'archive')
  )
  const visibleMessages = state.messages
  const unreadCount = state.messages.filter((message) => message.unread).length
  const listError = state.searchActive ? state.searchError : state.error
  const hasError = Boolean(listError || state.detailError || state.actionError)
  const isReauth = [listError, state.detailError, state.actionError].some(
    (error) => error?.code === 'reauth_required' || error?.code === 'oauth_scope_missing'
  )
  const statusTone = hasError ? (isReauth ? 'danger' : 'warning') : 'success'
  const statusLabel = loading ? 'Syncing' : hasError ? (isReauth ? 'Reconnect' : 'Attention') : 'Connected'
  const accountCount = state.accounts.length
  const selectedSummary =
    state.messages.find((message) => message.id === state.selectedMessageId) ?? null
  const activeThreadId = selectedMessage?.threadId || selectedSummary?.threadId || ''
  const isDraftsFolder = Boolean(
    selectedFolder &&
      (selectedFolder.type.toLowerCase() === 'drafts' ||
        selectedFolder.name.toLowerCase() === 'drafts')
  )
  const organizeTargetIds = state.selectedMessageId ? [state.selectedMessageId] : []

  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [aiSearchPrompt, setAiSearchPrompt] = useState('')
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handler = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target as HTMLElement | null
      const tag = target?.tagName?.toLowerCase()
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable === true
      if (isTyping) return
      if (composeIntent) return
      if (shortcutsOpen) {
        if (event.key === 'Escape') {
          event.preventDefault()
          setShortcutsOpen(false)
        }
        return
      }
      const messages = state.messages
      const currentIndex = messages.findIndex((message) => message.id === state.selectedMessageId)
      const moveSelection = (delta: number) => {
        if (!messages.length) return
        const nextIndex =
          currentIndex < 0
            ? 0
            : Math.min(messages.length - 1, Math.max(0, currentIndex + delta))
        const next = messages[nextIndex]
        if (next) actions.selectMessage(next.id)
      }
      switch (event.key) {
        case 'j':
        case 'ArrowDown':
          event.preventDefault()
          moveSelection(1)
          break
        case 'k':
        case 'ArrowUp':
          event.preventDefault()
          moveSelection(-1)
          break
        case 'r':
          if (selectedMessage) {
            event.preventDefault()
            openCompose('reply', selectedMessage)
          }
          break
        case 'f':
          if (selectedMessage) {
            event.preventDefault()
            openCompose('forward', selectedMessage)
          }
          break
        case 'u':
          if (selectedMessage) {
            event.preventDefault()
            actions.markRead(selectedMessage.unread)
          }
          break
        case 'e':
          if (selectedMessage) {
            event.preventDefault()
            actions.archive(!isArchiveFolder)
          }
          break
        case '#':
          if (selectedMessage) {
            event.preventDefault()
            if (isTrashFolder) actions.restore()
            else actions.trash()
          }
          break
        case '/':
          event.preventDefault()
          searchInputRef.current?.focus()
          break
        case '?':
          event.preventDefault()
          setShortcutsOpen(true)
          break
        case 'Escape':
          if (state.advancedSearchOpen) actions.toggleAdvancedSearch()
          break
        default:
          break
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [
    actions,
    composeIntent,
    isArchiveFolder,
    isTrashFolder,
    selectedMessage,
    shortcutsOpen,
    state.advancedSearchOpen,
    state.messages,
    state.selectedMessageId,
  ])

  const listEmptyTitle = state.searchActive
    ? 'No matching messages'
    : state.filter === 'unread'
      ? 'No unread messages'
      : 'This folder is empty'
  const listEmptyText = state.searchActive
    ? 'Try a different term or widen the search filters.'
    : state.filter === 'unread'
      ? 'You are caught up in this folder.'
      : 'There is nothing to show in this folder right now.'

  return (
    <div className="mb-root" data-theme={theme}>
      <style data-mailbox-design-system="husain-bento">{MAILBOX_STYLESHEET}</style>
      <div className="mb-shell">
        <div className="mb-mobile-brand" aria-label="Mailbox">
          <div className="mb-brand-tile">
            <Icon name="mail" size={80} className="mb-brand-glyph" />
          </div>
          <div className="mb-brand-label">
            <span className="mb-brand-name">Mailbox</span>
            <span className="mb-brand-meta">Husain · Zoho Mail</span>
          </div>
        </div>

        <BentoCard className="mb-topbar">
          <div className="mb-title-block">
            <h1 className="mb-title">Mailbox</h1>
            <span className="mb-subtitle">Husain · Zoho Mail</span>
          </div>

          <div className="mb-search">
            <button
              type="button"
              className="mb-search-go"
              aria-label="Search mail"
              title="Search mail"
              onClick={actions.runSearch}
            >
              <Icon name="search" size={16} />
            </button>
            <input
              ref={searchInputRef}
              type="search"
              aria-label="Search subject or body"
              placeholder="Search subject or body"
              value={state.searchFilters.text}
              onChange={(event) => actions.setSearchText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault()
                  actions.runSearch()
                }
              }}
            />
            <kbd>↵</kbd>
            <button
              type="button"
              className={`mb-search-advanced-toggle ${state.advancedSearchOpen ? 'is-active' : ''}`.trim()}
              aria-label="Advanced search filters"
              aria-expanded={state.advancedSearchOpen}
              title="Advanced search filters"
              onClick={actions.toggleAdvancedSearch}
            >
              <Icon name="filter" size={15} />
            </button>
          </div>

          <div className="mb-topbar-actions">
            <ThemeSwitch theme={theme} onToggle={() => toggleTheme()} />
            <button
              type="button"
              className="mb-icon-button"
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
              onClick={() => setShortcutsOpen(true)}
            >
              <Icon name="keyboard" size={16} />
            </button>
            <button
              type="button"
              className="mb-icon-button"
              aria-label="Refresh mailbox"
              title="Refresh mailbox"
              aria-busy={loading}
              onClick={actions.refresh}
            >
              <Icon name="refresh" size={16} />
            </button>
          </div>

          {state.advancedSearchOpen ? (
            <div className="mb-advanced-search" role="group" aria-label="Advanced search filters">
              <div className="mb-ai-search-row">
                <input
                  className="mb-input"
                  type="text"
                  aria-label="Describe your search"
                  placeholder='Describe your search, e.g. "unread invoices from Jordan last month"'
                  value={aiSearchPrompt}
                  onChange={(event) => setAiSearchPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      event.preventDefault()
                      actions.aiSearch(aiSearchPrompt)
                    }
                  }}
                />
                <Button
                  variant="secondary"
                  compact
                  icon={<Icon name="sparkles" size={14} />}
                  disabled={state.aiSearchLoading || !aiSearchPrompt.trim()}
                  onClick={() => actions.aiSearch(aiSearchPrompt)}
                >
                  {state.aiSearchLoading ? 'Thinking…' : 'AI search'}
                </Button>
              </div>
              {state.aiSearchError ? (
                <span className="mb-field-error" role="alert">
                  <Icon name="alert" size={13} />
                  {state.aiSearchError.message}
                </span>
              ) : null}
              <div className="mb-advanced-grid">
                <label className="mb-field">
                  <span className="mb-label">From</span>
                  <input
                    className="mb-input"
                    type="text"
                    placeholder="name or address"
                    value={state.searchFilters.from}
                    onChange={(event) => actions.setSearchFilter('from', event.target.value)}
                  />
                </label>
                <label className="mb-field">
                  <span className="mb-label">Subject or body</span>
                  <input
                    className="mb-input"
                    type="text"
                    placeholder="words in the subject or body"
                    value={state.searchFilters.text}
                    onChange={(event) => actions.setSearchText(event.target.value)}
                  />
                </label>
                <label className="mb-field">
                  <span className="mb-label">Date from</span>
                  <input
                    className="mb-input"
                    type="date"
                    value={state.searchFilters.dateFrom}
                    onChange={(event) => actions.setSearchFilter('dateFrom', event.target.value)}
                  />
                </label>
                <label className="mb-field">
                  <span className="mb-label">Date to</span>
                  <input
                    className="mb-input"
                    type="date"
                    value={state.searchFilters.dateTo}
                    onChange={(event) => actions.setSearchFilter('dateTo', event.target.value)}
                  />
                </label>
                <label className="mb-field">
                  <span className="mb-label">Folder</span>
                  <select
                    className="mb-input mb-select"
                    aria-label="Search folder"
                    value={state.searchFilters.folderId}
                    onChange={(event) => actions.setSearchFilter('folderId', event.target.value)}
                  >
                    <option value="">All folders</option>
                    <option value={CURRENT_FOLDER_SCOPE}>
                      Current folder ({selectedFolder?.name ?? '—'})
                    </option>
                    {state.folders.map((folder) => (
                      <option key={folder.id} value={folder.id}>
                        {folder.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="mb-field">
                  <span className="mb-label">Status</span>
                  <SegmentedControl
                    ariaLabel="Search read status"
                    options={SEARCH_STATUS_OPTIONS}
                    value={state.searchFilters.status}
                    onChange={(value) => actions.setSearchFilter('status', value)}
                  />
                </div>
              </div>
              <div className="mb-advanced-actions">
                <label className="mb-check-row">
                  <input
                    type="checkbox"
                    checked={state.searchFilters.hasAttachment}
                    onChange={(event) =>
                      actions.setSearchFilter('hasAttachment', event.target.checked)
                    }
                  />
                  Has attachment
                </label>
                <div className="mb-reader-spacer" />
                <Button variant="ghost" compact onClick={actions.clearSearch}>
                  Clear filters
                </Button>
                <Button
                  variant="primary"
                  compact
                  icon={<Icon name="search" size={14} />}
                  onClick={actions.runSearch}
                >
                  Search
                </Button>
              </div>
            </div>
          ) : null}
        </BentoCard>

        <BentoCard className="mb-nav" ariaLabel="Mailbox navigation">
          <div className="mb-brand-block">
            <div className="mb-brand-tile">
              <Icon name="mail" size={80} className="mb-brand-glyph" />
            </div>
            <div className="mb-brand-label">
              <span className="mb-brand-name">Mailbox</span>
              <span className="mb-brand-meta">Zoho Mail</span>
            </div>
          </div>

          {state.accounts.length > 1 ? (
            <div className="mb-account-card">
              <span className="mb-avatar">{initials(selectedAccount?.displayName ?? 'Z')}</span>
              <select
                className="mb-account-select"
                aria-label="Switch Zoho account"
                value={state.selectedAccountId}
                onChange={(event) => actions.selectAccount(event.target.value)}
              >
                {state.accounts.map((account) => (
                  <option key={account.accountId} value={account.accountId}>
                    {account.displayName}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="mb-account-card" aria-label="Zoho account">
              <span className="mb-avatar">{initials(selectedAccount?.displayName ?? 'Z')}</span>
              <span className="mb-account-copy">
                <span className="mb-account-name">
                  {selectedAccount?.displayName || 'No account connected'}
                </span>
                <span className="mb-account-meta">{selectedAccount?.email || 'Zoho Mail · MCP'}</span>
              </span>
            </div>
          )}

          <Button
            className="mb-nav-compose"
            variant="primary"
            icon={<Icon name="compose" size={15} />}
            onClick={() => openCompose('new')}
          >
            Compose
          </Button>

          <div>
            <div className="mb-section-label">Folders</div>
            <div className="mb-nav-list" role="navigation" aria-label="Folders">
              {state.folders.length === 0 && !loading ? (
                <span className="mb-empty-state__text">No folders loaded.</span>
              ) : (
                state.folders.map((folder) => {
                  const active = folder.id === state.selectedFolderId && !state.searchActive
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      className={`mb-folder-row ${active ? 'is-active' : ''}`.trim()}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => actions.selectFolder(folder.id)}
                    >
                      <span className="mb-folder-icon">
                        <Icon name={folder.icon as IconName} size={15} />
                      </span>
                      <span>{folder.name}</span>
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className="mb-nav-footer">
            <div className="mb-status-row">
              <span className={`mb-status-dot mb-status-dot--${statusTone}`} aria-hidden="true" />
              <span>Zoho MCP</span>
              <span className="mb-status-meta">{statusLabel}</span>
            </div>
            <span className="mb-brand-meta">
              {accountCount === 1 ? '1 account' : `${accountCount} accounts`}
            </span>
          </div>
        </BentoCard>

        <BentoCard className="mb-list" ariaLabel="Message list">
          <div className="mb-list-header">
            <div className="mb-list-title-row">
              <h2 className="mb-list-title">
                {state.searchActive ? 'Search results' : selectedFolder?.name ?? 'Mailbox'}
              </h2>
              {state.searchActive ? (
                <Button variant="ghost" compact onClick={actions.clearSearch}>
                  Clear search
                </Button>
              ) : (
                <span className="mb-list-meta">{unreadCount} UNREAD</span>
              )}
            </div>
            {state.searchActive ? (
              <div className="mb-search-summary" role="status">
                <Icon name="search" size={13} />
                <span>
                  {state.messages.length} found ·{' '}
                  {describeSearchFilters(state.searchFilters, state.folders, selectedFolder)}
                  {state.searchExplanation ? ` · AI: ${state.searchExplanation}` : ''}
                </span>
              </div>
            ) : (
              <div className="mb-list-controls">
                <SegmentedControl
                  ariaLabel="Filter messages"
                  options={FILTER_OPTIONS}
                  value={state.filter}
                  onChange={actions.setFilter}
                />
                <Button
                  variant="secondary"
                  compact
                  icon={<Icon name="sparkles" size={14} />}
                  disabled={state.digestLoading || unreadCount === 0}
                  onClick={actions.summarizeInbox}
                >
                  {state.digestLoading ? 'Summarizing…' : 'Digest'}
                </Button>
              </div>
            )}
          </div>

          {state.digestLoading || state.digest || state.digestError ? (
            <section className="mb-digest" aria-label="AI inbox digest">
              <div className="mb-digest-head">
                <span className="mb-summary-title">
                  <Icon name="sparkles" size={14} />
                  AI inbox digest
                </span>
                {state.digest?.model ? <span className="mb-tag">{state.digest.model}</span> : null}
                <span className="mb-reader-spacer" />
                <button
                  type="button"
                  className="mb-chip-remove"
                  aria-label="Dismiss AI inbox digest"
                  title="Dismiss digest"
                  onClick={actions.dismissDigest}
                >
                  <Icon name="close" size={11} />
                </button>
              </div>
              {state.digestLoading ? (
                <div
                  className="mb-summary-loading"
                  aria-label="Summarizing unread mail"
                  aria-busy="true"
                >
                  <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
                  <div className="mb-skeleton mb-skeleton--line" />
                  <div className="mb-skeleton mb-skeleton--line mb-skeleton--short" />
                </div>
              ) : state.digestError ? (
                <Banner
                  tone="danger"
                  action={
                    <button
                      type="button"
                      className="mb-banner__button"
                      onClick={actions.summarizeInbox}
                    >
                      Retry
                    </button>
                  }
                >
                  {state.digestError.message}
                </Banner>
              ) : state.digest ? (
                <>
                  <p className="mb-summary-tldr">{state.digest.tldr}</p>
                  {state.digest.highlights.length ? (
                    <div className="mb-summary-block">
                      <h3 className="mb-section-label">Highlights</h3>
                      <ul className="mb-summary-list">
                        {state.digest.highlights.map((highlight, index) => (
                          <li key={index}>{highlight}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {state.digest.actionItems.length ? (
                    <div className="mb-summary-block">
                      <h3 className="mb-section-label">Action items</h3>
                      <ul className="mb-summary-list">
                        {state.digest.actionItems.map((item, index) => (
                          <li key={index}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {state.digest.dates.length ? (
                    <div className="mb-summary-block">
                      <h3 className="mb-section-label">Dates</h3>
                      <div className="mb-summary-dates">
                        {state.digest.dates.map((date, index) => (
                          <span className="mb-tag" key={index}>
                            <Icon name="clock" size={10} />
                            {date}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="mb-summary-foot">
                    <Icon name="sparkles" size={12} />
                    <span>Generated by Hermes AI. Review before acting on it.</span>
                  </div>
                </>
              ) : null}
            </section>
          ) : null}

          <div className="mb-message-list" role="list" aria-busy={loading}>
            {loading ? (
              <ListSkeleton />
            ) : listError ? (
              <EmptyState
                icon={isReauth ? 'alert' : state.searchActive ? 'search' : 'mail'}
                title={errorTitle(listError)}
                text={listError.message}
                action={
                  <div className="mb-empty-state__actions">
                    <Button
                      variant="secondary"
                      compact
                      icon={<Icon name="refresh" size={14} />}
                      onClick={state.searchActive ? actions.runSearch : actions.refresh}
                    >
                      Retry
                    </Button>
                    {state.searchActive ? (
                      <Button variant="ghost" compact onClick={actions.clearSearch}>
                        Clear search
                      </Button>
                    ) : null}
                  </div>
                }
              />
            ) : state.accounts.length === 0 ? (
              <EmptyState
                icon="mail"
                title="No Zoho account connected"
                text="Reconnect Zoho Mail in Hermes MCP settings, then refresh."
                action={
                  <Button
                    variant="secondary"
                    compact
                    icon={<Icon name="refresh" size={14} />}
                    onClick={actions.refresh}
                  >
                    Refresh
                  </Button>
                }
              />
            ) : state.folders.length === 0 ? (
              <EmptyState
                icon="folder"
                title="No folders found"
                text="The Zoho account returned no mail folders."
                action={
                  <Button
                    variant="secondary"
                    compact
                    icon={<Icon name="refresh" size={14} />}
                    onClick={actions.refresh}
                  >
                    Refresh
                  </Button>
                }
              />
            ) : visibleMessages.length === 0 ? (
              <EmptyState icon="inbox" title={listEmptyTitle} text={listEmptyText} />
            ) : (
              visibleMessages.map((message) => {
                const selected = message.id === state.selectedMessageId
                return (
                  <div className="mb-message-item" role="listitem" key={message.id}>
                    <button
                      type="button"
                      className={`mb-message-row ${selected ? 'is-selected' : ''} ${
                        message.unread ? 'is-unread' : ''
                      }`
                        .replace(/\s+/g, ' ')
                        .trim()}
                      aria-current={selected ? 'true' : undefined}
                      onClick={() => actions.selectMessage(message.id)}
                    >
                      <span className="mb-message-top">
                        <span className="mb-unread-dot" aria-hidden="true" />
                        <span className="mb-message-sender">{message.senderName}</span>
                        <span className="mb-message-time">{messageTimeLabel(message)}</span>
                      </span>
                      <span className="mb-message-subject">{message.subject}</span>
                      <span className="mb-message-snippet">
                        {message.snippet || 'No preview available.'}
                      </span>
                      {message.hasAttachment || (state.searchActive && message.folderName) ? (
                        <span className="mb-message-tags">
                          {message.hasAttachment ? (
                            <span className="mb-tag">
                              <Icon name="attachment" size={10} />
                              Attachment
                            </span>
                          ) : null}
                          {state.searchActive && message.folderName ? (
                            <span className="mb-tag">
                              <Icon name="folder" size={10} />
                              {message.folderName}
                            </span>
                          ) : null}
                        </span>
                      ) : null}
                    </button>
                  </div>
                )
              })
            )}
          </div>

          <div className="mb-list-footer">
            <span>
              Showing {visibleMessages.length} of {state.messages.length} loaded
            </span>
            {state.nextPageToken ? (
              <Button
                variant="ghost"
                compact
                disabled={state.loadingMore}
                onClick={actions.loadMore}
              >
                {state.loadingMore ? 'Loading…' : 'Load more'}
              </Button>
            ) : (
              <span>{state.messages.length ? 'Up to date' : 'No messages'}</span>
            )}
          </div>
        </BentoCard>

        <BentoCard className="mb-reader" sheen={false} ariaLabel="Message reader">
          <div className="mb-reader-toolbar">
            <Button
              variant="secondary"
              compact
              icon={<Icon name="reply" size={15} />}
              title="Reply"
              aria-label="Reply"
              disabled={!selectedMessage}
              onClick={() => {
                if (selectedMessage) openCompose('reply', selectedMessage)
              }}
            >
              <span className="mb-btn-label">Reply</span>
            </Button>
            <Button
              variant="secondary"
              compact
              icon={<Icon name="forward" size={15} />}
              title="Forward"
              aria-label="Forward"
              disabled={!selectedMessage}
              onClick={() => {
                if (selectedMessage) openCompose('forward', selectedMessage)
              }}
            >
              <span className="mb-btn-label">Forward</span>
            </Button>
            {isDraftsFolder && selectedMessage ? (
              <Button
                variant="primary"
                compact
                icon={<Icon name="draft" size={15} />}
                disabled={state.actionBusy === 'edit-draft'}
                onClick={() => actions.editDraft(selectedMessage.id)}
              >
                <span className="mb-btn-label">
                  {state.actionBusy === 'edit-draft' ? 'Opening…' : 'Edit draft'}
                </span>
              </Button>
            ) : null}
            <Button
              variant="secondary"
              compact
              icon={<Icon name="sparkles" size={15} />}
              title="Summarize with AI"
              aria-label="Summarize with AI"
              disabled={!selectedMessage || state.summaryLoading}
              onClick={actions.summarize}
            >
              <span className="mb-btn-label">
                {state.summaryLoading ? 'Summarizing…' : 'Summarize'}
              </span>
            </Button>
            {selectedMessage ? (
              <>
                <Button
                  variant="ghost"
                  compact
                  icon={<Icon name="mail" size={15} />}
                  title={selectedMessage.unread ? 'Mark as read' : 'Mark as unread'}
                  aria-label={selectedMessage.unread ? 'Mark as read' : 'Mark as unread'}
                  disabled={Boolean(state.actionBusy)}
                  onClick={() => actions.markRead(selectedMessage.unread)}
                >
                  <span className="mb-btn-label">
                    {selectedMessage.unread ? 'Mark read' : 'Mark unread'}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  compact
                  icon={<Icon name="archive" size={15} />}
                  title={isArchiveFolder ? 'Unarchive' : 'Archive'}
                  aria-label={isArchiveFolder ? 'Unarchive' : 'Archive'}
                  disabled={Boolean(state.actionBusy)}
                  onClick={() => actions.archive(!isArchiveFolder)}
                >
                  <span className="mb-btn-label">
                    {isArchiveFolder ? 'Unarchive' : 'Archive'}
                  </span>
                </Button>
                <Button
                  variant="ghost"
                  compact
                  icon={<Icon name={isTrashFolder ? 'restore' : 'trash'} size={15} />}
                  title={isTrashFolder ? 'Restore from Trash' : 'Move to Trash'}
                  aria-label={isTrashFolder ? 'Restore from Trash' : 'Move to Trash'}
                  disabled={Boolean(state.actionBusy)}
                  onClick={isTrashFolder ? actions.restore : actions.trash}
                >
                  <span className="mb-btn-label">{isTrashFolder ? 'Restore' : 'Trash'}</span>
                </Button>
              </>
            ) : null}
            <div className="mb-reader-spacer" />
            <button
              type="button"
              className={`mb-icon-button ${state.organizeOpen ? 'is-active' : ''}`.trim()}
              aria-label="Organize message"
              aria-expanded={state.organizeOpen}
              title="Organize message"
              onClick={actions.toggleOrganize}
            >
              <Icon name="more" size={16} />
            </button>
          </div>

          {state.organizeOpen && organizeTargetIds.length ? (
            <OrganizePanel
              messageIds={organizeTargetIds}
              selectedMessage={selectedMessage}
              folders={state.folders}
              currentFolderId={state.selectedFolderId}
              labels={state.labels}
              labelsLoading={state.labelsLoading}
              labelsError={state.labelsError}
              actionBusy={state.actionBusy}
              onClose={actions.closeOrganize}
              onMove={actions.moveSelected}
              onApplyFlag={actions.applyFlagToSelected}
              onApplyLabels={actions.applyLabelsToSelected}
              onCreateLabel={actions.createLabel}
            />
          ) : null}

          <div className="mb-reader-scroll" aria-busy={state.loadingDetail}>
            {state.actionError ? (
              <Banner
                tone="danger"
                action={
                  <button
                    type="button"
                    className="mb-banner__button"
                    onClick={actions.dismissActionError}
                  >
                    Dismiss
                  </button>
                }
              >
                {state.actionError.message}
              </Banner>
            ) : null}

            {state.detailError ? (
              <Banner
                tone="danger"
                action={
                  <button
                    type="button"
                    className="mb-banner__button"
                    onClick={actions.refresh}
                  >
                    Retry
                  </button>
                }
              >
                {state.detailError.message}
              </Banner>
            ) : null}

            {state.loadingDetail && !selectedMessage ? (
              <ReaderSkeleton />
            ) : !selectedMessage ? (
              <EmptyState
                icon="mail"
                title="Select a message"
                text="Choose a message from the list to read it here."
              />
            ) : (
              <>
                <h2 className="mb-reader-subject">{selectedMessage.subject}</h2>

                <div className="mb-reader-meta">
                  <span className="mb-reader-avatar" aria-hidden="true">
                    {initials(selectedMessage.senderName)}
                  </span>
                  <span className="mb-reader-from">
                    <span className="mb-reader-name">{selectedMessage.senderName}</span>
                    <span className="mb-reader-address">{selectedMessage.senderEmail}</span>
                  </span>
                  <span className="mb-reader-time">
                    {formatDetailTime(selectedMessage.receivedAt)}
                    <br />
                    to me
                  </span>
                </div>

                <div className="mb-ai-tools" role="group" aria-label="AI tools">
                  <Button
                    variant="ghost"
                    compact
                    icon={<Icon name="globe" size={14} />}
                    aria-expanded={state.translateOpen}
                    onClick={actions.toggleTranslate}
                  >
                    {state.translateOpen ? 'Close translate' : 'Translate'}
                  </Button>
                  <Button
                    variant="ghost"
                    compact
                    icon={<Icon name="sparkles" size={14} />}
                    disabled={state.quickRepliesLoading}
                    onClick={actions.suggestQuickReplies}
                  >
                    {state.quickRepliesLoading ? 'Suggesting…' : 'Quick replies'}
                  </Button>
                </div>

                {state.translateOpen ? (
                  <section className="mb-translate" aria-label="AI translate">
                    <div className="mb-translate-head">
                      <span className="mb-summary-title">
                        <Icon name="globe" size={14} />
                        Translate email
                      </span>
                      {state.translation?.model ? (
                        <span className="mb-tag">{state.translation.model}</span>
                      ) : null}
                      <span className="mb-reader-spacer" />
                      <button
                        type="button"
                        className="mb-chip-remove"
                        aria-label="Close translate"
                        title="Close translate"
                        onClick={actions.toggleTranslate}
                      >
                        <Icon name="close" size={11} />
                      </button>
                    </div>
                    <div className="mb-translate-row">
                      <select
                        className="mb-input mb-select"
                        aria-label="Target language"
                        value={state.translateLanguage}
                        onChange={(event) => actions.setTranslateLanguage(event.target.value)}
                      >
                        {TRANSLATE_LANGUAGES.map((language) => (
                          <option key={language} value={language}>
                            {language}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="secondary"
                        compact
                        icon={<Icon name="sparkles" size={14} />}
                        disabled={state.translationLoading}
                        onClick={actions.translateSelected}
                      >
                        {state.translationLoading ? 'Translating…' : 'Translate'}
                      </Button>
                    </div>
                    {state.translationError ? (
                      <Banner
                        tone="danger"
                        action={
                          <button
                            type="button"
                            className="mb-banner__button"
                            onClick={actions.translateSelected}
                          >
                            Retry
                          </button>
                        }
                      >
                        {state.translationError.message}
                      </Banner>
                    ) : null}
                    {state.translation ? (
                      <div className="mb-translate-result">
                        <p>{state.translation.text}</p>
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {state.quickRepliesLoading || state.quickReplies || state.quickRepliesError ? (
                  <section className="mb-quick-replies" aria-label="AI quick replies">
                    <div className="mb-quick-replies-head">
                      <span className="mb-summary-title">
                        <Icon name="sparkles" size={14} />
                        Quick replies
                      </span>
                      <span className="mb-reader-spacer" />
                      <button
                        type="button"
                        className="mb-chip-remove"
                        aria-label="Dismiss quick replies"
                        title="Dismiss quick replies"
                        onClick={actions.dismissQuickReplies}
                      >
                        <Icon name="close" size={11} />
                      </button>
                    </div>
                    {state.quickRepliesLoading ? (
                      <div
                        className="mb-summary-loading"
                        aria-label="Suggesting quick replies"
                        aria-busy="true"
                      >
                        <div className="mb-skeleton mb-skeleton--line" />
                        <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
                      </div>
                    ) : state.quickRepliesError ? (
                      <Banner
                        tone="danger"
                        action={
                          <button
                            type="button"
                            className="mb-banner__button"
                            onClick={actions.suggestQuickReplies}
                          >
                            Retry
                          </button>
                        }
                      >
                        {state.quickRepliesError.message}
                      </Banner>
                    ) : state.quickReplies ? (
                      <div className="mb-quick-reply-list">
                        {state.quickReplies.map((reply, index) => (
                          <button
                            type="button"
                            className="mb-quick-reply"
                            key={index}
                            onClick={() => {
                              openCompose('reply', selectedMessage, undefined, reply)
                              actions.dismissQuickReplies()
                            }}
                          >
                            {reply}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {state.summaryLoading || state.summary || state.summaryError ? (
                  <section className="mb-summary" aria-label="AI summary">
                    <div className="mb-summary-head">
                      <span className="mb-summary-title">
                        <Icon name="sparkles" size={14} />
                        AI summary
                      </span>
                      {state.summary?.model ? (
                        <span className="mb-tag">{state.summary.model}</span>
                      ) : null}
                      <span className="mb-reader-spacer" />
                      <button
                        type="button"
                        className="mb-chip-remove"
                        aria-label="Dismiss AI summary"
                        title="Dismiss summary"
                        onClick={actions.dismissSummary}
                      >
                        <Icon name="close" size={11} />
                      </button>
                    </div>
                    {state.summaryLoading ? (
                      <div
                        className="mb-summary-loading"
                        aria-label="Summarizing email"
                        aria-busy="true"
                      >
                        <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
                        <div className="mb-skeleton mb-skeleton--line" />
                        <div className="mb-skeleton mb-skeleton--line mb-skeleton--short" />
                      </div>
                    ) : state.summaryError ? (
                      <Banner
                        tone="danger"
                        action={
                          <button
                            type="button"
                            className="mb-banner__button"
                            onClick={actions.summarize}
                          >
                            Retry
                          </button>
                        }
                      >
                        {state.summaryError.message}
                      </Banner>
                    ) : state.summary ? (
                      <>
                        <p className="mb-summary-tldr">{state.summary.tldr}</p>
                        {state.summary.keyPoints.length ? (
                          <div className="mb-summary-block">
                            <h3 className="mb-section-label">Key points</h3>
                            <ul className="mb-summary-list">
                              {state.summary.keyPoints.map((point, index) => (
                                <li key={index}>{point}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {state.summary.actionItems.length ? (
                          <div className="mb-summary-block">
                            <h3 className="mb-section-label">Action items</h3>
                            <ul className="mb-summary-list">
                              {state.summary.actionItems.map((item, index) => (
                                <li key={index}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                        {state.summary.dates.length ? (
                          <div className="mb-summary-block">
                            <h3 className="mb-section-label">Dates</h3>
                            <div className="mb-summary-dates">
                              {state.summary.dates.map((date, index) => (
                                <span className="mb-tag" key={index}>
                                  <Icon name="clock" size={10} />
                                  {date}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null}
                        <div className="mb-summary-foot">
                          <Icon name="sparkles" size={12} />
                          <span>Generated by Hermes AI. Review before acting on it.</span>
                        </div>
                      </>
                    ) : null}
                  </section>
                ) : null}

                {activeThreadId ? (
                  <section className="mb-thread" aria-label="Conversation">
                    <button
                      type="button"
                      className="mb-thread-toggle"
                      aria-expanded={state.conversationOpen}
                      onClick={actions.toggleConversation}
                    >
                      <span className="mb-thread-toggle__icon">
                        <Icon name="thread" size={15} />
                      </span>
                      <span className="mb-thread-toggle__label">Conversation</span>
                      {state.conversation?.info ? (
                        <span className="mb-tag">
                          {state.conversation.info.count}{' '}
                          {state.conversation.info.count === 1 ? 'message' : 'messages'}
                        </span>
                      ) : (
                        <span className="mb-tag">Thread</span>
                      )}
                      {state.conversation?.info?.unread ? (
                        <span className="mb-tag">Unread</span>
                      ) : null}
                      <span className="mb-reader-spacer" />
                      <Icon
                        name="chevron"
                        size={16}
                        className={`mb-chevron ${state.conversationOpen ? 'is-open' : ''}`.trim()}
                      />
                    </button>
                    {state.conversationOpen ? (
                      <div className="mb-thread-body">
                        {state.conversationLoading && !state.conversation ? (
                          <div className="mb-thread-loading" aria-busy="true">
                            <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
                            <div className="mb-skeleton mb-skeleton--line mb-skeleton--short" />
                          </div>
                        ) : state.conversationError ? (
                          <Banner
                            tone="danger"
                            action={
                              <button
                                type="button"
                                className="mb-banner__button"
                                onClick={actions.reloadConversation}
                              >
                                Retry
                              </button>
                            }
                          >
                            {state.conversationError.message}
                          </Banner>
                        ) : state.conversation ? (
                          <>
                            <div className="mb-thread-head">
                              <div className="mb-thread-summary">
                                <strong>
                                  {state.conversation.info.subject || selectedMessage.subject}
                                </strong>
                                <span className="mb-thread-meta">
                                  {state.conversation.info.count} messages ·{' '}
                                  {state.conversation.info.unreadCount} unread
                                </span>
                              </div>
                              <div className="mb-thread-actions">
                                <Button
                                  variant="secondary"
                                  compact
                                  icon={<Icon name="sparkles" size={14} />}
                                  disabled={state.threadSummaryLoading}
                                  onClick={actions.summarizeThread}
                                >
                                  {state.threadSummaryLoading ? 'Summarizing…' : 'Summarize thread'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  compact
                                  icon={<Icon name="mail" size={14} />}
                                  disabled={
                                    Boolean(state.actionBusy) || !state.conversation.info.unread
                                  }
                                  onClick={() => actions.markThreadRead(true)}
                                >
                                  Mark thread read
                                </Button>
                                <Button
                                  variant="ghost"
                                  compact
                                  icon={<Icon name="mail" size={14} />}
                                  disabled={
                                    Boolean(state.actionBusy) || state.conversation.info.unread
                                  }
                                  onClick={() => actions.markThreadRead(false)}
                                >
                                  Mark thread unread
                                </Button>
                              </div>
                            </div>
                            {state.threadSummaryLoading ||
                            state.threadSummary ||
                            state.threadSummaryError ? (
                              <section
                                className="mb-summary mb-thread-summary"
                                aria-label="AI thread summary"
                              >
                                <div className="mb-summary-head">
                                  <span className="mb-summary-title">
                                    <Icon name="sparkles" size={14} />
                                    AI thread summary
                                  </span>
                                  {state.threadSummary?.model ? (
                                    <span className="mb-tag">{state.threadSummary.model}</span>
                                  ) : null}
                                  <span className="mb-reader-spacer" />
                                  <button
                                    type="button"
                                    className="mb-chip-remove"
                                    aria-label="Dismiss AI thread summary"
                                    title="Dismiss thread summary"
                                    onClick={actions.dismissThreadSummary}
                                  >
                                    <Icon name="close" size={11} />
                                  </button>
                                </div>
                                {state.threadSummaryLoading ? (
                                  <div
                                    className="mb-summary-loading"
                                    aria-label="Summarizing thread"
                                    aria-busy="true"
                                  >
                                    <div className="mb-skeleton mb-skeleton--line mb-skeleton--medium" />
                                    <div className="mb-skeleton mb-skeleton--line" />
                                    <div className="mb-skeleton mb-skeleton--line mb-skeleton--short" />
                                  </div>
                                ) : state.threadSummaryError ? (
                                  <Banner
                                    tone="danger"
                                    action={
                                      <button
                                        type="button"
                                        className="mb-banner__button"
                                        onClick={actions.summarizeThread}
                                      >
                                        Retry
                                      </button>
                                    }
                                  >
                                    {state.threadSummaryError.message}
                                  </Banner>
                                ) : state.threadSummary ? (
                                  <>
                                    <p className="mb-summary-tldr">{state.threadSummary.tldr}</p>
                                    {state.threadSummary.keyPoints.length ? (
                                      <div className="mb-summary-block">
                                        <h3 className="mb-section-label">Key points</h3>
                                        <ul className="mb-summary-list">
                                          {state.threadSummary.keyPoints.map((point, index) => (
                                            <li key={index}>{point}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    ) : null}
                                    {state.threadSummary.actionItems.length ? (
                                      <div className="mb-summary-block">
                                        <h3 className="mb-section-label">Action items</h3>
                                        <ul className="mb-summary-list">
                                          {state.threadSummary.actionItems.map((item, index) => (
                                            <li key={index}>{item}</li>
                                          ))}
                                        </ul>
                                      </div>
                                    ) : null}
                                    {state.threadSummary.pending ? (
                                      <div className="mb-summary-block">
                                        <h3 className="mb-section-label">Pending</h3>
                                        <p className="mb-summary-pending">
                                          {state.threadSummary.pending}
                                        </p>
                                      </div>
                                    ) : null}
                                    {state.threadSummary.dates.length ? (
                                      <div className="mb-summary-block">
                                        <h3 className="mb-section-label">Dates</h3>
                                        <div className="mb-summary-dates">
                                          {state.threadSummary.dates.map((date, index) => (
                                            <span className="mb-tag" key={index}>
                                              <Icon name="clock" size={10} />
                                              {date}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    ) : null}
                                    <div className="mb-summary-foot">
                                      <Icon name="sparkles" size={12} />
                                      <span>
                                        Generated by Hermes AI. Review before acting on it.
                                      </span>
                                    </div>
                                  </>
                                ) : null}
                              </section>
                            ) : null}
                            <ol className="mb-thread-list">
                              {state.conversation.messages.map((threadMessage) => {
                                const current = threadMessage.id === state.selectedMessageId
                                return (
                                  <li key={threadMessage.id}>
                                    <button
                                      type="button"
                                      className={`mb-thread-item ${
                                        current ? 'is-current' : ''
                                      } ${threadMessage.unread ? 'is-unread' : ''}`
                                        .replace(/\s+/g, ' ')
                                        .trim()}
                                      aria-current={current ? 'true' : undefined}
                                      onClick={() => actions.selectMessage(threadMessage.id)}
                                    >
                                      <span className="mb-unread-dot" aria-hidden="true" />
                                      <span className="mb-thread-item__copy">
                                        <span className="mb-thread-item__top">
                                          <span className="mb-thread-item__sender">
                                            {threadMessage.senderName}
                                          </span>
                                          <span className="mb-thread-item__time">
                                            {messageTimeLabel(threadMessage)}
                                          </span>
                                        </span>
                                        <span className="mb-thread-item__subject">
                                          {threadMessage.subject}
                                        </span>
                                        <span className="mb-thread-item__snippet">
                                          {threadMessage.snippet || 'No preview available.'}
                                        </span>
                                      </span>
                                    </button>
                                  </li>
                                )
                              })}
                            </ol>
                          </>
                        ) : (
                          <span className="mb-empty-state__text">
                            No conversation details available.
                          </span>
                        )}
                      </div>
                    ) : null}
                  </section>
                ) : null}

                {selectedMessage.bodyTruncated ? (
                  <div className="mb-reader-banner">
                    <Banner
                      tone="warning"
                      icon="alert"
                      action={
                        <button
                          type="button"
                          className="mb-banner__button"
                          onClick={actions.openInZoho}
                        >
                          Open in Zoho
                        </button>
                      }
                    >
                      Message content was truncated by the MCP size limit. Showing the plain-text
                      fallback where available.
                    </Banner>
                  </div>
                ) : null}

                {selectedMessage.blockedImageCount > 0 && !selectedMessage.imagesLoaded ? (
                  <div className="mb-reader-banner">
                    <Banner
                      tone="info"
                      icon="alert"
                      center
                      action={
                        <Button
                          variant="secondary"
                          compact
                          disabled={state.actionBusy === 'load-images'}
                          onClick={actions.loadImages}
                        >
                          {state.actionBusy === 'load-images' ? 'Loading…' : 'Load images'}
                        </Button>
                      }
                    >
                      Remote images are blocked by default ({selectedMessage.blockedImageCount}).
                    </Banner>
                  </div>
                ) : selectedMessage.imagesLoaded && selectedMessage.blockedImageCount > 0 ? (
                  <div className="mb-reader-banner">
                    <Banner tone="info" icon="alert" center>
                      Some remote images were blocked for safety ({selectedMessage.blockedImageCount}).
                    </Banner>
                  </div>
                ) : null}

                {selectedMessage.bodyMode === 'html' && selectedMessage.bodyHtml ? (
                  <div
                    className="mb-message-html"
                    dangerouslySetInnerHTML={{ __html: selectedMessage.bodyHtml }}
                  />
                ) : (
                  <pre className="mb-message-plain">
                    {selectedMessage.bodyText || 'No message content.'}
                  </pre>
                )}

                {selectedMessage.hasAttachment ? (
                  <section className="mb-attachments-section" aria-label="Attachments">
                    <h3 className="mb-section-label">Attachments</h3>
                    {state.attachmentsLoading ? (
                      <div
                        className="mb-skeleton mb-skeleton--line mb-skeleton--medium"
                        aria-label="Loading attachments"
                        aria-busy="true"
                      />
                    ) : state.attachmentsError ? (
                      <Banner
                        tone="danger"
                        action={
                          <>
                            <button
                              type="button"
                              className="mb-banner__button"
                              onClick={actions.openInZoho}
                            >
                              Open in Zoho
                            </button>
                            <button
                              type="button"
                              className="mb-banner__button"
                              onClick={actions.dismissAttachmentNotice}
                            >
                              Dismiss
                            </button>
                          </>
                        }
                      >
                        {state.attachmentsError.message}
                      </Banner>
                    ) : state.attachments.length ? (
                      <ul className="mb-attachments">
                        {state.attachments.map((attachment) => (
                          <li className="mb-attachment" key={attachment.id}>
                            <Icon name="attachment" size={14} />
                            <span className="mb-attachment__copy">
                              <strong>{attachment.name}</strong>
                              <span className="mb-attachment__meta">
                                {formatBytes(attachment.size)}
                              </span>
                            </span>
                            <Button
                              variant="ghost"
                              compact
                              icon={<Icon name="save" size={14} />}
                              disabled={state.attachmentBusy === attachment.id}
                              onClick={() => actions.downloadAttachment(attachment)}
                            >
                              {state.attachmentBusy === attachment.id ? 'Saving…' : 'Save'}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="mb-empty-state__text">No downloadable attachments.</span>
                    )}
                    {state.attachmentNotice ? (
                      <Banner
                        tone="info"
                        icon="check"
                        action={
                          <button
                            type="button"
                            className="mb-banner__button"
                            onClick={actions.dismissAttachmentNotice}
                          >
                            Dismiss
                          </button>
                        }
                      >
                        {state.attachmentNotice}
                      </Banner>
                    ) : null}
                  </section>
                ) : null}

                <div className="mb-reader-footnote">
                  <Icon name="clock" size={13} />
                  <span>
                    Live Zoho Mail via MCP
                    {selectedMessage.hasAttachment ? ' · Attachment present' : ''}
                  </span>
                  <div className="mb-reader-spacer" />
                  <button
                    type="button"
                    className="mb-banner__button"
                    onClick={actions.openInZoho}
                  >
                    Open in Zoho
                  </button>
                </div>
              </>
            )}
          </div>
        </BentoCard>
      </div>

      {composeIntent ? (
        <ComposeSheet
          key={`${composeIntent.mode}:${
            composeIntent.sourceMessage?.id ?? composeIntent.draft?.messageId ?? 'new'
          }:${composeIntent.initialBody ? 'prefill' : ''}`}
          account={selectedAccount ?? null}
          contacts={state.contacts}
          mode={composeIntent.mode}
          sourceMessage={composeIntent.sourceMessage ?? null}
          draft={composeIntent.draft ?? null}
          initialBody={composeIntent.initialBody ?? null}
          onClose={closeCompose}
          onSaveDraft={actions.saveDraft}
          onSend={actions.sendMail}
          onReply={actions.replyMail}
          onForward={actions.forwardMail}
          onUploadAttachment={actions.uploadAttachment}
          onDraftReply={actions.draftReply}
          onImproveDraft={actions.improveDraft}
          onSmartCompose={actions.smartCompose}
          onSuggestSubjects={actions.suggestSubjects}
        />
      ) : null}

      {shortcutsOpen ? (
        <div
          className="mb-overlay"
          role="presentation"
          onClick={() => setShortcutsOpen(false)}
        >
          <section
            className="mb-sheet mb-shortcuts"
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="mb-sheet-header">
              <div>
                <h2 className="mb-sheet-title">Keyboard shortcuts</h2>
                <span className="mb-brand-meta">Husain · Mailbox</span>
              </div>
              <div className="mb-reader-spacer" />
              <button
                type="button"
                className="mb-icon-button"
                aria-label="Close keyboard shortcuts"
                onClick={() => setShortcutsOpen(false)}
              >
                <Icon name="close" size={16} />
              </button>
            </header>
            <div className="mb-sheet-body">
              <dl className="mb-shortcut-list">
                {SHORTCUTS.map((shortcut) => (
                  <div className="mb-shortcut-row" key={shortcut.label}>
                    <dt>
                      {shortcut.keys.map((key) => (
                        <kbd key={key}>{key}</kbd>
                      ))}
                    </dt>
                    <dd>{shortcut.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  )
}
