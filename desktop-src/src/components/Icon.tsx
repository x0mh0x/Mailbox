import type { ReactNode } from 'react'

export type IconName =
  | 'search'
  | 'refresh'
  | 'compose'
  | 'mail'
  | 'inbox'
  | 'draft'
  | 'send'
  | 'archive'
  | 'trash'
  | 'spam'
  | 'folder'
  | 'reply'
  | 'restore'
  | 'forward'
  | 'more'
  | 'attachment'
  | 'sun'
  | 'moon'
  | 'chevron'
  | 'close'
  | 'check'
  | 'clock'
  | 'label'
  | 'alert'
  | 'thread'
  | 'filter'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'list'
  | 'list-ordered'
  | 'quote'
  | 'link'
  | 'clear-format'
  | 'save'
  | 'sparkles'
  | 'keyboard'
  | 'globe'

export interface IconProps {
  name: IconName
  size?: number
  className?: string
}

function glyph(name: IconName): ReactNode {
  switch (name) {
    case 'search':
      return (
        <>
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </>
      )
    case 'refresh':
      return (
        <>
          <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
          <path d="M4 4v4h4" />
          <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
          <path d="M20 20v-4h-4" />
        </>
      )
    case 'compose':
      return (
        <>
          <path d="M12 20H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7" />
          <path d="m14 5 5 5-8.5 8.5H7v-3.5L14 5Z" />
        </>
      )
    case 'mail':
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m4 7 8 6 8-6" />
        </>
      )
    case 'inbox':
      return (
        <>
          <path d="M4 5h16l1.5 10.5a2 2 0 0 1-2 2.5h-15a2 2 0 0 1-2-2.5L4 5Z" />
          <path d="M3 13h5l1.5 2.5h5L16 13h5" />
        </>
      )
    case 'draft':
      return (
        <>
          <path d="M6 3.5h8l4 4V20a.5.5 0 0 1-.5.5h-11A.5.5 0 0 1 6 20V3.5Z" />
          <path d="M14 3.5V8h4" />
          <path d="M9 12h6M9 15.5h4" />
        </>
      )
    case 'send':
      return (
        <>
          <path d="m21 3-9.5 18-2.5-7.5L3 11 21 3Z" />
          <path d="M9 13.5 21 3" />
        </>
      )
    case 'archive':
      return (
        <>
          <rect x="3" y="4" width="18" height="4" rx="1" />
          <path d="M5 8v10.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V8" />
          <path d="M9 12h6" />
        </>
      )
    case 'trash':
      return (
        <>
          <path d="M4 7h16" />
          <path d="M9 7V4h6v3" />
          <path d="M6.5 7 7.5 20h9L17.5 7" />
          <path d="M10 11v5M14 11v5" />
        </>
      )
    case 'spam':
      return (
        <>
          <path d="M12 3 2.5 20h19L12 3Z" />
          <path d="M12 9v5M12 17h.01" />
        </>
      )
    case 'folder':
      return (
        <>
          <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2h8.5A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5v-11Z" />
        </>
      )
    case 'reply':
      return (
        <>
          <path d="m9 7-5 5 5 5" />
          <path d="M4 12h9a6 6 0 0 1 6 6v1" />
        </>
      )
    case 'restore':
      return (
        <>
          <path d="M4 11a8 8 0 1 1 2.3 5.7" />
          <path d="M4 4v7h7" />
        </>
      )
    case 'forward':
      return (
        <>
          <path d="m15 7 5 5-5 5" />
          <path d="M20 12h-9a6 6 0 0 0-6 6v1" />
        </>
      )
    case 'more':
      return (
        <>
          <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="19" cy="12" r="1" fill="currentColor" stroke="none" />
        </>
      )
    case 'attachment':
      return (
        <>
          <path d="m20 11.5-7.8 7.8a5 5 0 0 1-7.1-7.1l8.5-8.5a3.4 3.4 0 0 1 4.8 4.8l-8.5 8.5a1.8 1.8 0 0 1-2.5-2.5l7.8-7.8" />
        </>
      )
    case 'sun':
      return (
        <>
          <circle cx="12" cy="12" r="3.5" />
          <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
        </>
      )
    case 'moon':
      return (
        <>
          <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5Z" />
        </>
      )
    case 'chevron':
      return <path d="m8 10 4 4 4-4" />
    case 'close':
      return <path d="m6 6 12 12M18 6 6 18" />
    case 'check':
      return <path d="m5 12 4.5 4.5L19 7" />
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5l3.5 2" />
        </>
      )
    case 'label':
      return (
        <>
          <path d="M3 11.5V5a2 2 0 0 1 2-2h6.5l9 9a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0l-9-9Z" />
          <circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
        </>
      )
    case 'alert':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v5M12 16.5h.01" />
        </>
      )
    case 'thread':
      return (
        <>
          <path d="M7 4.5h10a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5h-5.5L7 20v-4h0a2.5 2.5 0 0 1-2.5-2.5V7A2.5 2.5 0 0 1 7 4.5Z" />
          <path d="M8 9h8M8 12h5" />
        </>
      )
    case 'filter':
      return (
        <>
          <path d="M4 6h16M7 12h10M10 18h4" />
        </>
      )
    case 'bold':
      return (
        <>
          <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7V5Z" />
          <path d="M7 12h7a3.5 3.5 0 0 1 0 7H7v-7Z" />
        </>
      )
    case 'italic':
      return (
        <>
          <path d="M15 5h-5M14 19H9M14 5l-4 14" />
        </>
      )
    case 'underline':
      return (
        <>
          <path d="M7 4v7a5 5 0 0 0 10 0V4" />
          <path d="M5 20h14" />
        </>
      )
    case 'list':
      return (
        <>
          <path d="M9 6h11M9 12h11M9 18h11" />
          <circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" />
          <circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" />
        </>
      )
    case 'list-ordered':
      return (
        <>
          <path d="M10 6h10M10 12h10M10 18h10" />
          <path d="M4 5.5 5 5v3M3.5 11.5c0-1 2-1 2 0 0 .8-2 1.2-2 2.5h2.2M3.5 17.5c.8-.8 2-.4 2 .5s-1 1-2 1c1 0 2 .2 2 1.2" />
        </>
      )
    case 'quote':
      return (
        <>
          <path d="M5 7h5v5H6a1 1 0 0 1-1-1V7ZM14 7h5v5h-4a1 1 0 0 1-1-1V7Z" />
          <path d="M5 12c0 3-1 5-2 6M14 12c0 3-1 5-2 6" />
        </>
      )
    case 'link':
      return (
        <>
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.2 1.2" />
          <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.2-1.2" />
        </>
      )
    case 'clear-format':
      return (
        <>
          <path d="M5 5l14 14M9 5h9M14 5l-2.5 9" />
          <path d="M7 19h10" />
        </>
      )
    case 'save':
      return (
        <>
          <path d="M12 4v11" />
          <path d="m8 11 4 4 4-4" />
          <path d="M5 19h14" />
        </>
      )
    case 'sparkles':
      return (
        <>
          <path d="M11 3.5 12.7 8l4.5 1.7-4.5 1.7L11 15.9 9.3 11.4 4.8 9.7 9.3 8 11 3.5Z" />
          <path d="m18.5 14.5.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" />
        </>
      )
    case 'keyboard':
      return (
        <>
          <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
          <path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13h.01M18 13h.01" />
          <path d="M8.5 15.5h7" />
        </>
      )
    case 'globe':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5c2.2 2.3 3.4 5.2 3.4 8.5s-1.2 6.2-3.4 8.5c-2.2-2.3-3.4-5.2-3.4-8.5S9.8 5.8 12 3.5Z" />
        </>
      )
  }
}

export function Icon({ name, size = 16, className = '' }: IconProps) {
  return (
    <svg
      className={`mb-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {glyph(name)}
    </svg>
  )
}
