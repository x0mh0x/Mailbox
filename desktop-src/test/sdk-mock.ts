import type { PluginContribution, PluginContext } from '@hermes/plugin-sdk'

export const ROUTES_AREA = 'routes'
export const SIDEBAR_NAV_AREA = 'sidebar.nav'
export const PALETTE_AREA = 'palette'

export const __navigations: string[] = []

export const host = {
  navigate(path: string): void {
    __navigations.push(path)
  },
}

export type MockRestHandler = (
  path: string,
  opts?: unknown
) => Promise<unknown> | unknown

export interface MockContext extends PluginContext {
  contributions: PluginContribution[]
  disposed: Array<() => void>
}

export function createMockContext(restHandler?: MockRestHandler): MockContext {
  const contributions: PluginContribution[] = []
  const disposed: Array<() => void> = []
  return {
    source: 'plugin:mailbox',
    os: {
      async openExternal() {
        return false
      },
      async revealPath() {
        return false
      },
      async pickSavePath() {
        return null
      },
      async pickOpenPath() {
        return null
      },
      async writeClipboard() {
        return false
      },
    },
    contributions,
    disposed,
    register(contribution: PluginContribution) {
      contributions.push(contribution)
      return () => {
        const index = contributions.indexOf(contribution)
        if (index >= 0) contributions.splice(index, 1)
      }
    },
    registerMany(items: PluginContribution[]) {
      for (const item of items) contributions.push(item)
      return () => {
        for (const item of items) {
          const index = contributions.indexOf(item)
          if (index >= 0) contributions.splice(index, 1)
        }
      }
    },
    onDispose(fn: () => void) {
      disposed.push(fn)
    },
    async rest<T>(path: string, opts?: unknown) {
      if (restHandler) return (await restHandler(path, opts)) as T
      return {} as T
    },
    socket() {
      return () => {}
    },
    onEvent() {
      return () => {}
    },
    setInterval() {
      return () => {}
    },
    storage: {
      get<T>(_key: string, fallback: T) {
        return fallback
      },
      set() {},
      remove() {},
    },
  }
}
