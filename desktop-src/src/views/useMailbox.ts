import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PluginContext } from '@hermes/plugin-sdk'
import { MailboxApiError, createMailboxApi, toMailboxError } from '../api/client'
import { openCompose } from '../state/ui'
import type {
  ComposePayload,
  DraftResult,
  MailAccount,
  MailAttachment,
  MailContact,
  MailConversation,
  MailFilter,
  MailFolder,
  MailMessageDetail,
  MailMessageSummary,
  ImproveDraftOptions,
  ImproveDraftResult,
  InboxDigest,
  MailLabel,
  MailSummary,
  MailboxErrorInfo,
  ReplyDraftOptions,
  ReplyDraftResult,
  SearchFilters,
  SmartComposeOptions,
  SmartComposeResult,
  SubjectLinesResult,
  ThreadSummary,
  TranslationResult,
  SendResult,
  UploadedAttachment,
} from '../api/types'

export const CURRENT_FOLDER_SCOPE = '__current__'

export function emptySearchFilters(): SearchFilters {
  return {
    text: '',
    from: '',
    dateFrom: '',
    dateTo: '',
    folderId: '',
    status: '',
    hasAttachment: false,
  }
}

export function buildZohoMessageUrl(
  account: MailAccount | undefined,
  message: Pick<MailMessageDetail, 'id' | 'folderId'> | null
): string | null {
  if (!message?.id || !message.folderId) return null
  const base = (account?.webmailBase || 'https://mail.zoho.com').replace(/\/+$/, '')
  return `${base}/zm/#mail/folder/${encodeURIComponent(
    message.folderId
  )}/p/${encodeURIComponent(message.id)}`
}

export function hasActiveSearchFilters(filters: SearchFilters): boolean {
  return Boolean(
    filters.text.trim() ||
      filters.from.trim() ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.folderId ||
      filters.status ||
      filters.hasAttachment
  )
}

export interface MailboxViewState {
  accounts: MailAccount[]
  selectedAccountId: string
  folders: MailFolder[]
  selectedFolderId: string
  messages: MailMessageSummary[]
  nextPageToken: string | null
  selectedMessageId: string | null
  selectedMessage: MailMessageDetail | null
  filter: MailFilter
  searchFilters: SearchFilters
  advancedSearchOpen: boolean
  searchActive: boolean
  searchLoading: boolean
  searchError: MailboxErrorInfo | null
  conversationOpen: boolean
  conversationLoading: boolean
  conversationError: MailboxErrorInfo | null
  conversation: MailConversation | null
  attachments: MailAttachment[]
  attachmentsLoading: boolean
  attachmentsError: MailboxErrorInfo | null
  attachmentBusy: string | null
  attachmentNotice: string | null
  summary: MailSummary | null
  summaryLoading: boolean
  summaryError: MailboxErrorInfo | null
  threadSummary: ThreadSummary | null
  threadSummaryLoading: boolean
  threadSummaryError: MailboxErrorInfo | null
  bootLoading: boolean
  messagesLoading: boolean
  loadingMore: boolean
  loadingDetail: boolean
  error: MailboxErrorInfo | null
  detailError: MailboxErrorInfo | null
  actionError: MailboxErrorInfo | null
  actionBusy: string | null
  contacts: MailContact[]
  labels: MailLabel[]
  labelsLoading: boolean
  labelsError: MailboxErrorInfo | null
  organizeOpen: boolean
  aiSearchLoading: boolean
  aiSearchError: MailboxErrorInfo | null
  searchExplanation: string | null
  digest: InboxDigest | null
  digestLoading: boolean
  digestError: MailboxErrorInfo | null
  translateOpen: boolean
  translateLanguage: string
  translation: TranslationResult | null
  translationLoading: boolean
  translationError: MailboxErrorInfo | null
  quickReplies: string[] | null
  quickRepliesLoading: boolean
  quickRepliesError: MailboxErrorInfo | null
}

export interface MailboxViewActions {
  refresh: () => void
  loadMore: () => void
  selectAccount: (accountId: string) => void
  selectFolder: (folderId: string) => void
  selectMessage: (messageId: string) => void
  setFilter: (filter: MailFilter) => void
  setSearchText: (value: string) => void
  setSearchFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void
  toggleAdvancedSearch: () => void
  runSearch: () => void
  clearSearch: () => void
  toggleConversation: () => void
  reloadConversation: () => void
  markThreadRead: (read: boolean) => void
  downloadAttachment: (attachment: MailAttachment) => void
  dismissAttachmentNotice: () => void
  uploadAttachment: () => Promise<UploadedAttachment | null>
  summarize: () => void
  dismissSummary: () => void
  draftReply: (messageId: string, options: ReplyDraftOptions) => Promise<ReplyDraftResult>
  improveDraft: (options: ImproveDraftOptions) => Promise<ImproveDraftResult>
  summarizeThread: () => void
  dismissThreadSummary: () => void
  loadImages: () => void
  openInZoho: () => void
  markRead: (read: boolean) => void
  archive: (archive: boolean) => void
  trash: () => void
  restore: () => void
  dismissActionError: () => void
  saveDraft: (payload: ComposePayload) => Promise<DraftResult>
  sendMail: (payload: ComposePayload) => Promise<SendResult>
  replyMail: (messageId: string, payload: ComposePayload) => Promise<SendResult>
  forwardMail: (messageId: string, payload: ComposePayload) => Promise<SendResult>
  toggleOrganize: () => void
  closeOrganize: () => void
  moveSelected: (folderId: string) => void
  applyFlagToSelected: (flagId: string) => void
  applyLabelsToSelected: (add: string[], remove: string[]) => void
  createLabel: (name: string) => Promise<MailLabel>
  editDraft: (messageId: string) => void
  aiSearch: (prompt: string) => void
  summarizeInbox: () => void
  dismissDigest: () => void
  toggleTranslate: () => void
  setTranslateLanguage: (language: string) => void
  translateSelected: () => void
  dismissTranslation: () => void
  suggestQuickReplies: () => void
  dismissQuickReplies: () => void
  smartCompose: (options: SmartComposeOptions) => Promise<SmartComposeResult>
  suggestSubjects: (text: string) => Promise<SubjectLinesResult>
}

function toErrorInfo(error: unknown): MailboxErrorInfo {
  const normalized = toMailboxError(error)
  return { code: normalized.code, message: normalized.message, status: normalized.status }
}

function updateLabelIds(
  current: string[] | undefined,
  add: string[],
  remove: string[]
): string[] {
  const next = new Set(current ?? [])
  for (const id of remove) next.delete(id)
  for (const id of add) next.add(id)
  return Array.from(next)
}

function mergeMessages(
  current: MailMessageSummary[],
  incoming: MailMessageSummary[]
): MailMessageSummary[] {
  const seen = new Set(current.map((message) => message.id))
  const merged = [...current]
  for (const message of incoming) {
    if (seen.has(message.id)) continue
    seen.add(message.id)
    merged.push(message)
  }
  return merged
}

export function useMailbox(ctx: PluginContext): {
  state: MailboxViewState
  actions: MailboxViewActions
} {
  const api = useMemo(() => createMailboxApi(ctx), [ctx])

  const [accounts, setAccounts] = useState<MailAccount[]>([])
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [folders, setFolders] = useState<MailFolder[]>([])
  const [selectedFolderId, setSelectedFolderId] = useState('')
  const [messages, setMessages] = useState<MailMessageSummary[]>([])
  const [nextPageToken, setNextPageToken] = useState<string | null>(null)
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null)
  const [selectedMessage, setSelectedMessage] = useState<MailMessageDetail | null>(null)
  const [filter, setFilterState] = useState<MailFilter>('all')
  const [searchFilters, setSearchFiltersState] = useState<SearchFilters>(emptySearchFilters)
  const [advancedSearchOpen, setAdvancedSearchOpen] = useState(false)
  const [searchActive, setSearchActive] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState<MailboxErrorInfo | null>(null)
  const [conversationOpen, setConversationOpen] = useState(false)
  const [conversationLoading, setConversationLoading] = useState(false)
  const [conversationError, setConversationError] = useState<MailboxErrorInfo | null>(null)
  const [conversation, setConversation] = useState<MailConversation | null>(null)
  const [attachments, setAttachments] = useState<MailAttachment[]>([])
  const [attachmentsLoading, setAttachmentsLoading] = useState(false)
  const [attachmentsError, setAttachmentsError] = useState<MailboxErrorInfo | null>(null)
  const [attachmentBusy, setAttachmentBusy] = useState<string | null>(null)
  const [attachmentNotice, setAttachmentNotice] = useState<string | null>(null)
  const [summary, setSummary] = useState<MailSummary | null>(null)
  const [summaryLoading, setSummaryLoading] = useState(false)
  const [summaryError, setSummaryError] = useState<MailboxErrorInfo | null>(null)
  const [threadSummary, setThreadSummary] = useState<ThreadSummary | null>(null)
  const [threadSummaryLoading, setThreadSummaryLoading] = useState(false)
  const [threadSummaryError, setThreadSummaryError] = useState<MailboxErrorInfo | null>(null)
  const [bootLoading, setBootLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [error, setError] = useState<MailboxErrorInfo | null>(null)
  const [detailError, setDetailError] = useState<MailboxErrorInfo | null>(null)
  const [actionError, setActionError] = useState<MailboxErrorInfo | null>(null)
  const [actionBusy, setActionBusy] = useState<string | null>(null)
  const [refreshNonce, setRefreshNonce] = useState(0)
  const [contacts, setContacts] = useState<MailContact[]>([])
  const [labels, setLabels] = useState<MailLabel[]>([])
  const [labelsLoading, setLabelsLoading] = useState(false)
  const [labelsError, setLabelsError] = useState<MailboxErrorInfo | null>(null)
  const [organizeOpen, setOrganizeOpen] = useState(false)
  const [aiSearchLoading, setAiSearchLoading] = useState(false)
  const [aiSearchError, setAiSearchError] = useState<MailboxErrorInfo | null>(null)
  const [searchExplanation, setSearchExplanation] = useState<string | null>(null)
  const [digest, setDigest] = useState<InboxDigest | null>(null)
  const [digestLoading, setDigestLoading] = useState(false)
  const [digestError, setDigestError] = useState<MailboxErrorInfo | null>(null)
  const [translateOpen, setTranslateOpen] = useState(false)
  const [translateLanguage, setTranslateLanguageState] = useState('English')
  const [translation, setTranslation] = useState<TranslationResult | null>(null)
  const [translationLoading, setTranslationLoading] = useState(false)
  const [translationError, setTranslationError] = useState<MailboxErrorInfo | null>(null)
  const [quickReplies, setQuickReplies] = useState<string[] | null>(null)
  const [quickRepliesLoading, setQuickRepliesLoading] = useState(false)
  const [quickRepliesError, setQuickRepliesError] = useState<MailboxErrorInfo | null>(null)

  const conversationThreadRef = useRef<string | null>(null)
  const searchRequestRef = useRef(0)
  const summaryRequestRef = useRef(0)
  const threadSummaryRequestRef = useRef(0)
  const autoReadAttemptedRef = useRef<Set<string>>(new Set())

  const statusFilter = filter === 'unread' ? 'unread' : null

  useEffect(() => {
    let cancelled = false
    setBootLoading(true)
    setError(null)
    setDetailError(null)
    setActionError(null)

    ;(async () => {
      try {
        const loadedAccounts = await api.getAccounts()
        if (cancelled) return
        setAccounts(loadedAccounts)
        const primary =
          loadedAccounts.find((account) => account.isPrimary) ?? loadedAccounts[0]
        const accountId = primary?.accountId ?? ''
        setSelectedAccountId(accountId)
        if (!accountId) {
          setFolders([])
          setSelectedFolderId('')
          setLabels([])
          setContacts([])
          setLabelsLoading(false)
          setBootLoading(false)
          return
        }
        const loadedFolders = await api.getFolders(accountId)
        if (cancelled) return
        setFolders(loadedFolders)
        const inbox =
          loadedFolders.find((folder) => folder.type.toLowerCase() === 'inbox') ??
          loadedFolders.find((folder) => folder.name.toLowerCase() === 'inbox') ??
          loadedFolders[0]
        setSelectedFolderId(inbox?.id ?? '')
        setBootLoading(false)
        setLabelsLoading(true)
        setLabelsError(null)
        try {
          const loadedLabels = await api.getLabels(accountId)
          if (cancelled) return
          setLabels(loadedLabels)
        } catch (caught) {
          if (!cancelled) setLabelsError(toErrorInfo(caught))
        } finally {
          if (!cancelled) setLabelsLoading(false)
        }
        if (cancelled) return
        try {
          const loadedContacts = await api.getContacts(accountId)
          if (!cancelled) setContacts(loadedContacts)
        } catch {
          if (!cancelled) setContacts([])
        }
      } catch (caught) {
        if (cancelled) return
        setError(toErrorInfo(caught))
        setBootLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [api, refreshNonce])

  useEffect(() => {
    if (searchActive) return
    if (!selectedAccountId || !selectedFolderId) {
      setMessages([])
      setNextPageToken(null)
      setSelectedMessageId(null)
      setSelectedMessage(null)
      return
    }
    let cancelled = false
    setMessagesLoading(true)
    setError(null)
    setDetailError(null)
    setSelectedMessage(null)
    setSelectedMessageId(null)

    ;(async () => {
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          status: statusFilter,
        })
        if (cancelled) return
        setMessages(page.messages)
        setNextPageToken(page.nextPageToken)
        setMessagesLoading(false)
        if (page.messages[0]) setSelectedMessageId(page.messages[0].id)
      } catch (caught) {
        if (cancelled) return
        setError(toErrorInfo(caught))
        setMessagesLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [api, selectedAccountId, selectedFolderId, statusFilter, refreshNonce, searchActive])

  useEffect(() => {
    if (!selectedAccountId || !selectedMessageId) {
      setSelectedMessage(null)
      setLoadingDetail(false)
      return
    }
    let cancelled = false
    setLoadingDetail(true)
    setDetailError(null)

    ;(async () => {
      try {
        const detail = await api.getMessage(selectedAccountId, selectedMessageId)
        if (cancelled) return
        const alreadyAutoRead = autoReadAttemptedRef.current.has(selectedMessageId)
        setSelectedMessage(alreadyAutoRead && detail.unread ? { ...detail, unread: false } : detail)
        setLoadingDetail(false)
      } catch (caught) {
        if (cancelled) return
        setDetailError(toErrorInfo(caught))
        setLoadingDetail(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [api, selectedAccountId, selectedMessageId])

  // Clear per-message AI output when the selected message changes.
  useEffect(() => {
    summaryRequestRef.current += 1
    setSummary(null)
    setSummaryError(null)
    setSummaryLoading(false)
    setTranslation(null)
    setTranslationError(null)
    setTranslationLoading(false)
    setTranslateOpen(false)
    setQuickReplies(null)
    setQuickRepliesError(null)
    setQuickRepliesLoading(false)
  }, [selectedMessageId])

  // Load attachment metadata for the selected message when it has attachments.
  useEffect(() => {
    const messageId = selectedMessage?.id ?? selectedMessageId
    const hasAttachment = Boolean(selectedMessage?.hasAttachment)
    if (!selectedAccountId || !messageId || !hasAttachment) {
      setAttachments([])
      setAttachmentsLoading(false)
      setAttachmentsError(null)
      return
    }
    let cancelled = false
    setAttachmentsLoading(true)
    setAttachmentsError(null)
    setAttachmentNotice(null)

    ;(async () => {
      try {
        const loaded = await api.listAttachments(selectedAccountId, messageId)
        if (cancelled) return
        setAttachments(loaded)
        setAttachmentsLoading(false)
      } catch (caught) {
        if (cancelled) return
        setAttachmentsError(toErrorInfo(caught))
        setAttachments([])
        setAttachmentsLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [api, selectedAccountId, selectedMessage?.id, selectedMessage?.hasAttachment, selectedMessageId])

  // Mark an unread message as read as soon as it is opened. Uses the list
  // summary immediately so moving quickly to the next message does not cancel
  // the read update before it fires.
  useEffect(() => {
    if (!selectedAccountId || !selectedMessageId) return
    const id = selectedMessageId
    const summary = messages.find((message) => message.id === id)
    const detail = selectedMessage && selectedMessage.id === id ? selectedMessage : null
    const isUnread = detail ? detail.unread : summary?.unread ?? false
    if (!isUnread) return
    if (autoReadAttemptedRef.current.has(id)) return
    autoReadAttemptedRef.current.add(id)
    api
      .setReadState(selectedAccountId, [id], true)
      .then(() => {
        setMessages((current) =>
          current.map((message) => (message.id === id ? { ...message, unread: false } : message))
        )
        setSelectedMessage((current) =>
          current && current.id === id ? { ...current, unread: false } : current
        )
      })
      .catch(() => {
        // Allow a later selection to retry; manual actions surface errors.
        autoReadAttemptedRef.current.delete(id)
      })
  }, [selectedAccountId, selectedMessageId, selectedMessage, messages, api])

  // Polling fallback for the current folder (desktop socket push is optional).
  useEffect(() => {
    if (!selectedAccountId || !selectedFolderId || searchActive) return
    const tick = () => {
      if (typeof document !== 'undefined' && document.hidden) return
      api
        .listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          status: statusFilter,
        })
        .then((page) => {
          setMessages(page.messages)
          setNextPageToken(page.nextPageToken)
        })
        .catch(() => {
          // Keep the last good view; manual refresh surfaces errors.
        })
    }
    const scopedSetInterval = (
      ctx as unknown as { setInterval?: (fn: () => void, ms: number) => () => void }
    ).setInterval
    if (typeof scopedSetInterval === 'function') {
      return scopedSetInterval(tick, 30_000)
    }
    if (typeof window !== 'undefined') {
      const handle = window.setInterval(tick, 30_000)
      return () => window.clearInterval(handle)
    }
    return undefined
  }, [api, ctx, selectedAccountId, selectedFolderId, statusFilter, searchActive])

  const resetConversation = useCallback(() => {
    setConversationOpen(false)
    setConversation(null)
    setConversationError(null)
    setConversationLoading(false)
    conversationThreadRef.current = null
  }, [])

  const effectiveFolderId = useCallback(
    (filters: SearchFilters): string => {
      if (filters.folderId === CURRENT_FOLDER_SCOPE) return selectedFolderId
      return filters.folderId
    },
    [selectedFolderId]
  )

  const executeSearch = useCallback(
    async (filters: SearchFilters, pageToken: string | null, append: boolean) => {
      if (!selectedAccountId) return
      const requestId = ++searchRequestRef.current
      setSearchLoading(true)
      setSearchError(null)
      try {
        const page = await api.searchMessages({
          accountId: selectedAccountId,
          filters: { ...filters, folderId: effectiveFolderId(filters) },
          limit: 20,
          pageToken,
          userQuery: filters.text.trim() || null,
        })
        if (requestId !== searchRequestRef.current) return
        setMessages((current) => (append ? mergeMessages(current, page.messages) : page.messages))
        setNextPageToken(page.nextPageToken)
        setSearchLoading(false)
        if (!append) {
          setSelectedMessageId(page.messages[0]?.id ?? null)
          if (!page.messages.length) setSelectedMessage(null)
        }
      } catch (caught) {
        if (requestId !== searchRequestRef.current) return
        setSearchError(toErrorInfo(caught))
        setSearchLoading(false)
      }
    },
    [api, selectedAccountId, effectiveFolderId]
  )

  const runSearch = useCallback(() => {
    if (!selectedAccountId) return
    if (!hasActiveSearchFilters(searchFilters)) {
      setSearchError({
        code: 'empty_search',
        message: 'Add a search term or filter to search.',
      })
      return
    }
    resetConversation()
    setSelectedMessage(null)
    setSelectedMessageId(null)
    setDetailError(null)
    setOrganizeOpen(false)
    setSearchExplanation(null)
    setAiSearchError(null)
    setDigest(null)
    setDigestError(null)
    setSearchActive(true)
    void executeSearch(searchFilters, null, false)
  }, [selectedAccountId, searchFilters, executeSearch, resetConversation])

  const clearSearch = useCallback(() => {
    searchRequestRef.current += 1
    setSearchLoading(false)
    setSearchError(null)
    setSearchFiltersState(emptySearchFilters())
    setSearchExplanation(null)
    setAiSearchError(null)
    if (!searchActive) return
    setSearchActive(false)
    setNextPageToken(null)
    setOrganizeOpen(false)
    resetConversation()
    setSelectedMessage(null)
    setSelectedMessageId(null)
  }, [searchActive, resetConversation])

  const reloadMessages = useCallback(
    async (preferredId?: string | null) => {
      if (!selectedAccountId || !selectedFolderId) return
      if (searchActive) {
        await executeSearch(searchFilters, null, false)
        return
      }
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          status: statusFilter,
        })
        setMessages(page.messages)
        setNextPageToken(page.nextPageToken)
        const nextSelected =
          page.messages.find((message) => message.id === preferredId) ?? page.messages[0]
        setSelectedMessageId(nextSelected?.id ?? null)
        if (!nextSelected) setSelectedMessage(null)
      } catch (caught) {
        setError(toErrorInfo(caught))
      }
    },
    [api, selectedAccountId, selectedFolderId, statusFilter, searchActive, searchFilters, executeSearch]
  )

  const selectAccount = useCallback(
    (accountId: string) => {
      if (!accountId || accountId === selectedAccountId) return
      setSelectedAccountId(accountId)
      setSelectedFolderId('')
      setContacts([])
      setBootLoading(true)
      setError(null)
      setSearchActive(false)
      setSearchFiltersState(emptySearchFilters())
      setSearchError(null)
      setSearchExplanation(null)
      setAiSearchError(null)
      setDigest(null)
      setDigestError(null)
      setOrganizeOpen(false)
      resetConversation()
      setSelectedMessageId(null)
      setSelectedMessage(null)
      ;(async () => {
        try {
          const loadedFolders = await api.getFolders(accountId)
          setFolders(loadedFolders)
          const inbox =
            loadedFolders.find((folder) => folder.type.toLowerCase() === 'inbox') ??
            loadedFolders.find((folder) => folder.name.toLowerCase() === 'inbox') ??
            loadedFolders[0]
          setSelectedFolderId(inbox?.id ?? '')
          setBootLoading(false)
          try {
            setLabelsLoading(true)
            const loadedLabels = await api.getLabels(accountId)
            setLabels(loadedLabels)
            setLabelsError(null)
          } catch (caught) {
            setLabels([])
            setLabelsError(toErrorInfo(caught))
          } finally {
            setLabelsLoading(false)
          }
          try {
            setContacts(await api.getContacts(accountId))
          } catch {
            setContacts([])
          }
        } catch (caught) {
          setError(toErrorInfo(caught))
          setBootLoading(false)
        }
      })()
    },
    [api, selectedAccountId, resetConversation]
  )

  const selectFolder = useCallback(
    (folderId: string) => {
      if (folderId === selectedFolderId && !searchActive) return
      searchRequestRef.current += 1
      setSelectedFolderId(folderId)
      setSelectedMessageId(null)
      setSelectedMessage(null)
      setSearchActive(false)
      setSearchLoading(false)
      setSearchError(null)
      setSearchFiltersState(emptySearchFilters())
      setSearchExplanation(null)
      setAiSearchError(null)
      setDigest(null)
      setDigestError(null)
      setOrganizeOpen(false)
      resetConversation()
    },
    [selectedFolderId, searchActive, resetConversation]
  )

  const selectMessage = useCallback(
    (messageId: string) => {
      setSelectedMessageId(messageId)
      setSelectedMessage(null)
      setAttachmentNotice(null)
      setOrganizeOpen(false)
      const withinConversation = Boolean(
        conversation && conversation.messages.some((message) => message.id === messageId)
      )
      if (!withinConversation) resetConversation()
    },
    [conversation, resetConversation]
  )

  const setFilter = useCallback(
    (next: MailFilter) => {
      if (next === filter) return
      setFilterState(next)
      setSelectedMessageId(null)
      setSelectedMessage(null)
      setOrganizeOpen(false)
      resetConversation()
    },
    [filter, resetConversation]
  )

  const setSearchText = useCallback((value: string) => {
    setSearchFiltersState((current) => ({ ...current, text: value }))
  }, [])

  const setSearchFilter = useCallback(
    <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
      setSearchFiltersState((current) => ({ ...current, [key]: value }))
    },
    []
  )

  const toggleAdvancedSearch = useCallback(() => {
    setAdvancedSearchOpen((open) => !open)
  }, [])

  const loadMore = useCallback(() => {
    if (!nextPageToken || loadingMore || !selectedAccountId) return
    if (searchActive) {
      setLoadingMore(true)
      ;(async () => {
        try {
          const requestId = ++searchRequestRef.current
          const page = await api.searchMessages({
            accountId: selectedAccountId,
            filters: { ...searchFilters, folderId: effectiveFolderId(searchFilters) },
            limit: 20,
            pageToken: nextPageToken,
            userQuery: searchFilters.text.trim() || null,
          })
          if (requestId !== searchRequestRef.current) return
          setMessages((current) => mergeMessages(current, page.messages))
          setNextPageToken(page.nextPageToken)
        } catch (caught) {
          setSearchError(toErrorInfo(caught))
        } finally {
          setLoadingMore(false)
        }
      })()
      return
    }
    if (!selectedFolderId) return
    setLoadingMore(true)
    ;(async () => {
      try {
        const page = await api.listMessages({
          accountId: selectedAccountId,
          folderId: selectedFolderId,
          limit: 20,
          pageToken: nextPageToken,
          status: statusFilter,
        })
        setMessages((current) => mergeMessages(current, page.messages))
        setNextPageToken(page.nextPageToken)
      } catch (caught) {
        setError(toErrorInfo(caught))
      } finally {
        setLoadingMore(false)
      }
    })()
  }, [
    api,
    selectedAccountId,
    selectedFolderId,
    statusFilter,
    nextPageToken,
    loadingMore,
    searchActive,
    searchFilters,
    effectiveFolderId,
  ])

  const runAction = useCallback(
    async (
      key: string,
      action: () => Promise<void>,
      after?: () => void
    ) => {
      if (actionBusy) return
      setActionBusy(key)
      setActionError(null)
      try {
        await action()
        after?.()
      } catch (caught) {
        setActionError(toErrorInfo(caught))
      } finally {
        setActionBusy(null)
      }
    },
    [actionBusy]
  )

  const selectedSummary = useMemo(
    () => messages.find((message) => message.id === selectedMessageId) ?? null,
    [messages, selectedMessageId]
  )

  const activeThreadId = selectedMessage?.threadId || selectedSummary?.threadId || ''
  const threadContextId = conversation?.threadId || activeThreadId

  useEffect(() => {
    threadSummaryRequestRef.current += 1
    setThreadSummary(null)
    setThreadSummaryError(null)
    setThreadSummaryLoading(false)
  }, [threadContextId])

  const loadConversation = useCallback(
    async (threadId: string) => {
      if (!selectedAccountId || !threadId) return
      setConversationLoading(true)
      setConversationError(null)
      try {
        const loaded = await api.getConversation(selectedAccountId, threadId)
        setConversation(loaded)
        conversationThreadRef.current = threadId
      } catch (caught) {
        setConversationError(toErrorInfo(caught))
      } finally {
        setConversationLoading(false)
      }
    },
    [api, selectedAccountId]
  )

  const toggleConversation = useCallback(() => {
    if (conversationOpen) {
      setConversationOpen(false)
      return
    }
    setConversationOpen(true)
    if (activeThreadId && conversationThreadRef.current !== activeThreadId) {
      void loadConversation(activeThreadId)
    }
  }, [conversationOpen, activeThreadId, loadConversation])

  const reloadConversation = useCallback(() => {
    if (activeThreadId) void loadConversation(activeThreadId)
  }, [activeThreadId, loadConversation])

  const markThreadRead = useCallback(
    (read: boolean) => {
      if (!selectedAccountId || !activeThreadId) return
      const threadId = activeThreadId
      void runAction(
        read ? 'thread-read' : 'thread-unread',
        () => api.setThreadReadState(selectedAccountId, [threadId], read),
        () => {
          setMessages((current) =>
            current.map((message) =>
              message.threadId === threadId ? { ...message, unread: !read } : message
            )
          )
          setSelectedMessage((current) =>
            current && current.threadId === threadId ? { ...current, unread: !read } : current
          )
          setConversation((current) =>
            current && current.threadId === threadId
              ? {
                  ...current,
                  info: {
                    ...current.info,
                    unread: !read,
                    unreadCount: read ? 0 : current.info.count,
                  },
                  messages: current.messages.map((message) => ({
                    ...message,
                    unread: !read,
                  })),
                }
              : current
          )
          if (conversationOpen) void loadConversation(threadId)
        }
      )
    },
    [api, selectedAccountId, activeThreadId, runAction, conversationOpen, loadConversation]
  )

  const downloadAttachment = useCallback(
    (attachment: MailAttachment) => {
      const messageId = selectedMessage?.id ?? selectedMessageId
      if (!selectedAccountId || !messageId) return
      const os = ctx.os
      if (!os || typeof os.pickSavePath !== 'function') {
        setAttachmentsError({
          code: 'save_dialog_unavailable',
          message: 'The save dialog is unavailable in this Hermes build.',
        })
        return
      }
      void (async () => {
        setAttachmentNotice(null)
        setAttachmentsError(null)
        try {
          const destination = await os.pickSavePath?.({
            title: 'Save attachment',
            defaultPath: attachment.name,
          })
          if (!destination) return
          setAttachmentBusy(attachment.id)
          const saved = await api.saveAttachment(
            selectedAccountId,
            messageId,
            attachment.id,
            destination
          )
          setAttachmentNotice(`Saved ${saved.fileName} to ${saved.path}`)
        } catch (caught) {
          setAttachmentsError(toErrorInfo(caught))
        } finally {
          setAttachmentBusy(null)
        }
      })()
    },
    [api, ctx, selectedAccountId, selectedMessage?.id, selectedMessageId]
  )

  const dismissAttachmentNotice = useCallback(() => {
    setAttachmentNotice(null)
    setAttachmentsError(null)
  }, [])

  const uploadAttachment = useCallback(async (): Promise<UploadedAttachment | null> => {
    if (!selectedAccountId) {
      throw new MailboxApiError('no_account', 'No Zoho account connected.')
    }
    const os = ctx.os
    if (!os || typeof os.pickOpenPath !== 'function') {
      throw new MailboxApiError(
        'pick_dialog_unavailable',
        'The file picker is unavailable in this Hermes build.'
      )
    }
    const path = await os.pickOpenPath({ title: 'Attach file' })
    if (!path) return null
    return api.uploadAttachment(selectedAccountId, path)
  }, [api, ctx, selectedAccountId])

  const summarize = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || summaryLoading) return
    const messageId = selectedMessageId
    const requestId = ++summaryRequestRef.current
    setSummaryLoading(true)
    setSummaryError(null)
    setSummary(null)
    api
      .summarizeMessage(selectedAccountId, messageId)
      .then((result) => {
        if (requestId !== summaryRequestRef.current) return
        setSummary(result.summary)
        setSummaryLoading(false)
      })
      .catch((caught) => {
        if (requestId !== summaryRequestRef.current) return
        setSummaryError(toErrorInfo(caught))
        setSummaryLoading(false)
      })
  }, [api, selectedAccountId, selectedMessageId, summaryLoading])

  const dismissSummary = useCallback(() => {
    summaryRequestRef.current += 1
    setSummary(null)
    setSummaryError(null)
    setSummaryLoading(false)
  }, [])

  const draftReply = useCallback(
    async (messageId: string, options: ReplyDraftOptions) => {
      if (!selectedAccountId) {
        throw new MailboxApiError('no_account', 'No Zoho account connected.')
      }
      return api.draftReply(selectedAccountId, messageId, options)
    },
    [api, selectedAccountId]
  )

  const improveDraft = useCallback(
    async (options: ImproveDraftOptions) => api.improveDraft(options),
    [api]
  )

  const summarizeThread = useCallback(() => {
    if (!selectedAccountId || !activeThreadId || threadSummaryLoading) return
    const threadId = activeThreadId
    const requestId = ++threadSummaryRequestRef.current
    setThreadSummaryLoading(true)
    setThreadSummaryError(null)
    setThreadSummary(null)
    api
      .summarizeThread(selectedAccountId, threadId)
      .then((result) => {
        if (requestId !== threadSummaryRequestRef.current) return
        setThreadSummary(result.summary)
        setThreadSummaryLoading(false)
      })
      .catch((caught) => {
        if (requestId !== threadSummaryRequestRef.current) return
        setThreadSummaryError(toErrorInfo(caught))
        setThreadSummaryLoading(false)
      })
  }, [api, selectedAccountId, activeThreadId, threadSummaryLoading])

  const dismissThreadSummary = useCallback(() => {
    threadSummaryRequestRef.current += 1
    setThreadSummary(null)
    setThreadSummaryError(null)
    setThreadSummaryLoading(false)
  }, [])

  const loadImages = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || actionBusy) return
    const messageId = selectedMessageId
    void runAction('load-images', async () => {
      const detail = await api.getMessage(selectedAccountId, messageId, { loadImages: true })
      setSelectedMessage(detail)
    })
  }, [api, selectedAccountId, selectedMessageId, actionBusy, runAction])

  const openInZoho = useCallback(() => {
    const account = accounts.find((item) => item.accountId === selectedAccountId)
    const url = buildZohoMessageUrl(account, selectedMessage)
    if (!url) return
    const os = ctx.os
    if (!os || typeof os.openExternal !== 'function') {
      setActionError({
        code: 'external_browser_unavailable',
        message: 'Opening Zoho Mail in a browser is unavailable in this Hermes build.',
      })
      return
    }
    setActionError(null)
    void os
      .openExternal(url)
      .then((opened) => {
        if (!opened) {
          setActionError({
            code: 'external_browser_unavailable',
            message: 'Hermes could not open Zoho Mail in your browser.',
          })
        }
      })
      .catch((caught) => setActionError(toErrorInfo(caught)))
  }, [accounts, ctx, selectedAccountId, selectedMessage])

  const markRead = useCallback(
    (read: boolean) => {
      if (!selectedAccountId || !selectedMessageId) return
      const messageId = selectedMessageId
      void runAction(
        read ? 'read' : 'unread',
        () => api.setReadState(selectedAccountId, [messageId], read),
        () => {
          if (read) autoReadAttemptedRef.current.add(messageId)
          else autoReadAttemptedRef.current.delete(messageId)
          setMessages((current) =>
            current.map((message) =>
              message.id === messageId ? { ...message, unread: !read } : message
            )
          )
          setSelectedMessage((current) =>
            current && current.id === messageId ? { ...current, unread: !read } : current
          )
        }
      )
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  )

  const archive = useCallback(
    (archiveFlag: boolean) => {
      if (!selectedAccountId || !selectedMessageId) return
      const messageId = selectedMessageId
      void runAction(
        archiveFlag ? 'archive' : 'unarchive',
        () => api.archiveMessages(selectedAccountId, [messageId], archiveFlag),
        () => {
          setSelectedMessageId(null)
          setSelectedMessage(null)
          resetConversation()
          void reloadMessages(null)
        }
      )
    },
    [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]
  )

  const trash = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId) return
    const messageId = selectedMessageId
    void runAction(
      'trash',
      () => api.moveToTrash(selectedAccountId, [messageId]),
      () => {
        setSelectedMessageId(null)
        setSelectedMessage(null)
        resetConversation()
        void reloadMessages(null)
      }
    )
  }, [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation])

  const restore = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId) return
    const messageId = selectedMessageId
    void runAction(
      'restore',
      () => api.restoreFromTrash(selectedAccountId, [messageId]),
      () => {
        setSelectedMessageId(null)
        setSelectedMessage(null)
        resetConversation()
        void reloadMessages(null)
      }
    )
  }, [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation])

  const refresh = useCallback(() => {
    setActionError(null)
    setDetailError(null)
    setOrganizeOpen(false)
    setRefreshNonce((value) => value + 1)
    if (searchActive) void executeSearch(searchFilters, null, false)
  }, [searchActive, executeSearch, searchFilters])

  const dismissActionError = useCallback(() => setActionError(null), [])

  const refreshAfterCompose = useCallback(
    async (preferredId?: string | null) => {
      if (!selectedAccountId) return
      try {
        await api.getFolders(selectedAccountId, true)
      } catch {
        // The visible message refresh below still runs if folder refresh fails.
      }
      await reloadMessages(preferredId ?? selectedMessageId)
    },
    [api, selectedAccountId, reloadMessages, selectedMessageId]
  )

  const saveDraft = useCallback(
    async (payload: ComposePayload) => {
      if (!selectedAccountId) throw new Error('No Zoho account connected.')
      const result = await api.saveDraft(selectedAccountId, payload)
      await refreshAfterCompose(selectedMessageId)
      return result
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  )

  const sendMail = useCallback(
    async (payload: ComposePayload) => {
      if (!selectedAccountId) throw new Error('No Zoho account connected.')
      const result = await api.sendMail(selectedAccountId, payload)
      await refreshAfterCompose(selectedMessageId)
      return result
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  )

  const replyMail = useCallback(
    async (messageId: string, payload: ComposePayload) => {
      if (!selectedAccountId) throw new Error('No Zoho account connected.')
      const result = await api.replyToMessage(selectedAccountId, messageId, payload)
      await refreshAfterCompose(selectedMessageId)
      return result
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  )

  const forwardMail = useCallback(
    async (messageId: string, payload: ComposePayload) => {
      if (!selectedAccountId) throw new Error('No Zoho account connected.')
      const result = await api.forwardMessage(selectedAccountId, messageId, payload)
      await refreshAfterCompose(selectedMessageId)
      return result
    },
    [api, selectedAccountId, selectedMessageId, refreshAfterCompose]
  )

  const toggleOrganize = useCallback(() => setOrganizeOpen((open) => !open), [])
  const closeOrganize = useCallback(() => setOrganizeOpen(false), [])

  const moveSelected = useCallback(
    (folderId: string) => {
      if (!selectedAccountId || !selectedMessageId || !folderId) return
      const ids = [selectedMessageId]
      void runAction(
        'move',
        () => api.moveMessages(selectedAccountId, ids, folderId),
        () => {
          setSelectedMessageId(null)
          setSelectedMessage(null)
          setOrganizeOpen(false)
          resetConversation()
          void reloadMessages(null)
        }
      )
    },
    [api, selectedAccountId, selectedMessageId, runAction, reloadMessages, resetConversation]
  )

  const applyFlagToSelected = useCallback(
    (flagId: string) => {
      if (!selectedAccountId || !selectedMessageId) return
      const ids = [selectedMessageId]
      void runAction(
        'flag',
        () => api.applyFlag(selectedAccountId, ids, flagId),
        () => {
          setMessages((current) =>
            current.map((message) =>
              message.id === selectedMessageId ? { ...message, flagId } : message
            )
          )
          setSelectedMessage((current) =>
            current && current.id === selectedMessageId ? { ...current, flagId } : current
          )
        }
      )
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  )

  const applyLabelsToSelected = useCallback(
    (add: string[], remove: string[]) => {
      if (
        !selectedAccountId ||
        !selectedMessageId ||
        (!add.length && !remove.length)
      ) {
        return
      }
      const ids = [selectedMessageId]
      void runAction(
        'labels',
        async () => {
          if (add.length) await api.applyLabels(selectedAccountId, ids, add, 'apply')
          if (remove.length) await api.applyLabels(selectedAccountId, ids, remove, 'remove')
        },
        () => {
          setMessages((current) =>
            current.map((message) =>
              message.id === selectedMessageId
                ? { ...message, labelIds: updateLabelIds(message.labelIds, add, remove) }
                : message
            )
          )
          setSelectedMessage((current) =>
            current && current.id === selectedMessageId
              ? { ...current, labelIds: updateLabelIds(current.labelIds, add, remove) }
              : current
          )
        }
      )
    },
    [api, selectedAccountId, selectedMessageId, runAction]
  )

  const createLabel = useCallback(
    async (name: string) => {
      if (!selectedAccountId) {
        throw new MailboxApiError('no_account', 'No Zoho account connected.')
      }
      const created = await api.createLabel(selectedAccountId, name)
      try {
        const fresh = await api.getLabels(selectedAccountId)
        setLabels(fresh)
      } catch {
        setLabels((current) =>
          current.some((label) => label.id === created.id) ? current : [...current, created]
        )
      }
      return created
    },
    [api, selectedAccountId]
  )

  const editDraft = useCallback(
    (messageId: string) => {
      if (!selectedAccountId || actionBusy) return
      void runAction('edit-draft', async () => {
        const draft = await api.getDraft(selectedAccountId, messageId)
        openCompose('draft', undefined, draft)
      })
    },
    [api, selectedAccountId, actionBusy, runAction]
  )

  const aiSearch = useCallback(
    (prompt: string) => {
      if (!selectedAccountId || aiSearchLoading) return
      const text = prompt.trim()
      if (!text) {
        setAiSearchError({
          code: 'empty_prompt',
          message: 'Describe the emails you want to find.',
        })
        return
      }
      setAiSearchLoading(true)
      setAiSearchError(null)
      api
        .suggestSearchFilters(selectedAccountId, text)
        .then((suggestion) => {
          setSearchFiltersState(suggestion.filters)
          setSearchExplanation(suggestion.explanation || null)
          resetConversation()
          setSelectedMessage(null)
          setSelectedMessageId(null)
          setDetailError(null)
          setOrganizeOpen(false)
          setDigest(null)
          setDigestError(null)
          setSearchActive(true)
          void executeSearch(suggestion.filters, null, false)
          setAiSearchLoading(false)
        })
        .catch((caught) => {
          setAiSearchError(toErrorInfo(caught))
          setAiSearchLoading(false)
        })
    },
    [api, selectedAccountId, aiSearchLoading, executeSearch, resetConversation]
  )

  const summarizeInbox = useCallback(() => {
    if (!selectedAccountId || digestLoading) return
    const folderId = selectedFolderId || undefined
    setDigestLoading(true)
    setDigestError(null)
    setDigest(null)
    api
      .summarizeInbox(selectedAccountId, folderId)
      .then((result) => {
        setDigest(result)
        setDigestLoading(false)
      })
      .catch((caught) => {
        setDigestError(toErrorInfo(caught))
        setDigestLoading(false)
      })
  }, [api, selectedAccountId, selectedFolderId, digestLoading])

  const dismissDigest = useCallback(() => {
    setDigest(null)
    setDigestError(null)
    setDigestLoading(false)
  }, [])

  const toggleTranslate = useCallback(() => {
    if (translateOpen) {
      setTranslateOpen(false)
      setTranslation(null)
      setTranslationError(null)
    } else {
      setTranslateOpen(true)
    }
  }, [translateOpen])

  const setTranslateLanguage = useCallback((language: string) => {
    setTranslateLanguageState(language)
  }, [])

  const translateSelected = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || translationLoading) return
    const messageId = selectedMessageId
    setTranslationLoading(true)
    setTranslationError(null)
    api
      .translateMessage(selectedAccountId, messageId, translateLanguage)
      .then((result) => {
        setTranslation(result)
        setTranslationLoading(false)
      })
      .catch((caught) => {
        setTranslationError(toErrorInfo(caught))
        setTranslationLoading(false)
      })
  }, [api, selectedAccountId, selectedMessageId, translateLanguage, translationLoading])

  const dismissTranslation = useCallback(() => {
    setTranslation(null)
    setTranslationError(null)
    setTranslationLoading(false)
  }, [])

  const suggestQuickReplies = useCallback(() => {
    if (!selectedAccountId || !selectedMessageId || quickRepliesLoading) return
    const messageId = selectedMessageId
    setQuickRepliesLoading(true)
    setQuickRepliesError(null)
    setQuickReplies(null)
    api
      .quickReplies(selectedAccountId, messageId)
      .then((result) => {
        setQuickReplies(result.replies)
        setQuickRepliesLoading(false)
      })
      .catch((caught) => {
        setQuickRepliesError(toErrorInfo(caught))
        setQuickRepliesLoading(false)
      })
  }, [api, selectedAccountId, selectedMessageId, quickRepliesLoading])

  const dismissQuickReplies = useCallback(() => {
    setQuickReplies(null)
    setQuickRepliesError(null)
    setQuickRepliesLoading(false)
  }, [])

  const smartCompose = useCallback(
    async (options: SmartComposeOptions) => api.smartCompose(options),
    [api]
  )

  const suggestSubjects = useCallback(
    async (text: string) => api.suggestSubjectLines(text),
    [api]
  )

  return {
    state: {
      accounts,
      selectedAccountId,
      folders,
      selectedFolderId,
      messages,
      nextPageToken,
      selectedMessageId,
      selectedMessage,
      filter,
      searchFilters,
      advancedSearchOpen,
      searchActive,
      searchLoading,
      searchError,
      conversationOpen,
      conversationLoading,
      conversationError,
      conversation,
      attachments,
      attachmentsLoading,
      attachmentsError,
      attachmentBusy,
      attachmentNotice,
      summary,
      summaryLoading,
      summaryError,
      threadSummary,
      threadSummaryLoading,
      threadSummaryError,
      bootLoading,
      messagesLoading,
      loadingMore,
      loadingDetail,
      error,
      detailError,
      actionError,
      actionBusy,
      contacts,
      labels,
      labelsLoading,
      labelsError,
      organizeOpen,
      aiSearchLoading,
      aiSearchError,
      searchExplanation,
      digest,
      digestLoading,
      digestError,
      translateOpen,
      translateLanguage,
      translation,
      translationLoading,
      translationError,
      quickReplies,
      quickRepliesLoading,
      quickRepliesError,
    },
    actions: {
      refresh,
      loadMore,
      selectAccount,
      selectFolder,
      selectMessage,
      setFilter,
      setSearchText,
      setSearchFilter,
      toggleAdvancedSearch,
      runSearch,
      clearSearch,
      toggleConversation,
      reloadConversation,
      markThreadRead,
      downloadAttachment,
      dismissAttachmentNotice,
      uploadAttachment,
      summarize,
      dismissSummary,
      draftReply,
      improveDraft,
      summarizeThread,
      dismissThreadSummary,
      loadImages,
      openInZoho,
      markRead,
      archive,
      trash,
      restore,
      dismissActionError,
      saveDraft,
      sendMail,
      replyMail,
      forwardMail,
      toggleOrganize,
      closeOrganize,
      moveSelected,
      applyFlagToSelected,
      applyLabelsToSelected,
      createLabel,
      editDraft,
      aiSearch,
      summarizeInbox,
      dismissDigest,
      toggleTranslate,
      setTranslateLanguage,
      translateSelected,
      dismissTranslation,
      suggestQuickReplies,
      dismissQuickReplies,
      smartCompose,
      suggestSubjects,
    },
  }
}

