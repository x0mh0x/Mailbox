/**
 * Husain (حسين) — Obsidian & Alabaster Monochrome Bento Design System
 * tokens for the Mailbox plugin.
 *
 * Strictly plugin-scoped under `.mb-root`; no `:root` or `body` mutations.
 */

export interface HusainThemeTokenSet {
  bgCanvas: string
  bgSurface: string
  bgSurfaceElevated: string
  bgSurfaceBrand: string
  bgTile: string
  bgTileHover: string
  bgActive: string
  bgGlass: string
  borderSubtle: string
  borderDefault: string
  borderStrong: string
  textPrimary: string
  textSecondary: string
  textTertiary: string
  accentSolid: string
  accentSolidHover: string
  accentOnSolid: string
  brandInk: string
  successFg: string
  successBg: string
  successBorder: string
  warningFg: string
  warningBg: string
  warningBorder: string
  dangerFg: string
  dangerBg: string
  dangerBorder: string
  infoFg: string
  infoBg: string
  infoBorder: string
  shadowCard: string
  shadowTile: string
  shadowDrawer: string
  focusRing: string
  sheenColor: string
  overlay: string
}

export const OBSIDIAN_DARK_TOKENS: HusainThemeTokenSet = {
  bgCanvas: '#080808',
  bgSurface: '#131314',
  bgSurfaceElevated: '#1C1C1C',
  bgSurfaceBrand: '#1C1C1C',
  bgTile: '#1E1E20',
  bgTileHover: '#28282B',
  bgActive: '#2E2E30',
  bgGlass: 'rgba(19, 19, 20, 0.82)',
  borderSubtle: 'rgba(237, 234, 225, 0.08)',
  borderDefault: 'rgba(237, 234, 225, 0.14)',
  borderStrong: 'rgba(237, 234, 225, 0.26)',
  textPrimary: '#F5F4EF',
  textSecondary: '#AEACA4',
  textTertiary: '#918F88',
  accentSolid: '#EDEAE1',
  accentSolidHover: '#FFFFFF',
  accentOnSolid: '#121212',
  brandInk: '#F5F4EF',
  successFg: '#6BBF8E',
  successBg: 'rgba(107, 191, 142, 0.12)',
  successBorder: 'rgba(107, 191, 142, 0.24)',
  warningFg: '#E0B46A',
  warningBg: 'rgba(224, 180, 106, 0.12)',
  warningBorder: 'rgba(224, 180, 106, 0.26)',
  dangerFg: '#E58079',
  dangerBg: 'rgba(229, 128, 121, 0.12)',
  dangerBorder: 'rgba(229, 128, 121, 0.24)',
  infoFg: '#8FA8C8',
  infoBg: 'rgba(143, 168, 200, 0.12)',
  infoBorder: 'rgba(143, 168, 200, 0.24)',
  shadowCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 10px 28px rgba(0, 0, 0, 0.36)',
  shadowTile: 'inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 2px 6px rgba(0, 0, 0, 0.35)',
  shadowDrawer: 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 24px 64px rgba(0, 0, 0, 0.65)',
  focusRing: '0 0 0 2px #080808, 0 0 0 4px #EDEAE1',
  sheenColor: 'rgba(245, 244, 239, 0.055)',
  overlay: 'rgba(8, 8, 8, 0.62)',
}

export const ALABASTER_LIGHT_TOKENS: HusainThemeTokenSet = {
  bgCanvas: '#ECEAE3',
  bgSurface: '#F7F6F2',
  bgSurfaceElevated: '#FFFFFF',
  bgSurfaceBrand: '#F5F4EF',
  bgTile: '#EFECE5',
  bgTileHover: '#E5E2D9',
  bgActive: '#DDDAD0',
  bgGlass: 'rgba(247, 246, 242, 0.84)',
  borderSubtle: 'rgba(28, 28, 27, 0.09)',
  borderDefault: 'rgba(28, 28, 27, 0.16)',
  borderStrong: 'rgba(28, 28, 27, 0.28)',
  textPrimary: '#141413',
  textSecondary: '#52504A',
  textTertiary: '#646159',
  accentSolid: '#1C1C1B',
  accentSolidHover: '#2E2E2C',
  accentOnSolid: '#F7F6F2',
  brandInk: '#141413',
  successFg: '#1D663E',
  successBg: 'rgba(29, 102, 62, 0.10)',
  successBorder: 'rgba(29, 102, 62, 0.22)',
  warningFg: '#855510',
  warningBg: 'rgba(133, 85, 16, 0.10)',
  warningBorder: 'rgba(133, 85, 16, 0.24)',
  dangerFg: '#A32E27',
  dangerBg: 'rgba(163, 46, 39, 0.10)',
  dangerBorder: 'rgba(163, 46, 39, 0.22)',
  infoFg: '#2A4F7A',
  infoBg: 'rgba(42, 79, 122, 0.10)',
  infoBorder: 'rgba(42, 79, 122, 0.22)',
  shadowCard: 'inset 0 1px 0 rgba(255, 255, 255, 0.90), 0 4px 16px rgba(28, 28, 27, 0.05)',
  shadowTile: 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 2px 6px rgba(28, 28, 27, 0.06)',
  shadowDrawer: 'inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 24px 64px rgba(28, 28, 27, 0.18)',
  focusRing: '0 0 0 2px #F7F6F2, 0 0 0 4px #1C1C1B',
  sheenColor: 'rgba(255, 255, 255, 0.55)',
  overlay: 'rgba(28, 28, 27, 0.30)',
}

export const HUSAIN_TYPOGRAPHY = {
  fontDisplay:
    "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontBody: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontMono: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
} as const

export const HUSAIN_RADII = {
  bentoOuter: '24px',
  bentoMobile: '20px',
  card: '16px',
  tile: '14px',
  control: '12px',
  badge: '8px',
  pill: '9999px',
} as const

export const HUSAIN_LAYOUT = {
  bentoGap: '14px',
  bentoGapMobile: '12px',
  bentoPad: '24px',
  durFast: '150ms',
  durNormal: '240ms',
  durSlow: '380ms',
  easeOut: 'cubic-bezier(0.22, 1, 0.36, 1)',
} as const

function serializeThemeVars(tokens: HusainThemeTokenSet): string {
  return [
    `--mb-bg-canvas: ${tokens.bgCanvas};`,
    `--mb-bg-surface: ${tokens.bgSurface};`,
    `--mb-bg-surface-elevated: ${tokens.bgSurfaceElevated};`,
    `--mb-bg-surface-brand: ${tokens.bgSurfaceBrand};`,
    `--mb-bg-tile: ${tokens.bgTile};`,
    `--mb-bg-tile-hover: ${tokens.bgTileHover};`,
    `--mb-bg-active: ${tokens.bgActive};`,
    `--mb-bg-glass: ${tokens.bgGlass};`,
    `--mb-border-subtle: ${tokens.borderSubtle};`,
    `--mb-border-default: ${tokens.borderDefault};`,
    `--mb-border-strong: ${tokens.borderStrong};`,
    `--mb-text-primary: ${tokens.textPrimary};`,
    `--mb-text-secondary: ${tokens.textSecondary};`,
    `--mb-text-tertiary: ${tokens.textTertiary};`,
    `--mb-accent-solid: ${tokens.accentSolid};`,
    `--mb-accent-solid-hover: ${tokens.accentSolidHover};`,
    `--mb-accent-on-solid: ${tokens.accentOnSolid};`,
    `--mb-brand-ink: ${tokens.brandInk};`,
    `--mb-status-success-fg: ${tokens.successFg};`,
    `--mb-status-success-bg: ${tokens.successBg};`,
    `--mb-status-success-border: ${tokens.successBorder};`,
    `--mb-status-warning-fg: ${tokens.warningFg};`,
    `--mb-status-warning-bg: ${tokens.warningBg};`,
    `--mb-status-warning-border: ${tokens.warningBorder};`,
    `--mb-status-danger-fg: ${tokens.dangerFg};`,
    `--mb-status-danger-bg: ${tokens.dangerBg};`,
    `--mb-status-danger-border: ${tokens.dangerBorder};`,
    `--mb-status-info-fg: ${tokens.infoFg};`,
    `--mb-status-info-bg: ${tokens.infoBg};`,
    `--mb-status-info-border: ${tokens.infoBorder};`,
    `--mb-shadow-card: ${tokens.shadowCard};`,
    `--mb-shadow-tile: ${tokens.shadowTile};`,
    `--mb-shadow-drawer: ${tokens.shadowDrawer};`,
    `--mb-focus-ring: ${tokens.focusRing};`,
    `--mb-sheen-color: ${tokens.sheenColor};`,
    `--mb-overlay: ${tokens.overlay};`,
  ].join('\n  ')
}

export const MAILBOX_STYLESHEET = `
.mb-root {
  ${serializeThemeVars(OBSIDIAN_DARK_TOKENS)}
  --mb-font-display: ${HUSAIN_TYPOGRAPHY.fontDisplay};
  --mb-font-body: ${HUSAIN_TYPOGRAPHY.fontBody};
  --mb-font-mono: ${HUSAIN_TYPOGRAPHY.fontMono};
  --mb-radius-bento: ${HUSAIN_RADII.bentoOuter};
  --mb-radius-mobile: ${HUSAIN_RADII.bentoMobile};
  --mb-radius-card: ${HUSAIN_RADII.card};
  --mb-radius-tile: ${HUSAIN_RADII.tile};
  --mb-radius-control: ${HUSAIN_RADII.control};
  --mb-radius-badge: ${HUSAIN_RADII.badge};
  --mb-radius-pill: ${HUSAIN_RADII.pill};
  --mb-gap: ${HUSAIN_LAYOUT.bentoGap};
  --mb-gap-mobile: ${HUSAIN_LAYOUT.bentoGapMobile};
  --mb-pad: ${HUSAIN_LAYOUT.bentoPad};
  --mb-dur-fast: ${HUSAIN_LAYOUT.durFast};
  --mb-dur-normal: ${HUSAIN_LAYOUT.durNormal};
  --mb-dur-slow: ${HUSAIN_LAYOUT.durSlow};
  --mb-ease-out: ${HUSAIN_LAYOUT.easeOut};
  color-scheme: dark;
  background: var(--mb-bg-canvas);
  color: var(--mb-text-primary);
  font-family: var(--mb-font-body);
  font-size: 14px;
  line-height: 1.5;
  height: 100%;
  min-height: 640px;
  width: 100%;
  position: relative;
  overflow: hidden;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.mb-root[data-theme="light"] {
  ${serializeThemeVars(ALABASTER_LIGHT_TOKENS)}
  color-scheme: light;
}

.mb-root *,
.mb-root *::before,
.mb-root *::after {
  box-sizing: border-box;
}

.mb-root button,
.mb-root input,
.mb-root textarea,
.mb-root select {
  font: inherit;
}

.mb-root button {
  -webkit-tap-highlight-color: transparent;
}

.mb-shell {
  display: grid;
  grid-template-columns: 248px 360px minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr);
  gap: var(--mb-gap);
  padding: var(--mb-gap);
  height: 100%;
  min-height: 0;
}

.mb-mobile-brand {
  display: none;
}

.mb-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--mb-bg-surface);
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-bento);
  box-shadow: var(--mb-shadow-card);
  overflow: hidden;
  transition: border-color var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-card::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0;
  background: radial-gradient(
    420px circle at var(--mb-pointer-x, 50%) var(--mb-pointer-y, 0%),
    var(--mb-sheen-color),
    transparent 65%
  );
  transition: opacity var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-card:hover::before {
  opacity: 1;
}

.mb-card > * {
  position: relative;
  z-index: 1;
}

.mb-topbar {
  grid-column: 1 / -1;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding: 12px 16px 12px 18px;
  min-height: 66px;
}

.mb-title-block {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 168px;
}

.mb-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 23px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: var(--mb-text-primary);
}

.mb-subtitle {
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  letter-spacing: 0.015em;
  color: var(--mb-text-tertiary);
}

.mb-search {
  flex: 1 1 240px;
  max-width: 560px;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-tertiary);
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-search:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
}

.mb-search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 13px;
}

.mb-search input::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-search kbd {
  flex: 0 0 auto;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: 6px;
  background: var(--mb-bg-surface);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  line-height: 1.4;
}

.mb-topbar-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-icon-button {
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  padding: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-icon-button:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-strong);
  color: var(--mb-text-primary);
}

.mb-icon-button:focus-visible,
.mb-btn:focus-visible,
.mb-folder-row:focus-visible,
.mb-message-row:focus-visible,
.mb-account-card:focus-visible,
.mb-segment:focus-visible,
.mb-theme-switch:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  font-family: var(--mb-font-body);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.mb-btn--primary {
  background: var(--mb-accent-solid);
  color: var(--mb-accent-on-solid);
}

.mb-btn--primary:hover:not(:disabled) {
  background: var(--mb-accent-solid-hover);
}

.mb-btn--secondary {
  background: var(--mb-bg-tile);
  border-color: var(--mb-border-default);
  color: var(--mb-text-primary);
}

.mb-btn--secondary:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-strong);
}

.mb-btn--ghost {
  background: transparent;
  color: var(--mb-text-secondary);
}

.mb-btn--ghost:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-btn--compact {
  height: 32px;
  padding: 0 10px;
  font-size: 12px;
}

.mb-nav {
  padding: 20px;
  gap: 16px;
  overflow-y: auto;
}

.mb-nav-compose {
  width: 100%;
  height: 40px;
}

.mb-brand-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 2px 0 4px;
}

.mb-brand-tile {
  width: 132px;
  height: 132px;
  padding: 16px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-surface-brand);
  box-shadow: var(--mb-shadow-tile);
  color: var(--mb-brand-ink);
}

.mb-brand-glyph {
  display: block;
  width: 80px;
  height: 80px;
  flex: 0 0 auto;
}

.mb-brand-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  text-align: center;
}

.mb-brand-name {
  font-family: var(--mb-font-display);
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--mb-text-primary);
}

.mb-brand-meta {
  font-family: var(--mb-font-mono);
  font-size: 10px;
  color: var(--mb-text-tertiary);
}

.mb-account-card {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 11px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-tile);
  background: var(--mb-bg-tile);
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-account-card:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-avatar {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  font-weight: 600;
}

.mb-account-copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.mb-account-name {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-account-meta {
  overflow: hidden;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-account-chevron {
  margin-left: auto;
  color: var(--mb-text-tertiary);
}

.mb-section-label {
  margin: 2px 4px 0;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-nav-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mb-folder-row {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  background: transparent;
  color: var(--mb-text-secondary);
  font-size: 12.5px;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-folder-row:hover {
  background: var(--mb-bg-tile);
  color: var(--mb-text-primary);
}

.mb-folder-row.is-active {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-subtle);
  color: var(--mb-text-primary);
}

.mb-folder-row.is-active .mb-folder-icon {
  color: var(--mb-text-primary);
}

.mb-folder-icon {
  display: inline-grid;
  place-items: center;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
}

.mb-folder-count {
  margin-left: auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-folder-row.is-active .mb-folder-count {
  color: var(--mb-text-secondary);
}

.mb-nav-footer {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-info-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 9px 10px;
  border: 1px solid var(--mb-status-info-border);
  border-radius: var(--mb-radius-control);
  background: var(--mb-status-info-bg);
  color: var(--mb-status-info-fg);
  font-size: 11px;
  line-height: 1.4;
}

.mb-status-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
}

.mb-status-dot {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-status-success-fg);
}

.mb-status-dot--warning {
  background: var(--mb-status-warning-fg);
}

.mb-status-dot--danger {
  background: var(--mb-status-danger-fg);
}

.mb-account-select {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;
}

.mb-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  line-height: 1.45;
}

.mb-banner--info {
  border-color: var(--mb-status-info-border);
  background: var(--mb-status-info-bg);
  color: var(--mb-status-info-fg);
}

.mb-banner--warning {
  border-color: var(--mb-status-warning-border);
  background: var(--mb-status-warning-bg);
  color: var(--mb-status-warning-fg);
}

.mb-banner--danger {
  border-color: var(--mb-status-danger-border);
  background: var(--mb-status-danger-bg);
  color: var(--mb-status-danger-fg);
}

.mb-banner--center {
  align-items: center;
}

.mb-banner__body {
  flex: 1;
  min-width: 0;
  text-align: left;
}

.mb-banner__action {
  display: flex;
  flex: 0 0 auto;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;
}

.mb-banner__button {
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 650;
  text-decoration: underline;
  cursor: pointer;
}

.mb-empty-state {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 32px 20px;
  text-align: center;
}

.mb-empty-state__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-tile);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
}

.mb-empty-state__title {
  margin: 0;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.mb-empty-state__text {
  max-width: 38ch;
  margin: 0;
  color: var(--mb-text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-empty-state__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-skeleton {
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  animation: mb-pulse 1.4s ease-in-out infinite;
}

.mb-skeleton--line {
  height: 12px;
}

.mb-skeleton--short {
  width: 42%;
}

.mb-skeleton--medium {
  width: 68%;
}

.mb-skeleton--row {
  height: 76px;
  margin-bottom: 4px;
  border-radius: var(--mb-radius-tile);
}

.mb-skeleton--title {
  height: 26px;
  width: 62%;
  margin-bottom: 18px;
}

.mb-skeleton--reader {
  height: 320px;
  margin-top: 18px;
  border-radius: var(--mb-radius-tile);
}

.mb-message-html {
  max-width: 70ch;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.mb-message-html p,
.mb-message-html div {
  margin: 0 0 14px;
}

.mb-message-html h1,
.mb-message-html h2,
.mb-message-html h3,
.mb-message-html h4,
.mb-message-html h5,
.mb-message-html h6 {
  margin: 20px 0 10px;
  font-family: var(--mb-font-display);
  line-height: 1.25;
  letter-spacing: -0.015em;
}

.mb-message-html a {
  color: var(--mb-text-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.mb-message-html img {
  display: block;
  max-width: 100%;
  height: auto;
  margin: 12px 0;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
}

.mb-message-html blockquote {
  margin: 18px 0;
  padding: 13px 15px;
  border-left: 2px solid var(--mb-border-strong);
  border-radius: 0 var(--mb-radius-tile) var(--mb-radius-tile) 0;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-message-html ul,
.mb-message-html ol {
  margin: 0 0 14px;
  padding-left: 22px;
}

.mb-message-html li {
  margin-bottom: 5px;
}

.mb-message-html pre {
  margin: 0 0 14px;
  padding: 12px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  font-family: var(--mb-font-mono);
  font-size: 11.5px;
  line-height: 1.55;
  white-space: pre-wrap;
}

.mb-message-html code {
  font-family: var(--mb-font-mono);
  font-size: 0.92em;
}

.mb-message-html table {
  width: 100%;
  margin: 0 0 14px;
  border-collapse: collapse;
  font-size: 12px;
}

.mb-message-html th,
.mb-message-html td {
  padding: 7px 9px;
  border: 1px solid var(--mb-border-subtle);
  text-align: left;
  vertical-align: top;
}

.mb-message-plain {
  max-width: 70ch;
  margin: 0;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-body);
  font-size: 14px;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

@keyframes mb-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 0.8;
  }
}

.mb-status-meta {
  margin-left: auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-list {
  overflow: hidden;
}

.mb-list-header {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 18px 12px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-list-title-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.mb-list-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
  color: var(--mb-text-primary);
}

.mb-list-meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-segmented {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  width: fit-content;
  padding: 3px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
}

.mb-segment {
  padding: 6px 12px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-segment:hover {
  color: var(--mb-text-primary);
}

.mb-segment.is-active {
  border-color: var(--mb-border-default);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
}

.mb-message-list {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-height: 0;
  padding: 8px;
  overflow-y: auto;
}

.mb-message-item {
  min-width: 0;
}

.mb-message-row {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 11px 11px 10px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-tile);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-message-row:hover {
  background: var(--mb-bg-tile);
}

.mb-message-row.is-selected {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-message-top {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.mb-unread-dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-accent-solid);
  opacity: 0;
}

.mb-message-row.is-unread .mb-unread-dot {
  opacity: 1;
}

.mb-message-sender {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 550;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-message-row.is-unread .mb-message-sender {
  font-weight: 700;
}

.mb-message-time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-message-subject {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 12.5px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-message-row.is-unread .mb-message-subject {
  font-weight: 650;
}

.mb-message-snippet {
  display: -webkit-box;
  overflow: hidden;
  color: var(--mb-text-secondary);
  font-size: 11.5px;
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.mb-message-tags {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 1px;
}

.mb-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-badge);
  background: var(--mb-bg-tile);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9px;
  line-height: 1.35;
}

.mb-list-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 16px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-reader {
  overflow: hidden;
}

.mb-reader-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-reader-spacer {
  flex: 1;
}

.mb-reader-scroll {
  flex: 1;
  min-height: 0;
  padding: 24px 28px 32px;
  overflow-y: auto;
}

.mb-reader-banner {
  padding-top: 16px;
}

.mb-reader-subject {
  margin: 0 0 16px;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 25px;
  font-weight: 650;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.mb-reader-meta {
  display: flex;
  align-items: center;
  gap: 11px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-reader-avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: 0 0 auto;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-display);
  font-size: 12px;
  font-weight: 650;
}

.mb-reader-from {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.mb-reader-name {
  color: var(--mb-text-primary);
  font-size: 13px;
  font-weight: 650;
}

.mb-reader-address {
  overflow: hidden;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-reader-time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
  text-align: right;
}

.mb-reader-body {
  max-width: 70ch;
  padding-top: 20px;
  color: var(--mb-text-primary);
  font-size: 14px;
  line-height: 1.7;
}

.mb-reader-body p {
  margin: 0 0 14px;
}

.mb-reader-body .mb-quote {
  margin: 18px 0;
  padding: 13px 15px;
  border-left: 2px solid var(--mb-border-strong);
  border-radius: 0 var(--mb-radius-tile) var(--mb-radius-tile) 0;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-attachments-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-attachments {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
}

.mb-attachment {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-size: 11.5px;
}

.mb-attachment__copy {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1;
}

.mb-attachment strong {
  color: var(--mb-text-primary);
  font-weight: 600;
  overflow-wrap: anywhere;
}

.mb-attachment__meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-reader-footnote {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 24px;
  padding-top: 14px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-theme-switch {
  position: relative;
  width: 64px;
  height: 36px;
  flex: 0 0 auto;
  padding: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-tile);
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.18);
  cursor: pointer;
  transition: border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-theme-switch:hover {
  border-color: var(--mb-border-strong);
}

.mb-theme-switch__thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  width: 26px;
  height: 26px;
  display: grid;
  place-items: center;
  border-radius: var(--mb-radius-pill);
  background: var(--mb-accent-solid);
  color: var(--mb-accent-on-solid);
  transition: transform var(--mb-dur-normal) var(--mb-ease-out);
}

.mb-theme-switch[aria-pressed="true"] .mb-theme-switch__thumb {
  transform: translateX(28px);
}

.mb-overlay {
  position: absolute;
  inset: 0;
  z-index: 20;
  display: flex;
  justify-content: flex-end;
  background: var(--mb-overlay);
  padding: 14px;
}

.mb-sheet {
  display: flex;
  flex-direction: column;
  width: min(640px, 100%);
  height: 100%;
  min-height: 0;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-bento);
  background: var(--mb-bg-surface);
  box-shadow: var(--mb-shadow-drawer);
  overflow: hidden;
}

.mb-sheet-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--mb-border-subtle);
}

.mb-sheet-title {
  margin: 0;
  font-family: var(--mb-font-display);
  font-size: 18px;
  font-weight: 650;
  letter-spacing: -0.02em;
}

.mb-sheet-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex: 1;
  min-height: 0;
  padding: 18px 20px;
  overflow-y: auto;
}

.mb-sheet-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 20px 18px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-label {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-input,
.mb-textarea {
  width: 100%;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  color: var(--mb-text-primary);
  font-size: 13px;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-input {
  height: 40px;
  padding: 0 12px;
}

.mb-textarea {
  min-height: 180px;
  padding: 12px;
  line-height: 1.6;
  resize: vertical;
}

.mb-textarea--mono {
  font-family: var(--mb-font-mono);
  font-size: 11.5px;
  line-height: 1.55;
}

.mb-recipient-field {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  cursor: text;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-recipient-field:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-recipient-field.is-invalid {
  border-color: var(--mb-status-danger-fg);
}

.mb-recipient-input {
  flex: 1 1 140px;
  min-width: 100px;
  height: 26px;
  padding: 0 4px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 13px;
}

.mb-recipient-wrap {
  position: relative;
}

.mb-recipient-suggestions {
  position: absolute;
  z-index: 12;
  top: calc(100% + 5px);
  left: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 5px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface-elevated);
  box-shadow: var(--mb-shadow-tile);
}

.mb-recipient-suggestion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.35;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-recipient-suggestion:hover,
.mb-recipient-suggestion.is-active {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-recipient-suggestion:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-recipient-suggestion__name {
  overflow: hidden;
  color: var(--mb-text-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-recipient-suggestion__email {
  overflow: hidden;
  flex: 0 1 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-recipient-input::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  padding: 3px 4px 3px 8px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-pill);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
  font-size: 11.5px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

.mb-chip button {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--mb-radius-pill);
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
}

.mb-chip button:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-check-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.mb-check-row input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--mb-accent-solid);
}

.mb-compose-options {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 16px;
}

.mb-compose-option {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-compose-checks {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  padding-top: 2px;
}

.mb-confirm-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-confirm-title {
  margin: 0;
  color: var(--mb-text-primary);
  font-family: var(--mb-font-display);
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.mb-confirm-list {
  display: grid;
  gap: 8px;
  margin: 0;
}

.mb-confirm-list > div {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  gap: 10px;
  align-items: baseline;
}

.mb-confirm-list dt {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.mb-confirm-list dd {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.mb-confirm-body {
  max-height: 180px;
  margin: 0;
  padding: 12px;
  overflow: auto;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.mb-input:focus,
.mb-textarea:focus {
  outline: none;
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-input::placeholder,
.mb-textarea::placeholder {
  color: var(--mb-text-tertiary);
}

.mb-field-error {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-status-danger-fg);
  font-size: 11px;
}

.mb-compose-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.mb-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mb-search-go,
.mb-search-advanced-toggle {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: 0 0 auto;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    color var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-search-go:hover,
.mb-search-advanced-toggle:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-search-advanced-toggle.is-active {
  border-color: var(--mb-border-default);
  background: var(--mb-bg-surface-elevated);
  color: var(--mb-text-primary);
}

.mb-search-go:focus-visible,
.mb-search-advanced-toggle:focus-visible,
.mb-rich-tool:focus-visible,
.mb-thread-toggle:focus-visible,
.mb-thread-item:focus-visible,
.mb-chip-remove:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-advanced-search {
  flex: 1 0 100%;
  display: flex;
  flex-direction: column;
  gap: 12px;
  order: 10;
  padding-top: 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-advanced-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.mb-advanced-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.mb-select {
  appearance: auto;
  cursor: pointer;
}

.mb-search-summary {
  display: flex;
  align-items: flex-start;
  gap: 6px;
  color: var(--mb-text-tertiary);
  font-size: 11px;
  line-height: 1.45;
}

.mb-search-summary span {
  overflow-wrap: anywhere;
}

.mb-thread {
  margin-top: 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
  overflow: hidden;
}

.mb-thread-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  background: transparent;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-thread-toggle:hover {
  background: var(--mb-bg-tile-hover);
}

.mb-thread-toggle__icon {
  display: inline-grid;
  place-items: center;
  color: var(--mb-text-secondary);
}

.mb-chevron {
  color: var(--mb-text-tertiary);
  transition: transform var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-chevron.is-open {
  transform: rotate(180deg);
}

.mb-thread-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 12px 12px;
  border-top: 1px solid var(--mb-border-subtle);
}

.mb-thread-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  padding-top: 10px;
}

.mb-thread-summary {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.mb-thread-summary strong {
  color: var(--mb-text-primary);
  font-size: 12.5px;
  font-weight: 650;
  overflow-wrap: anywhere;
}

.mb-thread-meta {
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-thread-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.mb-thread-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mb-thread-item {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  width: 100%;
  padding: 8px 9px;
  border: 1px solid transparent;
  border-radius: var(--mb-radius-control);
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-thread-item:hover {
  background: var(--mb-bg-surface-elevated);
}

.mb-thread-item.is-current {
  background: var(--mb-bg-surface-elevated);
  border-color: var(--mb-border-default);
}

.mb-thread-item .mb-unread-dot {
  margin-top: 5px;
}

.mb-thread-item.is-unread .mb-unread-dot {
  opacity: 1;
}

.mb-thread-item__copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.mb-thread-item__top {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.mb-thread-item__sender {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 11.5px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-thread-item.is-unread .mb-thread-item__sender {
  font-weight: 700;
}

.mb-thread-item__time {
  margin-left: auto;
  flex: 0 0 auto;
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9px;
}

.mb-thread-item__subject {
  overflow: hidden;
  color: var(--mb-text-primary);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mb-thread-item__snippet {
  display: -webkit-box;
  overflow: hidden;
  color: var(--mb-text-secondary);
  font-size: 11px;
  line-height: 1.4;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.mb-thread-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
}

.mb-compose-attachments {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-attachment-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
}

.mb-compose-hint {
  color: var(--mb-text-tertiary);
  font-size: 11px;
}

.mb-chip-remove {
  display: inline-grid;
  place-items: center;
  width: 22px;
  height: 22px;
  flex: 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: var(--mb-radius-pill);
  background: transparent;
  color: var(--mb-text-tertiary);
  cursor: pointer;
}

.mb-chip-remove:hover:not(:disabled) {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-rich {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
  overflow: hidden;
  transition:
    border-color var(--mb-dur-fast) var(--mb-ease-out),
    background var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-rich:focus-within {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  box-shadow: var(--mb-focus-ring);
}

.mb-rich.is-invalid {
  border-color: var(--mb-status-danger-fg);
}

.mb-rich-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-rich-tool {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--mb-text-secondary);
  cursor: pointer;
}

.mb-rich-tool:hover {
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-rich-link-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-rich-link-input {
  height: 32px;
  flex: 1;
  min-width: 0;
}

.mb-rich-editor {
  min-height: 180px;
  max-height: 360px;
  padding: 12px;
  overflow-y: auto;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
  outline: none;
  overflow-wrap: anywhere;
}

.mb-rich-editor:empty::before {
  content: attr(data-placeholder);
  color: var(--mb-text-tertiary);
  pointer-events: none;
}

.mb-rich-editor p {
  margin: 0 0 10px;
}

.mb-rich-editor blockquote {
  margin: 10px 0;
  padding: 8px 12px;
  border-left: 2px solid var(--mb-border-strong);
  background: var(--mb-bg-surface);
  color: var(--mb-text-secondary);
}

.mb-rich-editor ul,
.mb-rich-editor ol {
  margin: 0 0 10px;
  padding-left: 20px;
}

.mb-rich-editor a {
  color: var(--mb-text-primary);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.mb-summary {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 18px;
  padding: 14px 16px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-summary-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-summary-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-summary-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-thread-summary {
  margin-top: 0;
  background: var(--mb-bg-surface);
}

.mb-summary-pending {
  margin: 0;
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-summary-tldr {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
}

.mb-summary-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-summary-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 0;
  padding-left: 18px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.mb-summary-list li::marker {
  color: var(--mb-text-tertiary);
}

.mb-summary-dates {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mb-summary-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-summary-foot {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--mb-border-subtle);
  color: var(--mb-text-tertiary);
  font-family: var(--mb-font-mono);
  font-size: 9.5px;
}

.mb-ai-reply {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-ai-reply-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-reply-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-ai-reply-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-ai-reply-controls {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.mb-ai-reply-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-ai-improve {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-tile);
}

.mb-ai-improve-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-improve-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.mb-ai-improve-tone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mb-ai-tone-select {
  width: auto;
  min-width: 118px;
  height: 32px;
  padding: 0 8px;
  font-size: 12px;
}

.mb-icon-button.is-active {
  border-color: var(--mb-border-strong);
  background: var(--mb-bg-tile-hover);
  color: var(--mb-text-primary);
}

.mb-organize {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 46vh;
  padding: 14px 16px;
  overflow-y: auto;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-surface);
}

.mb-organize-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-organize-title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-primary);
  font-size: 12px;
  font-weight: 650;
}

.mb-organize-title .mb-icon {
  color: var(--mb-text-secondary);
}

.mb-organize-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.mb-organize-row {
  display: flex;
  align-items: center;
  gap: 6px;
}

.mb-organize-row .mb-input {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-organize-labels {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mb-label-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
}

.mb-label-option {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mb-text-secondary);
  font-size: 12px;
  cursor: pointer;
}

.mb-label-option input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--mb-accent-solid);
  cursor: pointer;
}

.mb-shortcuts {
  width: min(480px, 100%);
  height: auto;
  max-height: 100%;
}

.mb-shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}

.mb-shortcut-row {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
}

.mb-shortcut-row dt {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.mb-shortcut-row kbd {
  display: inline-grid;
  place-items: center;
  min-width: 24px;
  padding: 2px 6px;
  border: 1px solid var(--mb-border-default);
  border-radius: 6px;
  background: var(--mb-bg-tile);
  color: var(--mb-text-secondary);
  font-family: var(--mb-font-mono);
  font-size: 10px;
}

.mb-shortcut-row dd {
  margin: 0;
  color: var(--mb-text-secondary);
  font-size: 12px;
}

.mb-ai-search-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-search-row .mb-input {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-list-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.mb-digest {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 42vh;
  padding: 12px 14px;
  overflow-y: auto;
  border-bottom: 1px solid var(--mb-border-subtle);
  background: var(--mb-bg-tile);
}

.mb-digest-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-ai-tools {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.mb-translate,
.mb-quick-replies {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid var(--mb-border-default);
  border-radius: var(--mb-radius-card);
  background: var(--mb-bg-tile);
}

.mb-translate-head,
.mb-quick-replies-head {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-translate-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mb-translate-row .mb-select {
  flex: 1;
  min-width: 0;
  height: 36px;
}

.mb-translate-result {
  padding: 10px 12px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
}

.mb-translate-result p {
  margin: 0;
  color: var(--mb-text-primary);
  font-size: 13px;
  line-height: 1.6;
  white-space: pre-wrap;
}

.mb-quick-reply-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.mb-quick-reply {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid var(--mb-border-subtle);
  border-radius: var(--mb-radius-control);
  background: var(--mb-bg-surface);
  color: var(--mb-text-primary);
  font-size: 12px;
  line-height: 1.45;
  text-align: left;
  cursor: pointer;
  transition:
    background var(--mb-dur-fast) var(--mb-ease-out),
    border-color var(--mb-dur-fast) var(--mb-ease-out);
}

.mb-quick-reply:hover {
  background: var(--mb-bg-tile-hover);
  border-color: var(--mb-border-default);
}

.mb-quick-reply:focus-visible {
  outline: none;
  box-shadow: var(--mb-focus-ring);
}

.mb-ai-compose-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.mb-ai-compose-row .mb-input {
  height: 36px;
}

.mb-ai-compose-row input.mb-input {
  flex: 1 1 220px;
  min-width: 0;
}

.mb-ai-compose-row .mb-select {
  width: auto;
}

.mb-subject-field {
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.mb-subject-field .mb-field {
  flex: 1;
  min-width: 0;
}

.mb-subject-suggestions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.mb-subject-suggestions .mb-quick-reply {
  width: auto;
  flex: 0 1 auto;
}

@media (max-width: 1180px) {
  .mb-shell {
    grid-template-columns: 220px 322px minmax(0, 1fr);
  }

  .mb-reader-scroll {
    padding: 20px;
  }
}

@media (max-width: 1024px) {
  .mb-shell {
    grid-template-columns: minmax(280px, 360px) minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr);
  }

  .mb-mobile-brand {
    display: flex;
    grid-column: 1 / -1;
    align-items: center;
    gap: 14px;
    padding: 2px 2px 0;
  }

  .mb-mobile-brand .mb-brand-tile {
    width: 120px;
    height: 120px;
    padding: 16px;
  }

  .mb-mobile-brand .mb-brand-glyph {
    width: 72px;
    height: 72px;
  }

  .mb-mobile-brand .mb-brand-label {
    align-items: flex-start;
    text-align: left;
  }

  .mb-topbar {
    grid-column: 1 / -1;
  }

  .mb-title-block {
    display: none;
  }

  .mb-nav {
    display: none;
  }

  .mb-search {
    max-width: none;
    margin-left: 0;
  }

  .mb-advanced-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .mb-root {
    height: auto;
    min-height: 100%;
    overflow: visible;
  }

  .mb-shell {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto auto auto;
    height: auto;
    gap: var(--mb-gap-mobile);
    padding: var(--mb-gap-mobile);
  }

  .mb-topbar {
    flex-wrap: wrap;
    gap: 10px;
    padding: 12px 14px;
    border-radius: var(--mb-radius-mobile);
  }

  .mb-search {
    order: 3;
    flex-basis: 100%;
    max-width: none;
  }

  .mb-search kbd {
    display: none;
  }

  .mb-advanced-search {
    order: 4;
    flex-basis: 100%;
  }

  .mb-advanced-grid {
    grid-template-columns: 1fr;
  }

  .mb-thread-head {
    flex-direction: column;
  }

  .mb-ai-reply-controls {
    grid-template-columns: 1fr;
  }

  .mb-organize-grid {
    grid-template-columns: 1fr;
  }

  .mb-ai-compose-row {
    flex-direction: column;
    align-items: stretch;
  }

  .mb-ai-compose-row input.mb-input {
    flex: 0 0 auto;
    width: 100%;
    height: 36px;
  }

  .mb-ai-compose-row .mb-select,
  .mb-ai-compose-row .mb-btn {
    width: 100%;
  }

  .mb-subject-field {
    flex-direction: column;
    align-items: stretch;
  }

  .mb-topbar-actions {
    margin-left: auto;
  }

  .mb-card {
    border-radius: var(--mb-radius-mobile);
  }

  .mb-list {
    max-height: none;
  }

  .mb-message-list {
    overflow-y: visible;
  }

  .mb-reader {
    min-height: 480px;
  }

  .mb-reader-scroll {
    padding: 18px;
  }

  .mb-reader-subject {
    font-size: 21px;
  }

  .mb-reader-toolbar {
    padding: 10px 12px;
    overflow-x: auto;
  }

  .mb-reader-toolbar .mb-btn-label {
    display: none;
  }

  .mb-reader-toolbar .mb-btn {
    padding: 0 9px;
  }

  .mb-overlay {
    position: fixed;
    inset: 0;
    padding: 0;
  }

  .mb-sheet {
    width: 100%;
    height: 100%;
    border-radius: 0;
    border-left: 0;
    border-right: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mb-root *,
  .mb-root *::before,
  .mb-root *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
`
