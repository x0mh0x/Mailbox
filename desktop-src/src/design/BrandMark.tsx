import { HUSAIN_MARK_PATHS, HUSAIN_MARK_VIEWBOX } from './brandMarkPaths'

export interface BrandMarkProps {
  className?: string
}

/**
 * Inline calligraphic Husain mark. Colour comes from CSS (`currentColor`),
 * so the mark flips with the Obsidian/Alabaster polarity automatically.
 */
export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <svg
      className={`mb-brand-mark ${className}`.trim()}
      viewBox={HUSAIN_MARK_VIEWBOX}
      role="img"
      aria-label="Husain"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Husain</title>
      <g transform="translate(0 610) scale(0.1 -0.1)">
        {HUSAIN_MARK_PATHS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
    </svg>
  )
}
