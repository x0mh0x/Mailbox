import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { PALETTE_AREA, ROUTES_AREA, SIDEBAR_NAV_AREA } from '@hermes/plugin-sdk'
import { __navigations, createMockContext } from './sdk-mock'
import { BentoCard } from '../src/components/BentoCard'
import { Button } from '../src/components/Button'
import { TextInput } from '../src/components/Input'
import { SegmentedControl } from '../src/components/SegmentedControl'
import { ThemeSwitch } from '../src/components/ThemeSwitch'
import { BrandMark } from '../src/design/BrandMark'
import {
  ALABASTER_LIGHT_TOKENS,
  HUSAIN_LAYOUT,
  HUSAIN_RADII,
  HUSAIN_TYPOGRAPHY,
  MAILBOX_STYLESHEET,
  OBSIDIAN_DARK_TOKENS,
} from '../src/design/tokens'
import plugin from '../src/plugin'
import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  getTheme,
  resetThemeState,
  setTheme,
  toggleTheme,
} from '../src/state/theme'
import {
  closeCompose,
  getComposeIntent,
  getComposeOpen,
  openCompose,
  resetUiState,
} from '../src/state/ui'
import { createMailboxApi, toMailboxError } from '../src/api/client'
import type { ImproveDraftOptions, SmartComposeOptions } from '../src/api/types'
import { ComposeSheet, filterContactSuggestions } from '../src/views/ComposeSheet'
import { buildZohoMessageUrl } from '../src/views/useMailbox'
import { RichTextEditor, htmlToText, textToHtml } from '../src/components/RichTextEditor'
import { MailboxView } from '../src/views/MailboxView'
import {
  SAMPLE_ACCOUNTS,
  SAMPLE_ACTIONS,
  SAMPLE_ATTACHMENTS,
  SAMPLE_CONTACTS,
  SAMPLE_CONVERSATION,
  SAMPLE_DETAIL,
  SAMPLE_DIGEST,
  SAMPLE_DRAFT,
  SAMPLE_FOLDERS,
  SAMPLE_MESSAGES,
  SAMPLE_LABELS,
  SAMPLE_QUICK_REPLIES,
  SAMPLE_SUBJECT_LINES,
  SAMPLE_SUMMARY,
  SAMPLE_TRANSLATION,
  SAMPLE_THREAD_SUMMARY,
  createSampleState,
} from '../src/views/sampleData'

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  assert.equal(clean.length, 6, `Expected 6-digit hex, got ${hex}`)
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ]
}

function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const s = channel / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(foreground: string, background: string): number {
  const a = luminance(foreground)
  const b = luminance(background)
  const hi = Math.max(a, b)
  const lo = Math.min(a, b)
  return (hi + 0.05) / (lo + 0.05)
}

describe('Husain token fidelity and WCAG AA contrast', () => {
  it('matches the Obsidian Dark and Alabaster Light palette, radii, and typography', () => {
    assert.equal(OBSIDIAN_DARK_TOKENS.bgCanvas, '#080808')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgSurface, '#131314')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgSurfaceElevated, '#1C1C1C')
    assert.equal(OBSIDIAN_DARK_TOKENS.bgTile, '#1E1E20')
    assert.equal(OBSIDIAN_DARK_TOKENS.textPrimary, '#F5F4EF')
    assert.equal(OBSIDIAN_DARK_TOKENS.textSecondary, '#AEACA4')
    assert.equal(OBSIDIAN_DARK_TOKENS.textTertiary, '#918F88')
    assert.equal(OBSIDIAN_DARK_TOKENS.accentSolid, '#EDEAE1')
    assert.equal(OBSIDIAN_DARK_TOKENS.accentOnSolid, '#121212')

    assert.equal(ALABASTER_LIGHT_TOKENS.bgCanvas, '#ECEAE3')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgSurface, '#F7F6F2')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgSurfaceElevated, '#FFFFFF')
    assert.equal(ALABASTER_LIGHT_TOKENS.bgTile, '#EFECE5')
    assert.equal(ALABASTER_LIGHT_TOKENS.textPrimary, '#141413')
    assert.equal(ALABASTER_LIGHT_TOKENS.textSecondary, '#52504A')
    assert.equal(ALABASTER_LIGHT_TOKENS.textTertiary, '#646159')
    assert.equal(ALABASTER_LIGHT_TOKENS.accentSolid, '#1C1C1B')
    assert.equal(ALABASTER_LIGHT_TOKENS.accentOnSolid, '#F7F6F2')

    assert.equal(HUSAIN_RADII.bentoOuter, '24px')
    assert.equal(HUSAIN_RADII.bentoMobile, '20px')
    assert.equal(HUSAIN_RADII.card, '16px')
    assert.equal(HUSAIN_RADII.tile, '14px')
    assert.equal(HUSAIN_RADII.control, '12px')
    assert.equal(HUSAIN_RADII.badge, '8px')
    assert.equal(HUSAIN_RADII.pill, '9999px')
    assert.equal(HUSAIN_LAYOUT.bentoGap, '14px')
    assert.match(HUSAIN_TYPOGRAPHY.fontDisplay, /Plus Jakarta Sans/)
    assert.match(HUSAIN_TYPOGRAPHY.fontBody, /Inter/)
    assert.match(HUSAIN_TYPOGRAPHY.fontMono, /JetBrains Mono/)
  })

  it('clears 4.5:1 contrast for ink, accent, and mineral status pairs in both polarities', () => {
    for (const tokens of [OBSIDIAN_DARK_TOKENS, ALABASTER_LIGHT_TOKENS]) {
      for (const surface of [tokens.bgCanvas, tokens.bgSurface, tokens.bgSurfaceElevated, tokens.bgTile]) {
        for (const ink of [tokens.textPrimary, tokens.textSecondary, tokens.textTertiary]) {
          assert.ok(
            contrast(ink, surface) >= 4.5,
            `Expected ${ink} on ${surface} >= 4.5, got ${contrast(ink, surface).toFixed(2)}`
          )
        }
        for (const status of [
          tokens.successFg,
          tokens.warningFg,
          tokens.dangerFg,
          tokens.infoFg,
        ]) {
          assert.ok(
            contrast(status, surface) >= 4.5,
            `Expected ${status} on ${surface} >= 4.5, got ${contrast(status, surface).toFixed(2)}`
          )
        }
      }
      assert.ok(contrast(tokens.accentOnSolid, tokens.accentSolid) >= 4.5)
    }
  })
})

describe('Husain stylesheet guardrails', () => {
  it('is plugin-scoped and contains both polarities', () => {
    assert.match(MAILBOX_STYLESHEET, /\.mb-root\s*\{/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-root\[data-theme="light"\]/)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /(^|[},])\s*(:root|body)\b/m)
  })

  it('contains zero banned styling', () => {
    assert.doesNotMatch(MAILBOX_STYLESHEET, /(violet|purple|indigo)/i)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /(?:-webkit-)?background-clip\s*:\s*text/i)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /repeating-(?:linear|radial)-gradient/i)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /text-shadow\s*:/i)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /box-shadow\s*:[^;]*#[0-9a-f]{3,8}/i)
  })

  it('defines the tactile theme pill geometry and envelope icon tile', () => {
    assert.match(MAILBOX_STYLESHEET, /\.mb-theme-switch\s*\{[^}]*width:\s*64px;[^}]*height:\s*36px;/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-theme-switch__thumb\s*\{[^}]*width:\s*26px;[^}]*height:\s*26px;/)
    assert.match(MAILBOX_STYLESHEET, /translateX\(28px\)/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-brand-tile\s*\{[^}]*width:\s*132px;[^}]*height:\s*132px;[^}]*padding:\s*16px;/)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /\.mb-brand-tile\s*\{[^}]*padding:\s*24px;/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-brand-glyph\s*\{[^}]*width:\s*80px;[^}]*height:\s*80px;/)
    assert.doesNotMatch(MAILBOX_STYLESHEET, /\.mb-brand-mark\b/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-mobile-brand \.mb-brand-tile\s*\{[^}]*width:\s*120px;[^}]*height:\s*120px;[^}]*padding:\s*16px;/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-mobile-brand \.mb-brand-glyph\s*\{[^}]*width:\s*72px;[^}]*height:\s*72px;/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-banner--center\s*\{[^}]*align-items:\s*center;/)
    assert.match(MAILBOX_STYLESHEET, /\.mb-banner__body\s*\{[^}]*text-align:\s*left;/)
  })

  it('includes reduced-motion and mobile layout rules', () => {
    assert.match(MAILBOX_STYLESHEET, /@media \(prefers-reduced-motion: reduce\)/)
    assert.match(MAILBOX_STYLESHEET, /@media \(max-width: 760px\)/)
    assert.match(MAILBOX_STYLESHEET, /grid-template-columns: 1fr/)
    assert.match(
      MAILBOX_STYLESHEET,
      /\.mb-ai-compose-row input\.mb-input\s*\{[^}]*flex:\s*0 0 auto;/
    )
  })
})

describe('Husain primitives', () => {
  it('renders the inline Husain mark with adaptive currentColor fill', () => {
    const html = renderToStaticMarkup(<BrandMark />)
    assert.match(html, /aria-label="Husain"/)
    assert.match(html, /<title>Husain<\/title>/)
    assert.match(html, /viewBox="0 0 1702 610"/)
    assert.doesNotMatch(html, /\swidth="/)
    assert.doesNotMatch(html, /\sheight="/)
    assert.doesNotMatch(html, /\sfill="/)
  })

  it('renders the tactile ThemeSwitch with the current-mode glyph and no text label', () => {
    const dark = renderToStaticMarkup(<ThemeSwitch theme="dark" onToggle={() => {}} />)
    assert.match(dark, /aria-pressed="false"/)
    assert.match(dark, /aria-label="Switch to Alabaster light mode"/)
    assert.doesNotMatch(dark, />Obsidian</)
    assert.doesNotMatch(dark, />Alabaster</)

    const light = renderToStaticMarkup(<ThemeSwitch theme="light" onToggle={() => {}} />)
    assert.match(light, /aria-pressed="true"/)
    assert.match(light, /aria-label="Switch to Obsidian dark mode"/)
  })

  it('renders BentoCard, Button, TextInput validation, and SegmentedControl states', () => {
    const card = renderToStaticMarkup(
      <BentoCard ariaLabel="Mail card">
        <span>content</span>
      </BentoCard>
    )
    assert.match(card, /class="mb-card"/)
    assert.match(card, /aria-label="Mail card"/)

    const button = renderToStaticMarkup(<Button variant="primary">Send</Button>)
    assert.match(button, /mb-btn--primary/)
    assert.match(button, />Send</)

    const input = renderToStaticMarkup(
      <TextInput label="To" error="Enter a recipient" value="" onChange={() => {}} />
    )
    assert.match(input, /role="alert"/)
    assert.match(input, /aria-invalid="true"/)

    const segmented = renderToStaticMarkup(
      <SegmentedControl
        ariaLabel="Filter messages"
        options={[
          { label: 'All', value: 'all' },
          { label: 'Unread', value: 'unread' },
        ]}
        value="all"
        onChange={() => {}}
      />
    )
    assert.match(segmented, /aria-pressed="true"/)
    assert.match(segmented, /aria-pressed="false"/)
  })
})

describe('Theme persistence and event contract', () => {
  it('persists polarity, updates state, dispatches husain:themechange, and toggles', () => {
    const originalWindow = (globalThis as { window?: unknown }).window
    const originalStorage = (globalThis as { localStorage?: unknown }).localStorage
    const events: Array<{ theme?: string }> = []
    const storage = new Map<string, string>()
    const fakeWindow = new EventTarget()
    fakeWindow.addEventListener(THEME_CHANGE_EVENT, (event) => {
      events.push((event as CustomEvent<{ theme: string }>).detail)
    })
    ;(globalThis as { window?: unknown }).window = fakeWindow
    ;(globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => void storage.set(key, value),
      removeItem: (key: string) => void storage.delete(key),
      clear: () => storage.clear(),
      key: () => null,
      length: 0,
    }

    try {
      resetThemeState()
      setTheme('light')
      assert.equal(getTheme(), 'light')
      assert.equal(storage.get(THEME_STORAGE_KEY), 'light')
      assert.deepEqual(events.at(-1), { theme: 'light' })
      assert.equal(toggleTheme(), 'dark')
      assert.equal(storage.get(THEME_STORAGE_KEY), 'dark')
    } finally {
      resetThemeState()
      ;(globalThis as { window?: unknown }).window = originalWindow
      ;(globalThis as { localStorage?: unknown }).localStorage = originalStorage
    }
  })
})

describe('Mailbox desktop plugin registration', () => {
  it('registers the route, sidebar row, and palette commands', () => {
    const ctx = createMockContext()
    plugin.register(ctx)
    __navigations.length = 0
    resetUiState()

    const route = ctx.contributions.find((item) => item.area === ROUTES_AREA)
    assert.ok(route)
    assert.deepEqual(route?.data, { path: '/mailbox' })
    assert.equal(typeof route?.render, 'function')
    const routeHtml = renderToStaticMarkup(route!.render!())
    assert.match(routeHtml, /aria-label="Loading messages"/)
    assert.match(routeHtml, /aria-busy="true"/)

    const nav = ctx.contributions.find((item) => item.area === SIDEBAR_NAV_AREA)
    assert.deepEqual(nav?.data, { path: '/mailbox', label: 'Mailbox', codicon: 'mail' })

    const palette = ctx.contributions.filter((item) => item.area === PALETTE_AREA)
    assert.equal(palette.length, 2)
    const open = palette.find((item) => (item.data as { id?: string }).id === 'mailbox.open')
    const compose = palette.find((item) => (item.data as { id?: string }).id === 'mailbox.compose')
    assert.ok(open)
    assert.ok(compose)
    ;(open?.data as { run: () => void }).run()
    ;(compose?.data as { run: () => void }).run()
    assert.deepEqual(__navigations, ['/mailbox', '/mailbox'])
    assert.equal(getComposeOpen(), true)
    assert.equal(getComposeIntent()?.mode, 'new')
    resetUiState()
  })
})

describe('MailboxView live states and polarities', () => {
  it('renders the live DTO shell in Obsidian Dark and Alabaster Light', () => {
    resetThemeState()
    setTheme('dark')
    const dark = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(dark, /data-theme="dark"/)
    assert.match(dark, /data-mailbox-design-system="husain-bento"/)
    assert.match(dark, /--mb-bg-canvas: #080808/)
    assert.match(dark, />Mailbox</)
    assert.match(dark, /class="mb-icon mb-brand-glyph"/)
    assert.match(dark, /<rect x="3" y="5" width="18" height="14" rx="2\.5"/)
    assert.match(dark, /<path d="m4 7 8 6 8-6"/)
    assert.match(dark, /aria-label="Mailbox"/)
    assert.doesNotMatch(dark, /aria-label="Husain"/)
    assert.doesNotMatch(dark, /<title>Husain<\/title>/)
    assert.doesNotMatch(dark, /mb-brand-mark/)
    assert.match(dark, /Q4 roadmap review notes/)
    assert.match(dark, /Zoho MCP/)
    assert.match(dark, /Live Zoho Mail via MCP/)
    assert.doesNotMatch(dark, /Sending requires confirmation/)
    assert.doesNotMatch(dark, /Live Zoho Mail via MCP\. Sending requires confirmation\./)
    assert.doesNotMatch(dark, /class="mb-info-banner"/)
    assert.doesNotMatch(dark, /mb-topbar-compose/)
    assert.match(dark, /mb-nav-compose/)
    assert.doesNotMatch(dark, /Phase 1 static shell/)
    assert.match(dark, /Husain/)
    assert.doesNotMatch(dark, /Hussain|Husein|Hussein/i)
    assert.doesNotMatch(dark, />حسين</)
    assert.match(dark, /class="mb-message-item" role="listitem"/)
    assert.match(dark, /aria-label="Reply"/)
    assert.match(dark, /aria-label="Archive"/)
    assert.match(dark, /aria-label="Move to Trash"/)

    setTheme('light')
    const light = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(light, /data-theme="light"/)
    assert.match(light, />Mailbox</)
    assert.match(light, /Live Zoho Mail via MCP/)

    resetThemeState()
    setTheme('dark')
  })

  it('renders loading, empty, reauth, and plain fallback states', () => {
    const loading = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          bootLoading: true,
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loading, /aria-label="Loading messages"/)
    assert.match(loading, /aria-busy="true"/)

    const empty = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(empty, /This folder is empty/)

    const unreadEmpty = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          filter: 'unread',
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(unreadEmpty, /No unread messages/)

    const reauth = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          error: {
            code: 'reauth_required',
            message: 'Zoho Mail needs to be reconnected.',
            status: 401,
          },
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(reauth, /Reconnect Zoho Mail/)
    assert.match(reauth, /Zoho Mail needs to be reconnected/)
    assert.match(reauth, /Retry/)

    const fallback = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          selectedMessage: {
            ...SAMPLE_DETAIL,
            bodyMode: 'text',
            bodyHtml: '',
            bodyText: 'Plain fallback body',
            bodyTruncated: true,
            blockedImageCount: 2,
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(fallback, /mb-message-plain/)
    assert.match(fallback, /Plain fallback body/)
    assert.match(fallback, /truncated/i)
    assert.match(fallback, /Remote images are blocked/)

    const blockedImages = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          selectedMessage: {
            ...SAMPLE_DETAIL,
            blockedImageCount: 2,
            imagesLoaded: false,
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(blockedImages, /mb-banner--center/)
    assert.match(blockedImages, /Remote images are blocked by default \(2\)\./)
    assert.match(blockedImages, />Load images</)

    const loadedImages = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          selectedMessage: {
            ...SAMPLE_DETAIL,
            bodyHtml: '<p>Hello</p><img src="https://example.com/hero.png" alt="Hero" loading="lazy" referrerpolicy="no-referrer" decoding="async">',
            blockedImageCount: 0,
            imagesLoaded: true,
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loadedImages, /<img src="https:\/\/example\.com\/hero\.png"/)
    assert.doesNotMatch(loadedImages, /Remote images are blocked by default/)
    assert.doesNotMatch(loadedImages, />Load images</)

    const someBlocked = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          selectedMessage: {
            ...SAMPLE_DETAIL,
            blockedImageCount: 1,
            imagesLoaded: true,
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(someBlocked, /Some remote images were blocked for safety \(1\)\./)
    assert.doesNotMatch(someBlocked, />Load images</)
  })

  it('renders the compose sheet with validation and send controls', () => {
    const html = renderToStaticMarkup(
      <ComposeSheet
        account={SAMPLE_ACCOUNTS[0]}
        contacts={SAMPLE_CONTACTS}
        mode="new"
        onClose={() => {}}
        onSaveDraft={async () => ({})}
        onSend={async () => ({ idempotencyKey: 'key', replayed: false })}
        onReply={async () => ({ idempotencyKey: 'key', replayed: false })}
        onForward={async () => ({ idempotencyKey: 'key', replayed: false })}
        onUploadAttachment={async () => null}
        onDraftReply={async () => ({
          messageId: 'm1',
          draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
        })}
        onImproveDraft={async (options) => ({
          text: options.text,
          action: options.action,
          tone: options.tone ?? '',
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSmartCompose={async (options) => ({
          subject: 'AI subject',
          body: options.prompt,
          tone: options.tone,
          length: options.length,
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSuggestSubjects={async () => ({
          subjects: ['Suggested subject'],
          provider: 'test-provider',
          model: 'test-model',
        })}
      />
    )
    assert.match(html, /role="dialog"/)
    assert.match(html, /aria-modal="true"/)
    assert.match(html, /aria-describedby="mb-compose-subtitle"/)
    assert.match(html, /role="combobox"/)
    assert.match(html, /aria-autocomplete="list"/)
    assert.match(html, /class="mb-recipient-wrap"/)
    assert.match(html, /id="mb-compose-subtitle"/)
    assert.match(html, /aria-expanded="false"/)
    assert.match(html, /New message/)
    assert.match(html, /To/)
    assert.match(html, /Subject/)
    assert.match(html, /Body format/)
    assert.match(html, /Append Zoho signature/)
    assert.match(html, /Save draft/)
    assert.match(html, /Review &amp; send/)
    assert.doesNotMatch(html, /static preview/i)
  })

  it('renders reply and forward modes with source context and prefilled recipients', () => {
    const common = {
      account: SAMPLE_ACCOUNTS[0],
      contacts: SAMPLE_CONTACTS,
      sourceMessage: SAMPLE_DETAIL,
      onClose: () => {},
      onSaveDraft: async () => ({}),
      onSend: async () => ({ idempotencyKey: 'key', replayed: false }),
      onReply: async () => ({ idempotencyKey: 'key', replayed: false }),
      onForward: async () => ({ idempotencyKey: 'key', replayed: false }),
      onUploadAttachment: async () => null,
      onDraftReply: async () => ({
        messageId: 'm1',
        draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
      }),
      onImproveDraft: async (options: ImproveDraftOptions) => ({
        text: options.text,
        action: options.action,
        tone: options.tone ?? '',
        provider: 'test-provider',
        model: 'test-model',
      }),
      onSmartCompose: async (options: SmartComposeOptions) => ({
        subject: 'AI subject',
        body: options.prompt,
        tone: options.tone,
        length: options.length,
        provider: 'test-provider',
        model: 'test-model',
      }),
      onSuggestSubjects: async () => ({
        subjects: ['Suggested subject'],
        provider: 'test-provider',
        model: 'test-model',
      }),
    }
    const reply = renderToStaticMarkup(<ComposeSheet {...common} mode="reply" />)
    assert.match(reply, />Reply</)
    assert.match(reply, /Replying to Avery Stone/)
    assert.match(reply, /Re: Q4 roadmap review notes/)
    assert.match(reply, /Include original message/)
    assert.match(reply, /avery\.stone@example\.com/)

    const forward = renderToStaticMarkup(<ComposeSheet {...common} mode="forward" />)
    assert.match(forward, />Forward</)
    assert.match(forward, /Forwarding/)
    assert.match(forward, /Fwd: Q4 roadmap review notes/)
  })

  it('opens compose intents from MailboxView for new, reply, and forward', () => {
    resetUiState()
    openCompose('reply', SAMPLE_DETAIL)
    const replyHtml = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(replyHtml, /role="dialog"/)
    assert.match(replyHtml, /Replying to Avery Stone/)

    openCompose('forward', SAMPLE_DETAIL)
    const forwardHtml = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(forwardHtml, /Forwarding/)
    closeCompose()
    resetUiState()
  })
})

describe('Mailbox API client', () => {
  it('maps REST envelopes, query strings, and action bodies', async () => {
    const calls: Array<{ path: string; opts?: unknown }> = []
    const ctx = createMockContext(async (path, opts) => {
      calls.push({ path, opts })
      if (path === '/accounts') return { ok: true, accounts: SAMPLE_ACCOUNTS }
      if (path.startsWith('/folders')) return { ok: true, folders: SAMPLE_FOLDERS }
      if (path === '/drafts') return { ok: true, draftId: 'draft-9' }
      if (path === '/messages/send') {
        return {
          ok: true,
          idempotencyKey: (opts as { body?: { idempotencyKey?: string } })?.body?.idempotencyKey,
          replayed: false,
        }
      }
      if (path.startsWith('/labels')) {
        if ((opts as { method?: string })?.method === 'POST') {
          return { ok: true, label: { id: 'l3', name: 'New label' } }
        }
        return { ok: true, labels: SAMPLE_LABELS }
      }
      if (path === '/messages/labels' || path === '/messages/flag' || path === '/messages/move') {
        return { ok: true }
      }
      if (path.startsWith('/drafts/draft-1')) {
        return { ok: true, draft: SAMPLE_DRAFT }
      }
      if (path === '/messages/m1/summarize') {
        return { ok: true, messageId: 'm1', summary: SAMPLE_SUMMARY }
      }
      if (path === '/ai/improve-draft') {
        return {
          ok: true,
          text: 'Improved draft text',
          action: (opts as { body?: { action?: string } })?.body?.action ?? 'rewrite',
          tone: (opts as { body?: { tone?: string } })?.body?.tone ?? '',
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path === '/messages/m1/reply-draft') {
        return {
          ok: true,
          messageId: 'm1',
          draft: {
            text: 'Draft reply text',
            intent: 'agree',
            tone: 'friendly',
            length: 'short',
            provider: 'test-provider',
            model: 'test-model',
          },
        }
      }
      if (path.startsWith('/messages/m1/reply') || path.startsWith('/messages/m1/forward')) {
        return {
          ok: true,
          idempotencyKey: (opts as { body?: { idempotencyKey?: string } })?.body?.idempotencyKey,
          replayed: false,
        }
      }
      if (path.startsWith('/messages/m1')) return { ok: true, message: SAMPLE_DETAIL }
      if (path.startsWith('/messages')) {
        return { ok: true, messages: SAMPLE_MESSAGES, nextPageToken: 'tok-2' }
      }
      return { ok: true }
    })
    const api = createMailboxApi(ctx)

    const accounts = await api.getAccounts()
    assert.equal(accounts.length, 1)

    const folders = await api.getFolders('primary', true)
    assert.equal(folders.length, 6)
    assert.match(calls.at(-1)!.path, /refresh=true/)

    const page = await api.listMessages({
      accountId: 'primary',
      folderId: 'f-inbox',
      limit: 5,
      status: 'unread',
    })
    assert.equal(page.messages.length, 5)
    assert.equal(page.nextPageToken, 'tok-2')
    assert.match(calls.at(-1)!.path, /folderId=f-inbox/)
    assert.match(calls.at(-1)!.path, /status=unread/)

    const detail = await api.getMessage('primary', 'm1')
    assert.equal(detail.id, 'm1')
    assert.doesNotMatch(calls.at(-1)!.path, /loadImages=/)

    const loadedDetail = await api.getMessage('primary', 'm1', { loadImages: true })
    assert.equal(loadedDetail.id, 'm1')
    assert.match(calls.at(-1)!.path, /loadImages=true/)

    await api.setReadState('primary', ['m1'], true)
    assert.deepEqual(calls.at(-1), {
      path: '/messages/read-state',
      opts: {
        method: 'POST',
        body: { accountId: 'primary', messageIds: ['m1'], read: true },
      },
    })
    await api.archiveMessages('primary', ['m1'], true)
    assert.deepEqual(calls.at(-1)?.opts, {
      method: 'POST',
      body: { accountId: 'primary', messageIds: ['m1'], archive: true },
    })
    await api.moveToTrash('primary', ['m1'])
    assert.deepEqual(calls.at(-1)?.opts, {
      method: 'POST',
      body: { accountId: 'primary', messageIds: ['m1'] },
    })
    await api.restoreFromTrash('primary', ['m1'])
    assert.equal(calls.at(-1)?.path, '/messages/restore')

    const compose = {
      fromAddress: 'primary@example.com',
      toAddress: 'friend@example.com',
      ccAddress: '',
      bccAddress: '',
      subject: 'Hello',
      content: 'Body',
      contentType: 'plaintext' as const,
      includeSignature: true,
    }
    const draft = await api.saveDraft('primary', compose)
    assert.equal(draft.draftId, 'draft-9')
    assert.equal(calls.at(-1)?.path, '/drafts')

    const sent = await api.sendMail('primary', {
      ...compose,
      idempotencyKey: 'mailbox-send-client-1',
    })
    assert.equal(sent.idempotencyKey, 'mailbox-send-client-1')
    assert.equal(sent.replayed, false)
    assert.equal(calls.at(-1)?.path, '/messages/send')

    const replied = await api.replyToMessage('primary', 'm1', {
      ...compose,
      idempotencyKey: 'mailbox-reply-client-1',
    })
    assert.equal(replied.idempotencyKey, 'mailbox-reply-client-1')
    assert.equal(calls.at(-1)?.path, '/messages/m1/reply')

    const forwarded = await api.forwardMessage('primary', 'm1', {
      ...compose,
      idempotencyKey: 'mailbox-forward-client-1',
    })
    assert.equal(forwarded.idempotencyKey, 'mailbox-forward-client-1')
    assert.equal(calls.at(-1)?.path, '/messages/m1/forward')

    const summarized = await api.summarizeMessage('primary', 'm1')
    assert.equal(summarized.messageId, 'm1')
    assert.equal(summarized.summary.tldr, SAMPLE_SUMMARY.tldr)
    assert.deepEqual(calls.at(-1), {
      path: '/messages/m1/summarize',
      opts: { method: 'POST', body: { accountId: 'primary' } },
    })

    const drafted = await api.draftReply('primary', 'm1', {
      intent: 'agree',
      tone: 'friendly',
      length: 'short',
    })
    assert.equal(drafted.messageId, 'm1')
    assert.equal(drafted.draft.text, 'Draft reply text')
    assert.deepEqual(calls.at(-1), {
      path: '/messages/m1/reply-draft',
      opts: {
        method: 'POST',
        body: {
          accountId: 'primary',
          intent: 'agree',
          tone: 'friendly',
          length: 'short',
        },
      },
    })

    const improved = await api.improveDraft({ text: 'rough draft', action: 'shorten' })
    assert.equal(improved.text, 'Improved draft text')
    assert.equal(improved.action, 'shorten')
    assert.deepEqual(calls.at(-1), {
      path: '/ai/improve-draft',
      opts: {
        method: 'POST',
        body: { text: 'rough draft', action: 'shorten' },
      },
    })

    const retoned = await api.improveDraft({
      text: 'draft',
      action: 'change_tone',
      tone: 'friendly',
    })
    assert.equal(retoned.tone, 'friendly')
    assert.deepEqual(calls.at(-1), {
      path: '/ai/improve-draft',
      opts: {
        method: 'POST',
        body: { text: 'draft', action: 'change_tone', tone: 'friendly' },
      },
    })
  })

  it('normalizes reauth, connection, and JSON-string errors', () => {
    const reauth = toMailboxError({ status: 401, message: 'Unauthorized' })
    assert.equal(reauth.code, 'reauth_required')
    const disconnected = toMailboxError({ status: 503, message: 'not connected' })
    assert.equal(disconnected.code, 'mcp_unavailable')
    const parsed = toMailboxError({
      message: JSON.stringify({ error: { code: 'zoho_error', message: 'Bad request' } }),
    })
    assert.equal(parsed.code, 'zoho_error')
    assert.equal(parsed.message, 'Bad request')
  })
})


describe('Optional follow-ups — search, threads, attachments, rich text', () => {
  it('renders advanced search filters and active search results', () => {
    const advanced = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          advancedSearchOpen: true,
          searchFilters: {
            text: 'roadmap',
            from: 'avery',
            dateFrom: '2026-12-01',
            dateTo: '2026-12-16',
            folderId: '__current__',
            status: 'unread',
            hasAttachment: true,
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(advanced, /aria-label="Search subject or body"/)
    assert.match(advanced, /aria-label="Advanced search filters"/)
    assert.match(advanced, /aria-expanded="true"/)
    assert.match(advanced, /Subject or body/)
    assert.match(advanced, /Date from/)
    assert.match(advanced, /Date to/)
    assert.match(advanced, /Current folder \(Inbox\)/)
    assert.match(advanced, /Has attachment/)
    assert.match(advanced, /Clear filters/)
    assert.match(advanced, /aria-label="Search read status"/)

    const active = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          searchActive: true,
          searchFilters: {
            text: 'roadmap',
            from: '',
            dateFrom: '',
            dateTo: '',
            folderId: '',
            status: '',
            hasAttachment: false,
          },
          messages: [
            {
              ...SAMPLE_MESSAGES[0]!,
              folderName: 'Inbox',
              receivedAt: 0,
              receivedLabel: '8:12 AM',
            },
          ],
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(active, /Search results/)
    assert.match(active, /1 found/)
    assert.match(active, /all folders/)
    assert.match(active, /Clear search/)
    assert.match(active, /8:12 AM/)
    assert.match(active, /class="mb-tag"/)
    assert.match(active, /Inbox/)
    assert.doesNotMatch(active, /aria-label="Filter messages"/)

    const empty = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          searchActive: true,
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(empty, /No matching messages/)
    assert.match(empty, /widen the search filters/)

    const error = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          searchActive: true,
          searchError: { code: 'empty_search', message: 'Add a search term or filter to search.' },
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(error, /Add a search term/)
    assert.match(error, /Add a search term or filter to search\./)
  })

  it('renders the collapsible conversation panel and thread read actions', () => {
    const collapsed = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), conversationOpen: false, conversation: null }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(collapsed, /aria-label="Conversation"/)
    assert.match(collapsed, /aria-expanded="false"/)
    assert.doesNotMatch(collapsed, /Confirmed — Friday works/)

    const open = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          conversationOpen: true,
          conversation: SAMPLE_CONVERSATION,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(open, /aria-expanded="true"/)
    assert.match(open, /Mark thread read/)
    assert.match(open, /Mark thread unread/)
    assert.match(open, /2 messages · 1 unread/)
    assert.match(open, /Re: Q4 roadmap review notes/)
    assert.match(open, /Confirmed — Friday works/)
    assert.match(open, /class="mb-thread-item is-current is-unread"/)

    const error = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          conversationOpen: true,
          conversation: null,
          conversationError: { code: 'mcp_error', message: 'Thread failed to load.' },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(error, /Thread failed to load\./)
    assert.match(error, />Retry</)
  })

  it('renders attachment metadata and save controls in the reader', () => {
    const html = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          attachments: SAMPLE_ATTACHMENTS,
          attachmentNotice: 'Saved roadmap-notes.pdf to /tmp/roadmap-notes.pdf',
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(html, /aria-label="Attachments"/)
    assert.match(html, /roadmap-notes\.pdf/)
    assert.match(html, /18\.0 KB/)
    assert.match(html, />Save</)
    assert.match(html, /Saved roadmap-notes\.pdf to \/tmp\/roadmap-notes\.pdf/)

    const failed = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          attachments: SAMPLE_ATTACHMENTS,
          attachmentsError: { code: 'attachment_too_large', message: 'This attachment exceeds the MCP download limit (about 48 KB).' },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(failed, /exceeds the MCP download limit/)
    assert.match(failed, /role="alert"/)
  })

  it('renders compose attachment controls and rich-text formatting toolbar', () => {
    const compose = renderToStaticMarkup(
      <ComposeSheet
        account={SAMPLE_ACCOUNTS[0]}
        contacts={SAMPLE_CONTACTS}
        mode="new"
        onClose={() => {}}
        onSaveDraft={async () => ({})}
        onSend={async () => ({ idempotencyKey: 'key', replayed: false })}
        onReply={async () => ({ idempotencyKey: 'key', replayed: false })}
        onForward={async () => ({ idempotencyKey: 'key', replayed: false })}
        onUploadAttachment={async () => null}
        onDraftReply={async () => ({
          messageId: 'm1',
          draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
        })}
        onImproveDraft={async (options) => ({
          text: options.text,
          action: options.action,
          tone: options.tone ?? '',
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSmartCompose={async (options) => ({
          subject: 'AI subject',
          body: options.prompt,
          tone: options.tone,
          length: options.length,
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSuggestSubjects={async () => ({
          subjects: ['Suggested subject'],
          provider: 'test-provider',
          model: 'test-model',
        })}
      />
    )
    assert.match(compose, />Attach file</)
    assert.match(compose, /Up to 10 MB per file\. Executable and script files are blocked\./)
    assert.match(compose, />HTML</)

    const rich = renderToStaticMarkup(
      <RichTextEditor value="<p>Hello <strong>team</strong></p>" onChange={() => {}} />
    )
    assert.match(rich, /contentEditable="true"/i)
    assert.match(rich, /role="textbox"/)
    assert.match(rich, /aria-label="Text formatting"/)
    for (const label of [
      'Bold',
      'Italic',
      'Underline',
      'Bulleted list',
      'Numbered list',
      'Quote',
      'Link',
      'Clear formatting',
    ]) {
      assert.match(rich, new RegExp(`aria-label="${label}"`))
    }
    assert.match(rich, /Hello <strong>team<\/strong>/)

    assert.equal(textToHtml('Hi & <there>\n\nSecond line'), '<p>Hi &amp; &lt;there&gt;</p><p>Second line</p>')
    assert.equal(htmlToText('<p>Hello <strong>team</strong></p><p>Second</p>').trim(), 'Hello team\nSecond')
  })

  it('maps search, conversation, and attachment REST calls in the API client', async () => {
    const calls: Array<{ path: string; opts?: unknown }> = []
    const ctx = createMockContext(async (path, opts) => {
      calls.push({ path, opts })
      if (path.startsWith('/search')) {
        return { ok: true, messages: SAMPLE_MESSAGES, nextPageToken: 'search-tok-2' }
      }
      if (path === '/ai/compose') {
        return {
          ok: true,
          subject: 'Smart subject',
          body: 'Smart body',
          tone: (opts as { body?: { tone?: string } })?.body?.tone,
          length: (opts as { body?: { length?: string } })?.body?.length,
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path === '/ai/search-filters') {
        return {
          ok: true,
          filters: {
            text: 'invoice',
            from: '',
            dateFrom: '',
            dateTo: '',
            folderId: '',
            status: '',
            hasAttachment: false,
          },
          explanation: 'Invoices.',
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path === '/ai/digest') {
        return {
          ok: true,
          tldr: 'Digest',
          highlights: ['Highlight'],
          actionItems: [],
          dates: [],
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path === '/ai/subject-lines') {
        return { ok: true, subjects: ['One', 'Two'], provider: 'test-provider', model: 'test-model' }
      }
      if (path === '/messages/m1/translate') {
        return {
          ok: true,
          messageId: 'm1',
          text: 'Traduit',
          targetLanguage: 'French',
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path === '/messages/m1/quick-replies') {
        return {
          ok: true,
          messageId: 'm1',
          replies: ['Yes', 'No'],
          provider: 'test-provider',
          model: 'test-model',
        }
      }
      if (path.startsWith('/labels')) {
        if ((opts as { method?: string })?.method === 'POST') {
          return { ok: true, label: { id: 'l3', name: 'New label' } }
        }
        return { ok: true, labels: SAMPLE_LABELS }
      }
      if (path === '/messages/labels' || path === '/messages/flag' || path === '/messages/move') {
        return { ok: true }
      }
      if (path.startsWith('/drafts/draft-1')) {
        return { ok: true, draft: SAMPLE_DRAFT }
      }
      if (path === '/conversations/th-1/summarize') {
        return { ok: true, threadId: 'th-1', summary: SAMPLE_THREAD_SUMMARY }
      }
      if (path.startsWith('/conversations/th-1')) {
        return { ok: true, ...SAMPLE_CONVERSATION }
      }
      if (path === '/threads/read-state') return { ok: true }
      if (path.startsWith('/messages/m1/attachments/att-1/save')) {
        return { ok: true, path: '/tmp/out/report.txt', fileName: 'report.txt', size: 5 }
      }
      if (path.startsWith('/messages/m1/attachments')) {
        return { ok: true, attachments: SAMPLE_ATTACHMENTS }
      }
      if (path === '/attachments/upload') {
        return {
          ok: true,
          attachment: { fileName: 'note.txt', size: 5, reference: { fileId: '/tmp/note.txt' } },
        }
      }
      return { ok: true }
    })
    const api = createMailboxApi(ctx)

    const search = await api.searchMessages({
      accountId: 'primary',
      filters: {
        text: 'roadmap',
        from: 'avery',
        dateFrom: '2026-12-01',
        dateTo: '2026-12-16',
        folderId: 'f-inbox',
        status: 'unread',
        hasAttachment: true,
      },
      limit: 10,
      pageToken: 'cursor-1',
      userQuery: 'roadmap emails',
    })
    assert.equal(search.messages.length, 5)
    assert.equal(search.nextPageToken, 'search-tok-2')
    const searchPath = calls.at(-1)!.path
    assert.match(searchPath, /^\/search\?/)
    assert.match(searchPath, /text=roadmap/)
    assert.match(searchPath, /from=avery/)
    assert.match(searchPath, /dateFrom=2026-12-01/)
    assert.match(searchPath, /dateTo=2026-12-16/)
    assert.match(searchPath, /folderId=f-inbox/)
    assert.match(searchPath, /status=unread/)
    assert.match(searchPath, /hasAttachment=true/)
    assert.match(searchPath, /limit=10/)
    assert.match(searchPath, /pageToken=cursor-1/)
    assert.match(searchPath, /userQuery=roadmap%20emails/)

    const conversation = await api.getConversation('primary', 'th-1')
    assert.equal(conversation.threadId, 'th-1')
    assert.equal(conversation.info.count, 2)
    assert.equal(conversation.messages.length, 2)

    const threadSummary = await api.summarizeThread('primary', 'th-1')
    assert.equal(threadSummary.threadId, 'th-1')
    assert.equal(threadSummary.summary.tldr, SAMPLE_THREAD_SUMMARY.tldr)
    assert.deepEqual(calls.at(-1), {
      path: '/conversations/th-1/summarize',
      opts: { method: 'POST', body: { accountId: 'primary' } },
    })

    const labels = await api.getLabels('primary')
    assert.equal(labels.length, 2)
    assert.match(calls.at(-1)!.path, /^\/labels\?accountId=primary/)

    const createdLabel = await api.createLabel('primary', 'New label')
    assert.equal(createdLabel.name, 'New label')
    assert.deepEqual(calls.at(-1), {
      path: '/labels',
      opts: { method: 'POST', body: { accountId: 'primary', name: 'New label' } },
    })

    await api.applyLabels('primary', ['m1'], ['l1'], 'apply')
    assert.deepEqual(calls.at(-1), {
      path: '/messages/labels',
      opts: {
        method: 'POST',
        body: { accountId: 'primary', messageIds: ['m1'], labelIds: ['l1'], action: 'apply' },
      },
    })
    await api.applyFlag('primary', ['m1'], '2')
    assert.deepEqual(calls.at(-1)?.opts, {
      method: 'POST',
      body: { accountId: 'primary', messageIds: ['m1'], flagId: '2' },
    })
    await api.moveMessages('primary', ['m1'], 'f-archive')
    assert.deepEqual(calls.at(-1)?.opts, {
      method: 'POST',
      body: { accountId: 'primary', messageIds: ['m1'], folderId: 'f-archive' },
    })

    const draft = await api.getDraft('primary', 'draft-1')
    assert.equal(draft.draftId, 'draft-1')
    assert.deepEqual(draft.to, ['friend@example.com'])

    await api.setThreadReadState('primary', ['th-1'], true)
    assert.deepEqual(calls.at(-1), {
      path: '/threads/read-state',
      opts: { method: 'POST', body: { accountId: 'primary', threadIds: ['th-1'], read: true } },
    })

    const attachments = await api.listAttachments('primary', 'm1')
    assert.equal(attachments[0]!.name, 'roadmap-notes.pdf')

    const saved = await api.saveAttachment('primary', 'm1', 'att-1', '/tmp/out/report.txt')
    assert.equal(saved.fileName, 'report.txt')
    assert.deepEqual(calls.at(-1)!.opts, {
      method: 'POST',
      body: { accountId: 'primary', path: '/tmp/out/report.txt' },
    })

    const uploaded = await api.uploadAttachment('primary', '/tmp/in/note.txt')
    assert.equal(uploaded.fileName, 'note.txt')
    assert.deepEqual(calls.at(-1)!.opts, {
      method: 'POST',
      body: { accountId: 'primary', path: '/tmp/in/note.txt' },
    })

    const smart = await api.smartCompose({ prompt: 'Ask Avery', tone: 'friendly', length: 'short' })
    assert.equal(smart.subject, 'Smart subject')
    assert.equal(smart.body, 'Smart body')
    assert.deepEqual(calls.at(-1), {
      path: '/ai/compose',
      opts: {
        method: 'POST',
        body: { prompt: 'Ask Avery', tone: 'friendly', length: 'short' },
      },
    })

    const suggestion = await api.suggestSearchFilters('primary', 'unread invoices')
    assert.equal(suggestion.filters.text, 'invoice')
    assert.deepEqual(calls.at(-1), {
      path: '/ai/search-filters',
      opts: { method: 'POST', body: { accountId: 'primary', prompt: 'unread invoices' } },
    })

    const digest = await api.summarizeInbox('primary', 'f-inbox')
    assert.equal(digest.tldr, 'Digest')
    assert.deepEqual(calls.at(-1), {
      path: '/ai/digest',
      opts: { method: 'POST', body: { accountId: 'primary', folderId: 'f-inbox' } },
    })

    const translated = await api.translateMessage('primary', 'm1', 'French')
    assert.equal(translated.text, 'Traduit')
    assert.deepEqual(calls.at(-1), {
      path: '/messages/m1/translate',
      opts: { method: 'POST', body: { accountId: 'primary', targetLanguage: 'French' } },
    })

    const replies = await api.quickReplies('primary', 'm1')
    assert.deepEqual(replies.replies, ['Yes', 'No'])
    assert.deepEqual(calls.at(-1), {
      path: '/messages/m1/quick-replies',
      opts: { method: 'POST', body: { accountId: 'primary' } },
    })

    const subjects = await api.suggestSubjectLines('Draft body')
    assert.deepEqual(subjects.subjects, ['One', 'Two'])
    assert.deepEqual(calls.at(-1), {
      path: '/ai/subject-lines',
      opts: { method: 'POST', body: { text: 'Draft body' } },
    })
  })
})


describe('AI summary', () => {
  it('renders the summarize action and structured summary card', () => {
    const idle = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(idle, /aria-label="Summarize with AI"/)
    assert.doesNotMatch(idle, /aria-label="AI summary"/)

    const summarized = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), summary: SAMPLE_SUMMARY }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(summarized, /aria-label="AI summary"/)
    assert.match(summarized, /AI summary/)
    assert.match(summarized, /Avery shared the Q4 roadmap decisions/)
    assert.match(summarized, /Key points/)
    assert.match(summarized, /The marketplace ships before the end of the quarter\./)
    assert.match(summarized, /Action items/)
    assert.match(summarized, /Confirm the design handoff date by Friday\./)
    assert.match(summarized, /Dates/)
    assert.match(summarized, /<span class="mb-tag">test-model<\/span>/)
    assert.match(summarized, /Generated by Hermes AI\. Review before acting on it\./)
    assert.match(summarized, /aria-label="Dismiss AI summary"/)
  })

  it('renders summary loading and error states', () => {
    const loading = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), summaryLoading: true }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loading, /aria-label="Summarizing email"/)
    assert.match(loading, /aria-busy="true"/)

    const error = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          summaryError: {
            code: 'llm_not_configured',
            message: 'Hermes AI is not configured. Set up a model in Hermes first.',
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(error, /Hermes AI is not configured\. Set up a model in Hermes first\./)
    assert.match(error, />Retry</)
  })
})


describe('AI reply draft', () => {
  it('renders the AI reply panel in reply mode only', () => {
    const common = {
      account: SAMPLE_ACCOUNTS[0],
      contacts: SAMPLE_CONTACTS,
      sourceMessage: SAMPLE_DETAIL,
      onClose: () => {},
      onSaveDraft: async () => ({}),
      onSend: async () => ({ idempotencyKey: 'key', replayed: false }),
      onReply: async () => ({ idempotencyKey: 'key', replayed: false }),
      onForward: async () => ({ idempotencyKey: 'key', replayed: false }),
      onUploadAttachment: async () => null,
      onDraftReply: async () => ({
        messageId: 'm1',
        draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
      }),
      onImproveDraft: async (options: ImproveDraftOptions) => ({
        text: options.text,
        action: options.action,
        tone: options.tone ?? '',
        provider: 'test-provider',
        model: 'test-model',
      }),
      onSmartCompose: async (options: SmartComposeOptions) => ({
        subject: 'AI subject',
        body: options.prompt,
        tone: options.tone,
        length: options.length,
        provider: 'test-provider',
        model: 'test-model',
      }),
      onSuggestSubjects: async () => ({
        subjects: ['Suggested subject'],
        provider: 'test-provider',
        model: 'test-model',
      }),
    }
    const reply = renderToStaticMarkup(<ComposeSheet {...common} mode="reply" />)
    assert.match(reply, /aria-label="AI reply draft"/)
    assert.match(reply, /AI reply draft/)
    assert.match(reply, /aria-label="Reply intent"/)
    assert.match(reply, /aria-label="Reply tone"/)
    assert.match(reply, /aria-label="Reply length"/)
    assert.match(reply, /Agree \/ accept/)
    assert.match(reply, /Decline politely/)
    assert.match(reply, /Ask for information/)
    assert.match(reply, /Custom instruction/)
    assert.match(reply, /Professional/)
    assert.match(reply, /Friendly/)
    assert.match(reply, /Direct/)
    assert.match(reply, /Short/)
    assert.match(reply, /Standard/)
    assert.match(reply, /Detailed/)
    assert.match(reply, />Generate draft</)
    assert.match(reply, /Drafts a reply you can edit before sending\./)

    const fresh = renderToStaticMarkup(
      <ComposeSheet {...common} mode="new" sourceMessage={null} />
    )
    assert.doesNotMatch(fresh, /aria-label="AI reply draft"/)

    const forward = renderToStaticMarkup(<ComposeSheet {...common} mode="forward" />)
    assert.doesNotMatch(forward, /aria-label="AI reply draft"/)
  })
})


describe('AI improve draft', () => {
  it('renders the improve controls in compose', () => {
    const compose = renderToStaticMarkup(
      <ComposeSheet
        account={SAMPLE_ACCOUNTS[0]}
        contacts={SAMPLE_CONTACTS}
        mode="new"
        onClose={() => {}}
        onSaveDraft={async () => ({})}
        onSend={async () => ({ idempotencyKey: 'key', replayed: false })}
        onReply={async () => ({ idempotencyKey: 'key', replayed: false })}
        onForward={async () => ({ idempotencyKey: 'key', replayed: false })}
        onUploadAttachment={async () => null}
        onDraftReply={async () => ({
          messageId: 'm1',
          draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
        })}
        onImproveDraft={async (options) => ({
          text: options.text,
          action: options.action,
          tone: options.tone ?? '',
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSmartCompose={async (options) => ({
          subject: 'AI subject',
          body: options.prompt,
          tone: options.tone,
          length: options.length,
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSuggestSubjects={async () => ({
          subjects: ['Suggested subject'],
          provider: 'test-provider',
          model: 'test-model',
        })}
      />
    )
    assert.match(compose, /aria-label="AI improve draft"/)
    assert.match(compose, /AI improve draft/)
    assert.match(compose, />Rewrite</)
    assert.match(compose, />Shorten</)
    assert.match(compose, />Expand</)
    assert.match(compose, />Change tone</)
    assert.match(compose, /aria-label="Tone for change tone"/)
    assert.match(compose, /Professional/)
    assert.match(compose, /Friendly/)
    assert.match(compose, /Direct/)
    assert.match(compose, /Rewrites the current message body\. You can edit it afterwards\./)
  })
})


describe('AI thread summary', () => {
  it('renders the summarize thread action and summary card in the conversation panel', () => {
    const collapsed = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), conversationOpen: false, conversation: null }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.doesNotMatch(collapsed, />Summarize thread</)

    const summarized = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          conversationOpen: true,
          conversation: SAMPLE_CONVERSATION,
          threadSummary: SAMPLE_THREAD_SUMMARY,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(summarized, />Summarize thread</)
    assert.match(summarized, /aria-label="AI thread summary"/)
    assert.match(summarized, /AI thread summary/)
    assert.match(summarized, /Avery shared the Q4 roadmap decisions/)
    assert.match(summarized, /Key points/)
    assert.match(summarized, /Action items/)
    assert.match(summarized, /Send the design handoff package by Friday\./)
    assert.match(summarized, /Pending/)
    assert.match(summarized, /Awaiting Avery’s confirmation of the handoff package\./)
    assert.match(summarized, /Dates/)
    assert.match(summarized, /<span class="mb-tag">test-model<\/span>/)
    assert.match(summarized, /aria-label="Dismiss AI thread summary"/)
  })

  it('renders thread summary loading and error states', () => {
    const loading = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          conversationOpen: true,
          conversation: SAMPLE_CONVERSATION,
          threadSummaryLoading: true,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loading, /aria-label="Summarizing thread"/)
    assert.match(loading, /aria-busy="true"/)

    const error = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          conversationOpen: true,
          conversation: SAMPLE_CONVERSATION,
          threadSummaryError: {
            code: 'llm_not_configured',
            message: 'Hermes AI is not configured. Set up a model in Hermes first.',
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(error, /Hermes AI is not configured\. Set up a model in Hermes first\./)
    assert.match(error, />Retry</)
  })
})


describe('Phase 7 — inbox fundamentals', () => {
  it('does not render multi-select checkboxes or a bulk bar', () => {
    const idle = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.doesNotMatch(idle, /aria-label="Bulk actions"/)
    assert.doesNotMatch(idle, /aria-label="Select all loaded messages"/)
    assert.doesNotMatch(idle, /aria-label="Select message /)
    assert.doesNotMatch(idle, /mb-select-all/)
    assert.doesNotMatch(idle, /mb-message-check/)
    assert.match(idle, /aria-label="Organize message"/)
  })

  it('renders the organize panel with folder, flag, and label controls', () => {
    const organize = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), organizeOpen: true }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(organize, /aria-label="Organize messages"/)
    assert.match(organize, /aria-label="Organize message"/)
    assert.match(organize, /aria-expanded="true"/)
    assert.match(organize, /aria-label="Move to folder"/)
    assert.match(organize, /aria-label="Flag"/)
    assert.match(organize, /aria-label="New label name"/)
    assert.match(organize, /Work/)
    assert.match(organize, /Follow-up/)
    assert.match(organize, />Apply labels</)
    assert.match(organize, />Apply flag</)
    assert.match(organize, />Move</)

    const noLabels = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), organizeOpen: true, labels: [] }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(noLabels, /No labels yet\. Create one below\./)
  })

  it('renders draft resume in the Drafts folder and draft compose mode', () => {
    const draftsFolder = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), selectedFolderId: 'f-drafts' }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(draftsFolder, />Edit draft</)

    const draftCompose = renderToStaticMarkup(
      <ComposeSheet
        account={SAMPLE_ACCOUNTS[0]}
        contacts={SAMPLE_CONTACTS}
        mode="draft"
        draft={SAMPLE_DRAFT}
        onClose={() => {}}
        onSaveDraft={async () => ({})}
        onSend={async () => ({ idempotencyKey: 'key', replayed: false })}
        onReply={async () => ({ idempotencyKey: 'key', replayed: false })}
        onForward={async () => ({ idempotencyKey: 'key', replayed: false })}
        onUploadAttachment={async () => null}
        onDraftReply={async () => ({
          messageId: 'm1',
          draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
        })}
        onImproveDraft={async (options) => ({
          text: options.text,
          action: options.action,
          tone: options.tone ?? '',
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSmartCompose={async (options) => ({
          subject: 'AI subject',
          body: options.prompt,
          tone: options.tone,
          length: options.length,
          provider: 'test-provider',
          model: 'test-model',
        })}
        onSuggestSubjects={async () => ({
          subjects: ['Suggested subject'],
          provider: 'test-provider',
          model: 'test-model',
        })}
      />
    )
    assert.match(draftCompose, /Edit draft/)
    assert.match(draftCompose, /Draft subject/)
    assert.match(draftCompose, /friend@example\.com/)
    assert.match(draftCompose, /Draft body/)
    assert.match(draftCompose, /note\.txt/)
    assert.match(draftCompose, /From draft/)
    assert.match(draftCompose, />Save draft</)
  })

  it('renders the keyboard shortcuts control without a mark-read preference toggle', () => {
    const html = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(html, /aria-label="Keyboard shortcuts"/)
    assert.doesNotMatch(html, /Mark read on open/)
  })
})


describe('Additional AI features', () => {
  const composeProps = {
    account: SAMPLE_ACCOUNTS[0],
    contacts: SAMPLE_CONTACTS,
    onClose: () => {},
    onSaveDraft: async () => ({}),
    onSend: async () => ({ idempotencyKey: 'key', replayed: false }),
    onReply: async () => ({ idempotencyKey: 'key', replayed: false }),
    onForward: async () => ({ idempotencyKey: 'key', replayed: false }),
    onUploadAttachment: async () => null,
    onDraftReply: async () => ({
      messageId: 'm1',
      draft: { text: 'Draft reply', intent: 'agree' as const, tone: 'professional' as const, length: 'standard' as const },
    }),
    onImproveDraft: async (options: ImproveDraftOptions) => ({
      text: options.text,
      action: options.action,
      tone: options.tone ?? '',
      provider: 'test-provider',
      model: 'test-model',
    }),
    onSmartCompose: async (options: SmartComposeOptions) => ({
      subject: 'Smart subject',
      body: options.prompt,
      tone: options.tone,
      length: options.length,
      provider: 'test-provider',
      model: 'test-model',
    }),
    onSuggestSubjects: async () => ({
      subjects: SAMPLE_SUBJECT_LINES,
      provider: 'test-provider',
      model: 'test-model',
    }),
  }

  it('renders smart compose and subject suggestion controls in new compose', () => {
    const compose = renderToStaticMarkup(<ComposeSheet {...composeProps} mode="new" />)
    assert.match(compose, /aria-label="AI smart compose"/)
    assert.match(compose, /AI smart compose/)
    assert.match(compose, /aria-label="Describe the email"/)
    assert.match(compose, /aria-label="Smart compose tone"/)
    assert.match(compose, /aria-label="Smart compose length"/)
    assert.match(compose, />Generate</)
    assert.match(compose, /Writes a subject and message you can edit before sending\./)
    assert.match(compose, />Suggest</)

    const reply = renderToStaticMarkup(
      <ComposeSheet {...composeProps} mode="reply" sourceMessage={SAMPLE_DETAIL} />
    )
    assert.doesNotMatch(reply, /aria-label="AI smart compose"/)
  })

  it('renders natural-language search controls and explanation', () => {
    const advanced = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), advancedSearchOpen: true }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(advanced, /aria-label="Describe your search"/)
    assert.match(advanced, />AI search</)

    const explained = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          searchActive: true,
          searchExplanation: 'Unread invoices from Jordan in December.',
          messages: [],
          selectedMessage: null,
          selectedMessageId: null,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(explained, /AI: Unread invoices from Jordan in December\./)
  })

  it('renders the inbox digest card and states', () => {
    const digest = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), digest: SAMPLE_DIGEST }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(digest, />Digest</)
    assert.match(digest, /aria-label="AI inbox digest"/)
    assert.match(digest, /AI inbox digest/)
    assert.match(digest, /One unread email asks you to confirm the design handoff date by Friday\./)
    assert.match(digest, /Highlights/)
    assert.match(digest, /Action items/)
    assert.match(digest, /Dates/)
    assert.match(digest, /aria-label="Dismiss AI inbox digest"/)

    const loading = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), digestLoading: true }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loading, /aria-label="Summarizing unread mail"/)
    assert.match(loading, /aria-busy="true"/)

    const error = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          digestError: { code: 'no_unread', message: 'There are no unread messages to summarize.' },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(error, /There are no unread messages to summarize\./)
    assert.match(error, />Retry</)
  })

  it('renders translate and quick replies panels in the reader', () => {
    const translated = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          translateOpen: true,
          translateLanguage: 'French',
          translation: SAMPLE_TRANSLATION,
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(translated, /aria-label="AI tools"/)
    assert.match(translated, /aria-label="AI translate"/)
    assert.match(translated, /Translate email/)
    assert.match(translated, /aria-label="Target language"/)
    assert.match(translated, /aria-expanded="true"/)
    assert.match(translated, /Merci de confirmer la date de remise du design/)

    const replies = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), quickReplies: SAMPLE_QUICK_REPLIES }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(replies, /aria-label="AI quick replies"/)
    assert.match(replies, /Quick replies/)
    assert.match(replies, /Friday works — I’ll confirm the handoff\./)
    assert.match(replies, /aria-label="Dismiss quick replies"/)

    const loading = renderToStaticMarkup(
      <MailboxView
        state={{ ...createSampleState(), quickRepliesLoading: true }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(loading, /aria-label="Suggesting quick replies"/)
  })

  it('prefills reply compose from a quick reply', () => {
    resetUiState()
    openCompose('reply', SAMPLE_DETAIL, undefined, 'Prefill reply text')
    const html = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(html, /role="dialog"/)
    assert.match(html, /Prefill reply text/)
    closeCompose()
    resetUiState()
  })
})


describe('Phase 9 — reliability and hardening', () => {
  it('filters recent contacts by name or email and excludes existing recipients', () => {
    const contacts = [
      { name: 'Avery Stone', email: 'avery@example.com' },
      { name: 'Ava Chen', email: 'ava@other.org' },
      { name: 'Bob Stone', email: 'bob@example.com' },
      { name: 'Team One', email: 'team1@example.com' },
      { name: 'Team Two', email: 'team2@example.com' },
      { name: 'Team Three', email: 'team3@example.com' },
      { name: 'Team Four', email: 'team4@example.com' },
      { name: 'Team Five', email: 'team5@example.com' },
      { name: 'Team Six', email: 'team6@example.com' },
      { name: 'Team Seven', email: 'team7@example.com' },
    ]
    assert.deepEqual(filterContactSuggestions(contacts, '', []), [])
    assert.deepEqual(filterContactSuggestions(contacts, 'av', []), [
      { name: 'Avery Stone', email: 'avery@example.com' },
      { name: 'Ava Chen', email: 'ava@other.org' },
    ])
    assert.deepEqual(
      filterContactSuggestions(contacts, 'example.com', ['avery@example.com']).map(
        (contact) => contact.email
      ),
      ['bob@example.com', 'team1@example.com', 'team2@example.com', 'team3@example.com', 'team4@example.com', 'team5@example.com']
    )
    assert.equal(filterContactSuggestions(contacts, 'team', []).length, 6)
  })

  it('builds regional Zoho webmail links and falls back to the global origin', () => {
    assert.equal(
      buildZohoMessageUrl(SAMPLE_ACCOUNTS[0], { id: 'm 1', folderId: 'f/inbox' }),
      'https://mail.zoho.in/zm/#mail/folder/f%2Finbox/p/m%201'
    )
    assert.equal(
      buildZohoMessageUrl(undefined, { id: 'm-1', folderId: 'f-inbox' }),
      'https://mail.zoho.com/zm/#mail/folder/f-inbox/p/m-1'
    )
    assert.equal(buildZohoMessageUrl(SAMPLE_ACCOUNTS[0], null), null)
  })

  it('loads contacts from REST and renders Open in Zoho fallbacks', async () => {
    let requested = ''
    const ctx = createMockContext(async (path) => {
      requested = path
      return { ok: true, contacts: SAMPLE_CONTACTS }
    })
    const api = createMailboxApi(ctx)
    const contacts = await api.getContacts('primary')
    assert.equal(requested, '/contacts?accountId=primary')
    assert.deepEqual(contacts, SAMPLE_CONTACTS)

    const normal = renderToStaticMarkup(
      <MailboxView state={createSampleState()} actions={SAMPLE_ACTIONS} />
    )
    assert.match(normal, />Open in Zoho</)

    const truncated = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          selectedMessage: { ...SAMPLE_DETAIL, bodyTruncated: true, hasAttachment: false },
          attachments: [],
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(truncated, /Message content was truncated/)
    assert.match(truncated, />Open in Zoho</)

    const attachmentError = renderToStaticMarkup(
      <MailboxView
        state={{
          ...createSampleState(),
          attachments: [],
          attachmentsError: {
            code: 'attachment_too_large',
            message: 'This attachment exceeds the MCP download limit (about 48 KB).',
          },
        }}
        actions={SAMPLE_ACTIONS}
      />
    )
    assert.match(attachmentError, /exceeds the MCP download limit/)
    assert.match(attachmentError, />Open in Zoho</)
    assert.match(attachmentError, />Dismiss</)
  })
})
