import { useSyncExternalStore } from 'react'
import type { ComposeMode, MailDraft, MailMessageDetail } from '../api/types'

export interface ComposeIntent {
  mode: ComposeMode
  sourceMessage?: MailMessageDetail
  draft?: MailDraft
  initialBody?: string
}

let composeIntent: ComposeIntent | null = null
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of Array.from(listeners)) listener()
}

export function getComposeIntent(): ComposeIntent | null {
  return composeIntent
}

export function getComposeOpen(): boolean {
  return composeIntent !== null
}

export function subscribeUi(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function openCompose(
  mode: ComposeMode = 'new',
  sourceMessage?: MailMessageDetail,
  draft?: MailDraft,
  initialBody?: string
): void {
  composeIntent = { mode, sourceMessage, draft, initialBody }
  emit()
}

export function closeCompose(): void {
  if (composeIntent === null) return
  composeIntent = null
  emit()
}

export function setComposeOpen(open: boolean): void {
  if (open) openCompose('new')
  else closeCompose()
}

export function resetUiState(): void {
  composeIntent = null
  emit()
}

export function useComposeIntent(): ComposeIntent | null {
  return useSyncExternalStore(subscribeUi, getComposeIntent, getComposeIntent)
}

export function useComposeOpen(): boolean {
  return useSyncExternalStore(subscribeUi, getComposeOpen, getComposeOpen)
}
