import type { HusainTheme } from '../state/theme'
import { Icon } from './Icon'

export interface ThemeSwitchProps {
  theme: HusainTheme
  onToggle: () => void
  className?: string
}

/**
 * Tactile dual-polarity pill: 64x36 track, 26px thumb, 28px travel.
 * The glyph shows the CURRENT mode (sun in Alabaster, moon in Obsidian).
 */
export function ThemeSwitch({ theme, onToggle, className = '' }: ThemeSwitchProps) {
  const isLight = theme === 'light'
  return (
    <button
      type="button"
      className={`mb-theme-switch ${className}`.trim()}
      data-theme-toggle
      aria-pressed={isLight}
      aria-label={isLight ? 'Switch to Obsidian dark mode' : 'Switch to Alabaster light mode'}
      title={isLight ? 'Alabaster Light (click for Obsidian Dark)' : 'Obsidian Dark (click for Alabaster Light)'}
      onClick={onToggle}
    >
      <span className="mb-theme-switch__thumb">
        <Icon name={isLight ? 'sun' : 'moon'} size={14} />
      </span>
    </button>
  )
}
