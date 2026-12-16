import { useEffect, useRef } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'

export interface BentoCardProps {
  children: ReactNode
  className?: string
  sheen?: boolean
  ariaLabel?: string
}

/**
 * Husain Bento surface: 1px hairline, warm neutral elevation, and an optional
 * rAF-throttled pointer sheen for non-media cards.
 */
export function BentoCard({ children, className = '', sheen = true, ariaLabel }: BentoCardProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const frame = useRef<number | null>(null)
  const pending = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    return () => {
      if (frame.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(frame.current)
      }
    }
  }, [])

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!sheen || event.pointerType === 'touch') return
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const element = ref.current
    if (!element) return
    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    pending.current = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    }
    if (frame.current !== null || typeof requestAnimationFrame !== 'function') return
    frame.current = requestAnimationFrame(() => {
      frame.current = null
      const next = pending.current
      const node = ref.current
      if (!next || !node) return
      node.style.setProperty('--mb-pointer-x', `${next.x.toFixed(1)}%`)
      node.style.setProperty('--mb-pointer-y', `${next.y.toFixed(1)}%`)
    })
  }

  return (
    <div
      ref={ref}
      className={`mb-card ${className}`.trim()}
      aria-label={ariaLabel}
      onPointerMove={handlePointerMove}
    >
      {children}
    </div>
  )
}
