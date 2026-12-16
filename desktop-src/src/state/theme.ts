import { useSyncExternalStore } from 'react'

export type HusainTheme = 'dark' | 'light'

export const THEME_STORAGE_KEY = 'husain-theme'
export const THEME_CHANGE_EVENT = 'husain:themechange'

function safeStorage(): Storage | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage
  } catch {
    // Restricted frames/tests may deny storage access.
  }
  return null
}

export function readStoredTheme(): HusainTheme {
  const storage = safeStorage()
  if (storage) {
    try {
      const saved = storage.getItem(THEME_STORAGE_KEY)
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // ignore
    }
  }
  try {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      const attr = root?.getAttribute?.('data-theme')
      if (attr === 'dark' || attr === 'light') return attr
      if (root?.classList?.contains('dark')) return 'dark'
    }
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      if (window.matchMedia('(prefers-color-scheme: light)').matches) return 'light'
    }
  } catch {
    // default safely to Obsidian
  }
  return 'dark'
}

let currentTheme: HusainTheme = readStoredTheme()
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of Array.from(listeners)) listener()
}

export function getTheme(): HusainTheme {
  return currentTheme
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setTheme(next: HusainTheme): void {
  currentTheme = next
  const storage = safeStorage()
  if (storage) {
    try {
      storage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // ignore persistence errors
    }
  }
  try {
    const target =
      typeof window !== 'undefined'
        ? window
        : typeof globalThis !== 'undefined'
          ? globalThis
          : null
    const EventCtor = (globalThis as { CustomEvent?: typeof CustomEvent }).CustomEvent
    if (target && typeof (target as EventTarget).dispatchEvent === 'function' && EventCtor) {
      target.dispatchEvent(new EventCtor(THEME_CHANGE_EVENT, { detail: { theme: next } }))
    }
  } catch {
    // ignore event dispatch errors in headless environments
  }
  emit()
}

export function toggleTheme(): HusainTheme {
  const next: HusainTheme = currentTheme === 'dark' ? 'light' : 'dark'
  setTheme(next)
  return next
}

export function resetThemeState(): void {
  currentTheme = readStoredTheme()
  emit()
}

export function useHusainTheme(): HusainTheme {
  return useSyncExternalStore(subscribeTheme, getTheme, getTheme)
}
