declare module '@hermes/plugin-sdk' {
  import type { ReactNode } from 'react'

  export const ROUTES_AREA: string
  export const SIDEBAR_NAV_AREA: string
  export const PALETTE_AREA: string

  export interface PaletteContribution {
    id: string
    label: string
    keywords?: string[]
    run: () => void
  }

  export interface RouteContribution {
    path: string
  }

  export interface SidebarNavContribution {
    codicon: string
    label: string
    path: string
    tier?: string
  }

  export interface PluginContribution {
    id: string
    area: string
    order?: number
    title?: string
    render?: () => ReactNode
    data?: unknown
  }

  export interface PluginFileDialogOptions {
    defaultPath?: string
    filters?: Array<{ extensions: string[]; name: string }>
    title?: string
  }

  export interface PluginOs {
    openExternal?: (url: string) => Promise<boolean>
    revealPath?: (path: string) => Promise<boolean>
    pickSavePath?: (options?: PluginFileDialogOptions) => Promise<null | string>
    pickOpenPath?: (options?: PluginFileDialogOptions) => Promise<null | string>
    writeClipboard?: (text: string) => Promise<boolean>
  }

  export interface PluginContext {
    readonly source: string
    register: (contribution: PluginContribution) => () => void
    registerMany: (contributions: PluginContribution[]) => () => void
    onDispose: (fn: () => void) => void
    rest: <T>(path: string, opts?: unknown) => Promise<T>
    os?: PluginOs
    socket: (path: string, onMessage: (data: unknown) => void) => () => void
    onEvent: (type: string, listener: (event: unknown) => void) => () => void
    setInterval?: (fn: () => void, ms: number) => () => void
    storage: {
      get: <T>(key: string, fallback: T) => T
      set: (key: string, value: unknown) => void
      remove: (key: string) => void
    }
  }

  export const host: {
    navigate: (path: string) => void
  }
}
