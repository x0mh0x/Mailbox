import type { PluginContext } from '@hermes/plugin-sdk'
import type {
  ComposePayload,
  DraftResult,
  ImproveAction,
  ImproveDraftOptions,
  ImproveDraftResult,
  InboxDigest,
  MailAccount,
  MailDraft,
  MailLabel,
  MailAttachment,
  MailContact,
  MailConversation,
  MailFolder,
  MailMessageDetail,
  MailMessagePage,
  MailSummary,
  MailSummaryResult,
  MailboxErrorInfo,
  ReplyDraft,
  QuickRepliesResult,
  ReplyDraftOptions,
  ReplyDraftResult,
  ReplyLength,
  ReplyTone,
  SaveAttachmentResult,
  SearchFilterSuggestion,
  SearchFilters,
  SendResult,
  SmartComposeOptions,
  SmartComposeResult,
  SubjectLinesResult,
  ThreadSummary,
  ThreadSummaryResult,
  TranslationResult,
  UploadedAttachment,
} from './types'

interface ErrorEnvelope {
  ok?: boolean
  error?: { code?: string; message?: string }
  detail?: string
  message?: string
  code?: string
  status?: number
}

export class MailboxApiError extends Error implements MailboxErrorInfo {
  readonly code: string
  readonly status?: number

  constructor(code: string, message: string, status?: number) {
    super(message)
    this.name = 'MailboxApiError'
    this.code = code
    this.status = status
  }
}

export function toMailboxError(error: unknown): MailboxApiError {
  if (error instanceof MailboxApiError) return error
  const source = (error ?? {}) as ErrorEnvelope
  let code = source.error?.code ?? source.code
  let message = source.error?.message ?? source.message ?? source.detail ?? 'Mailbox request failed'
  const status = typeof source.status === 'number' ? source.status : undefined

  if (typeof message === 'string') {
    const trimmed = message.trim()
    if (trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed) as ErrorEnvelope
        if (parsed.error?.message) message = parsed.error.message
        if (parsed.error?.code) code = parsed.error.code
      } catch {
        // keep original message
      }
    }
  }

  const lower = message.toLowerCase()
  if (!code && (status === 401 || /reauth|oauth|unauthorized|401/.test(lower))) {
    code = 'reauth_required'
  }
  if (!code && (status === 503 || /not connected|unavailable/.test(lower))) {
    code = 'mcp_unavailable'
  }
  return new MailboxApiError(code ?? 'mailbox_error', message || 'Mailbox request failed', status)
}

interface OkEnvelope {
  ok?: boolean
  error?: { code?: string; message?: string }
}

interface AccountsResponse extends OkEnvelope {
  accounts?: MailAccount[]
}

interface FoldersResponse extends OkEnvelope {
  folders?: MailFolder[]
}

interface ContactsResponse extends OkEnvelope {
  contacts?: MailContact[]
}

interface MessagesResponse extends OkEnvelope {
  messages?: MailMessagePage['messages']
  nextPageToken?: string | null
}

interface MessageResponse extends OkEnvelope {
  message?: MailMessageDetail
}

interface SendResponse extends OkEnvelope {
  idempotencyKey?: string
  replayed?: boolean
  result?: unknown
}

interface DraftResponse extends OkEnvelope {
  draftId?: string
  result?: unknown
}

interface SearchResponse extends OkEnvelope {
  messages?: MailMessagePage['messages']
  nextPageToken?: string | null
}

interface ConversationResponse extends OkEnvelope {
  threadId?: string
  info?: MailConversation['info']
  messages?: MailConversation['messages']
  nextPageToken?: string | null
}

interface AttachmentsResponse extends OkEnvelope {
  attachments?: MailAttachment[]
}

interface SaveAttachmentResponse extends OkEnvelope {
  path?: string
  fileName?: string
  size?: number
}

interface UploadAttachmentResponse extends OkEnvelope {
  attachment?: UploadedAttachment
}

interface SummaryResponse extends OkEnvelope {
  messageId?: string
  summary?: MailSummary
}

interface ReplyDraftResponse extends OkEnvelope {
  messageId?: string
  draft?: ReplyDraft
}

interface ImproveDraftResponse extends OkEnvelope {
  text?: string
  action?: ImproveAction
  tone?: string
  provider?: string
  model?: string
}

interface ThreadSummaryResponse extends OkEnvelope {
  threadId?: string
  summary?: ThreadSummary
}

interface LabelsResponse extends OkEnvelope {
  labels?: MailLabel[]
}

interface LabelResponse extends OkEnvelope {
  label?: MailLabel
}

interface DraftDetailResponse extends OkEnvelope {
  draft?: MailDraft
}

interface SmartComposeResponse extends OkEnvelope {
  subject?: string
  body?: string
  tone?: ReplyTone
  length?: ReplyLength
  provider?: string
  model?: string
}

interface SearchFilterResponse extends OkEnvelope {
  filters?: SearchFilters
  explanation?: string
  provider?: string
  model?: string
}

interface DigestResponse extends OkEnvelope {
  tldr?: string
  highlights?: string[]
  actionItems?: string[]
  dates?: string[]
  provider?: string
  model?: string
}

interface TranslationResponse extends OkEnvelope {
  messageId?: string
  text?: string
  targetLanguage?: string
  provider?: string
  model?: string
}

interface QuickRepliesResponse extends OkEnvelope {
  messageId?: string
  replies?: string[]
  provider?: string
  model?: string
}

interface SubjectLinesResponse extends OkEnvelope {
  subjects?: string[]
  provider?: string
  model?: string
}

function query(params: Record<string, string | number | boolean | null | undefined>): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') continue
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
  }
  return parts.length ? `?${parts.join('&')}` : ''
}

export interface ListMessagesOptions {
  accountId: string
  folderId?: string | null
  limit?: number
  pageToken?: string | null
  status?: 'read' | 'unread' | null
}

export interface SearchMessagesOptions {
  accountId: string
  filters: SearchFilters
  limit?: number
  pageToken?: string | null
  userQuery?: string | null
}

export interface MailboxApi {
  getAccounts: () => Promise<MailAccount[]>
  getFolders: (accountId: string, refresh?: boolean) => Promise<MailFolder[]>
  getContacts: (accountId: string) => Promise<MailContact[]>
  listMessages: (options: ListMessagesOptions) => Promise<MailMessagePage>
  getMessage: (
    accountId: string,
    messageId: string,
    options?: { loadImages?: boolean }
  ) => Promise<MailMessageDetail>
  setReadState: (accountId: string, messageIds: string[], read: boolean) => Promise<void>
  archiveMessages: (accountId: string, messageIds: string[], archive: boolean) => Promise<void>
  moveToTrash: (accountId: string, messageIds: string[]) => Promise<void>
  restoreFromTrash: (accountId: string, messageIds: string[]) => Promise<void>
  saveDraft: (accountId: string, payload: ComposePayload) => Promise<DraftResult>
  sendMail: (accountId: string, payload: ComposePayload) => Promise<SendResult>
  replyToMessage: (
    accountId: string,
    messageId: string,
    payload: ComposePayload
  ) => Promise<SendResult>
  forwardMessage: (
    accountId: string,
    messageId: string,
    payload: ComposePayload
  ) => Promise<SendResult>
  searchMessages: (options: SearchMessagesOptions) => Promise<MailMessagePage>
  getConversation: (accountId: string, threadId: string) => Promise<MailConversation>
  setThreadReadState: (accountId: string, threadIds: string[], read: boolean) => Promise<void>
  listAttachments: (accountId: string, messageId: string) => Promise<MailAttachment[]>
  saveAttachment: (
    accountId: string,
    messageId: string,
    attachmentId: string,
    path: string
  ) => Promise<SaveAttachmentResult>
  uploadAttachment: (accountId: string, path: string) => Promise<UploadedAttachment>
  summarizeMessage: (accountId: string, messageId: string) => Promise<MailSummaryResult>
  draftReply: (
    accountId: string,
    messageId: string,
    options: ReplyDraftOptions
  ) => Promise<ReplyDraftResult>
  improveDraft: (options: ImproveDraftOptions) => Promise<ImproveDraftResult>
  summarizeThread: (accountId: string, threadId: string) => Promise<ThreadSummaryResult>
  getLabels: (accountId: string) => Promise<MailLabel[]>
  createLabel: (accountId: string, name: string, color?: string) => Promise<MailLabel>
  applyLabels: (
    accountId: string,
    messageIds: string[],
    labelIds: string[],
    action: 'apply' | 'remove'
  ) => Promise<void>
  applyFlag: (accountId: string, messageIds: string[], flagId: string) => Promise<void>
  moveMessages: (accountId: string, messageIds: string[], folderId: string) => Promise<void>
  getDraft: (accountId: string, messageId: string) => Promise<MailDraft>
  smartCompose: (options: SmartComposeOptions) => Promise<SmartComposeResult>
  suggestSearchFilters: (accountId: string, prompt: string) => Promise<SearchFilterSuggestion>
  summarizeInbox: (accountId: string, folderId?: string | null) => Promise<InboxDigest>
  translateMessage: (
    accountId: string,
    messageId: string,
    targetLanguage: string
  ) => Promise<TranslationResult>
  quickReplies: (accountId: string, messageId: string) => Promise<QuickRepliesResult>
  suggestSubjectLines: (text: string) => Promise<SubjectLinesResult>
}

export function createMailboxApi(ctx: PluginContext): MailboxApi {
  async function request<T>(
    path: string,
    options?: { method?: string; body?: unknown }
  ): Promise<T> {
    let response: unknown
    try {
      response = await ctx.rest<unknown>(path, options)
    } catch (error) {
      throw toMailboxError(error)
    }
    const envelope = response as OkEnvelope | null
    if (!envelope || envelope.ok === false) {
      throw toMailboxError(envelope ?? {})
    }
    return envelope as T
  }

  return {
    async getAccounts() {
      const response = await request<AccountsResponse>('/accounts')
      return Array.isArray(response.accounts) ? response.accounts : []
    },

    async getFolders(accountId, refresh = false) {
      const response = await request<FoldersResponse>(
        `/folders${query({ accountId, refresh: refresh ? true : undefined })}`
      )
      return Array.isArray(response.folders) ? response.folders : []
    },

    async getContacts(accountId) {
      const response = await request<ContactsResponse>(`/contacts${query({ accountId })}`)
      return Array.isArray(response.contacts) ? response.contacts : []
    },

    async listMessages(options) {
      const response = await request<MessagesResponse>(
        `/messages${query({
          accountId: options.accountId,
          folderId: options.folderId,
          limit: options.limit ?? 20,
          pageToken: options.pageToken,
          status: options.status,
        })}`
      )
      return {
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken:
          typeof response.nextPageToken === 'string' && response.nextPageToken
            ? response.nextPageToken
            : null,
      }
    },

    async getMessage(accountId, messageId, options) {
      const response = await request<MessageResponse>(
        `/messages/${encodeURIComponent(messageId)}${query({
          accountId,
          loadImages: options?.loadImages ? true : undefined,
        })}`
      )
      if (!response.message) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no message.')
      }
      return response.message
    },

    async setReadState(accountId, messageIds, read) {
      await request('/messages/read-state', {
        method: 'POST',
        body: { accountId, messageIds, read },
      })
    },

    async archiveMessages(accountId, messageIds, archive) {
      await request('/messages/archive', {
        method: 'POST',
        body: { accountId, messageIds, archive },
      })
    },

    async moveToTrash(accountId, messageIds) {
      await request('/messages/trash', {
        method: 'POST',
        body: { accountId, messageIds },
      })
    },

    async restoreFromTrash(accountId, messageIds) {
      await request('/messages/restore', {
        method: 'POST',
        body: { accountId, messageIds },
      })
    },

    async saveDraft(accountId, payload) {
      const response = await request<DraftResponse>('/drafts', {
        method: 'POST',
        body: { accountId, ...payload },
      })
      return { draftId: response.draftId, result: response.result }
    },

    async sendMail(accountId, payload) {
      const response = await request<SendResponse>('/messages/send', {
        method: 'POST',
        body: { accountId, ...payload },
      })
      return normalizeSendResult(response, payload.idempotencyKey)
    },

    async replyToMessage(accountId, messageId, payload) {
      const response = await request<SendResponse>(
        `/messages/${encodeURIComponent(messageId)}/reply`,
        {
          method: 'POST',
          body: { accountId, ...payload },
        }
      )
      return normalizeSendResult(response, payload.idempotencyKey)
    },

    async forwardMessage(accountId, messageId, payload) {
      const response = await request<SendResponse>(
        `/messages/${encodeURIComponent(messageId)}/forward`,
        {
          method: 'POST',
          body: { accountId, ...payload },
        }
      )
      return normalizeSendResult(response, payload.idempotencyKey)
    },

    async searchMessages(options) {
      const { filters } = options
      const response = await request<SearchResponse>(
        `/search${query({
          accountId: options.accountId,
          text: filters.text,
          from: filters.from,
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
          folderId: filters.folderId,
          status: filters.status,
          hasAttachment: filters.hasAttachment ? true : undefined,
          limit: options.limit ?? 20,
          pageToken: options.pageToken,
          userQuery: options.userQuery,
        })}`
      )
      return {
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken:
          typeof response.nextPageToken === 'string' && response.nextPageToken
            ? response.nextPageToken
            : null,
      }
    },

    async getConversation(accountId, threadId) {
      const response = await request<ConversationResponse>(
        `/conversations/${encodeURIComponent(threadId)}${query({ accountId })}`
      )
      if (!response.info) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no conversation.')
      }
      return {
        threadId: response.threadId ?? threadId,
        info: response.info,
        messages: Array.isArray(response.messages) ? response.messages : [],
        nextPageToken:
          typeof response.nextPageToken === 'string' && response.nextPageToken
            ? response.nextPageToken
            : null,
      }
    },

    async setThreadReadState(accountId, threadIds, read) {
      await request('/threads/read-state', {
        method: 'POST',
        body: { accountId, threadIds, read },
      })
    },

    async listAttachments(accountId, messageId) {
      const response = await request<AttachmentsResponse>(
        `/messages/${encodeURIComponent(messageId)}/attachments${query({ accountId })}`
      )
      return Array.isArray(response.attachments) ? response.attachments : []
    },

    async saveAttachment(accountId, messageId, attachmentId, path) {
      const response = await request<SaveAttachmentResponse>(
        `/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(
          attachmentId
        )}/save`,
        {
          method: 'POST',
          body: { accountId, path },
        }
      )
      return {
        path: response.path ?? path,
        fileName: response.fileName ?? 'attachment',
        size: typeof response.size === 'number' ? response.size : 0,
      }
    },

    async uploadAttachment(accountId, path) {
      const response = await request<UploadAttachmentResponse>('/attachments/upload', {
        method: 'POST',
        body: { accountId, path },
      })
      if (!response.attachment) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no uploaded attachment.')
      }
      return response.attachment
    },

    async summarizeMessage(accountId, messageId) {
      const response = await request<SummaryResponse>(
        `/messages/${encodeURIComponent(messageId)}/summarize`,
        {
          method: 'POST',
          body: { accountId },
        }
      )
      if (!response.summary) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no AI summary.')
      }
      return {
        messageId: response.messageId ?? messageId,
        summary: response.summary,
      }
    },

    async draftReply(accountId, messageId, options) {
      const body: Record<string, unknown> = {
        accountId,
        intent: options.intent,
        tone: options.tone,
        length: options.length,
      }
      if (options.instruction) body.instruction = options.instruction
      const response = await request<ReplyDraftResponse>(
        `/messages/${encodeURIComponent(messageId)}/reply-draft`,
        { method: 'POST', body }
      )
      if (!response.draft) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no reply draft.')
      }
      return {
        messageId: response.messageId ?? messageId,
        draft: response.draft,
      }
    },

    async improveDraft(options) {
      const body: Record<string, unknown> = {
        text: options.text,
        action: options.action,
      }
      if (options.action === 'change_tone' && options.tone) body.tone = options.tone
      const response = await request<ImproveDraftResponse>('/ai/improve-draft', {
        method: 'POST',
        body,
      })
      if (typeof response.text !== 'string') {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no improved draft.')
      }
      return {
        text: response.text,
        action: response.action ?? options.action,
        tone: response.tone ?? options.tone ?? '',
        provider: response.provider,
        model: response.model,
      }
    },

    async summarizeThread(accountId, threadId) {
      const response = await request<ThreadSummaryResponse>(
        `/conversations/${encodeURIComponent(threadId)}/summarize`,
        {
          method: 'POST',
          body: { accountId },
        }
      )
      if (!response.summary) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no thread summary.')
      }
      return {
        threadId: response.threadId ?? threadId,
        summary: response.summary,
      }
    },

    async getLabels(accountId) {
      const response = await request<LabelsResponse>(`/labels${query({ accountId })}`)
      return Array.isArray(response.labels) ? response.labels : []
    },

    async createLabel(accountId, name, color) {
      const body: Record<string, unknown> = { accountId, name }
      if (color) body.color = color
      const response = await request<LabelResponse>('/labels', { method: 'POST', body })
      if (!response.label) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no label.')
      }
      return response.label
    },

    async applyLabels(accountId, messageIds, labelIds, action) {
      await request('/messages/labels', {
        method: 'POST',
        body: { accountId, messageIds, labelIds, action },
      })
    },

    async applyFlag(accountId, messageIds, flagId) {
      await request('/messages/flag', {
        method: 'POST',
        body: { accountId, messageIds, flagId },
      })
    },

    async moveMessages(accountId, messageIds, folderId) {
      await request('/messages/move', {
        method: 'POST',
        body: { accountId, messageIds, folderId },
      })
    },

    async getDraft(accountId, messageId) {
      const response = await request<DraftDetailResponse>(
        `/drafts/${encodeURIComponent(messageId)}${query({ accountId })}`
      )
      if (!response.draft) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no draft.')
      }
      return response.draft
    },

    async smartCompose(options) {
      const response = await request<SmartComposeResponse>('/ai/compose', {
        method: 'POST',
        body: { prompt: options.prompt, tone: options.tone, length: options.length },
      })
      if (typeof response.body !== 'string' || !response.body.trim()) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no AI draft.')
      }
      return {
        subject: response.subject ?? '',
        body: response.body,
        tone: response.tone ?? options.tone,
        length: response.length ?? options.length,
        provider: response.provider,
        model: response.model,
      }
    },

    async suggestSearchFilters(accountId, prompt) {
      const response = await request<SearchFilterResponse>('/ai/search-filters', {
        method: 'POST',
        body: { accountId, prompt },
      })
      if (!response.filters) {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no search filters.')
      }
      return {
        filters: response.filters,
        explanation: response.explanation ?? '',
        provider: response.provider,
        model: response.model,
      }
    },

    async summarizeInbox(accountId, folderId) {
      const body: Record<string, unknown> = { accountId }
      if (folderId) body.folderId = folderId
      const response = await request<DigestResponse>('/ai/digest', {
        method: 'POST',
        body,
      })
      return {
        tldr: response.tldr ?? '',
        highlights: Array.isArray(response.highlights) ? response.highlights : [],
        actionItems: Array.isArray(response.actionItems) ? response.actionItems : [],
        dates: Array.isArray(response.dates) ? response.dates : [],
        provider: response.provider,
        model: response.model,
      }
    },

    async translateMessage(accountId, messageId, targetLanguage) {
      const response = await request<TranslationResponse>(
        `/messages/${encodeURIComponent(messageId)}/translate`,
        {
          method: 'POST',
          body: { accountId, targetLanguage },
        }
      )
      if (typeof response.text !== 'string') {
        throw new MailboxApiError('invalid_response', 'Mailbox returned no translation.')
      }
      return {
        messageId: response.messageId ?? messageId,
        text: response.text,
        targetLanguage: response.targetLanguage ?? targetLanguage,
        provider: response.provider,
        model: response.model,
      }
    },

    async quickReplies(accountId, messageId) {
      const response = await request<QuickRepliesResponse>(
        `/messages/${encodeURIComponent(messageId)}/quick-replies`,
        {
          method: 'POST',
          body: { accountId },
        }
      )
      return {
        messageId: response.messageId ?? messageId,
        replies: Array.isArray(response.replies) ? response.replies : [],
        provider: response.provider,
        model: response.model,
      }
    },

    async suggestSubjectLines(text) {
      const response = await request<SubjectLinesResponse>('/ai/subject-lines', {
        method: 'POST',
        body: { text },
      })
      return {
        subjects: Array.isArray(response.subjects) ? response.subjects : [],
        provider: response.provider,
        model: response.model,
      }
    },
  }
}

function normalizeSendResult(response: SendResponse, fallbackKey?: string): SendResult {
  return {
    idempotencyKey:
      typeof response.idempotencyKey === 'string' && response.idempotencyKey
        ? response.idempotencyKey
        : fallbackKey ?? '',
    replayed: response.replayed === true,
    result: response.result,
  }
}
