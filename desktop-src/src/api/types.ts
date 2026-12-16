export type MailFolderIcon = 'inbox' | 'draft' | 'send' | 'archive' | 'spam' | 'trash' | 'folder'

export interface MailAccount {
  accountId: string
  email: string
  displayName: string
  isPrimary: boolean
  accountType?: string
  webmailBase?: string
}

export interface MailContact {
  name: string
  email: string
}

export interface MailFolder {
  id: string
  name: string
  type: string
  path?: string
  archived?: boolean
  icon: MailFolderIcon
}

export interface MailMessageSummary {
  id: string
  threadId?: string
  folderId: string
  folderName?: string
  subject: string
  snippet: string
  senderName: string
  senderEmail: string
  toAddress: string
  ccAddress: string
  bccAddress?: string
  draftId?: string
  flagId?: string
  labelIds?: string[]
  receivedAt: number
  receivedLabel?: string
  unread: boolean
  hasAttachment: boolean
  hasInline: boolean
  size: number
  priority: string
}

export interface MailMessageDetail extends MailMessageSummary {
  bodyHtml: string
  bodyText: string
  bodyMode: 'html' | 'text'
  bodyTruncated: boolean
  blockedImageCount: number
  imagesLoaded: boolean
}

export interface MailSummary {
  tldr: string
  keyPoints: string[]
  actionItems: string[]
  dates: string[]
  provider?: string
  model?: string
}

export interface MailSummaryResult {
  messageId: string
  summary: MailSummary
}

export type ReplyIntent = 'agree' | 'decline' | 'ask_info' | 'custom'
export type ReplyTone = 'professional' | 'friendly' | 'direct'
export type ReplyLength = 'short' | 'standard' | 'detailed'

export interface ReplyDraftOptions {
  intent: ReplyIntent
  tone: ReplyTone
  length: ReplyLength
  instruction?: string
}

export interface ReplyDraft {
  text: string
  intent: ReplyIntent
  tone: ReplyTone
  length: ReplyLength
  provider?: string
  model?: string
}

export interface ReplyDraftResult {
  messageId: string
  draft: ReplyDraft
}

export type ImproveAction = 'rewrite' | 'shorten' | 'expand' | 'change_tone'
export type ImproveTone = 'professional' | 'friendly' | 'direct'

export interface ImproveDraftOptions {
  text: string
  action: ImproveAction
  tone?: ImproveTone
}

export interface ImproveDraftResult {
  text: string
  action: ImproveAction
  tone: string
  provider?: string
  model?: string
}

export interface MailMessagePage {
  messages: MailMessageSummary[]
  nextPageToken: string | null
}

export interface MailAttachment {
  id: string
  name: string
  size: number
  inline: boolean
}

export interface UploadedAttachment {
  fileName: string
  size: number
  reference: Record<string, unknown>
}

export interface SaveAttachmentResult {
  path: string
  fileName: string
  size: number
}

export interface ConversationInfo {
  threadId: string
  subject: string
  summary: string
  count: number
  unreadCount: number
  unread: boolean
  hasAttachment: boolean
  sender: string
  senderAddress: string
  flagged: boolean
}

export interface MailConversation {
  threadId: string
  info: ConversationInfo
  messages: MailMessageSummary[]
  nextPageToken: string | null
}

export interface ThreadSummary {
  tldr: string
  keyPoints: string[]
  actionItems: string[]
  dates: string[]
  pending: string
  provider?: string
  model?: string
}

export interface ThreadSummaryResult {
  threadId: string
  summary: ThreadSummary
}

export type SearchStatus = '' | 'unread' | 'read'

export interface SearchFilters {
  text: string
  from: string
  dateFrom: string
  dateTo: string
  folderId: string
  status: SearchStatus
  hasAttachment: boolean
}

export interface MailboxErrorInfo {
  code: string
  message: string
  status?: number
}

export type MailFilter = 'all' | 'unread'

export type ComposeContentType = 'plaintext' | 'html'
export type ComposeMode = 'new' | 'reply' | 'forward' | 'draft'

export interface MailLabel {
  id: string
  name: string
  color?: string
}

export interface DraftAttachment {
  id: string
  name: string
  size: number
}

export interface MailDraft {
  draftId: string
  messageId: string
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  content: string
  contentType: ComposeContentType
  bodyTruncated: boolean
  attachments: DraftAttachment[]
}

export interface ComposePayload {
  fromAddress: string
  toAddress: string
  ccAddress: string
  bccAddress: string
  subject: string
  content: string
  contentType: ComposeContentType
  includeSignature: boolean
  includeOriginalContent?: boolean
  draftId?: string
  idempotencyKey?: string
  attachments?: Array<Record<string, unknown>>
  attachmentsCopy?: Array<{ messageId: string; attachmentId: string }>
}

export interface SendResult {
  idempotencyKey: string
  replayed: boolean
  result?: unknown
}

export interface DraftResult {
  draftId?: string
  result?: unknown
}

export interface SmartComposeOptions {
  prompt: string
  tone: ReplyTone
  length: ReplyLength
}

export interface SmartComposeResult {
  subject: string
  body: string
  tone: ReplyTone
  length: ReplyLength
  provider?: string
  model?: string
}

export interface SearchFilterSuggestion {
  filters: SearchFilters
  explanation: string
  provider?: string
  model?: string
}

export interface InboxDigest {
  tldr: string
  highlights: string[]
  actionItems: string[]
  dates: string[]
  provider?: string
  model?: string
}

export interface TranslationResult {
  messageId: string
  text: string
  targetLanguage: string
  provider?: string
  model?: string
}

export interface QuickRepliesResult {
  messageId: string
  replies: string[]
  provider?: string
  model?: string
}

export interface SubjectLinesResult {
  subjects: string[]
  provider?: string
  model?: string
}
