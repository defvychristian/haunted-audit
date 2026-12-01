import type { RoomId } from '../lib/audit'

const ICONS: Record<RoomId, React.ReactNode> = {
  title: (
    <g>
      <rect x="10" y="14" width="44" height="36" rx="6" />
      <line x1="18" y1="26" x2="46" y2="26" />
      <line x1="18" y1="34" x2="38" y2="34" />
    </g>
  ),
  meta: (
    <g>
      <rect x="10" y="16" width="44" height="32" rx="6" />
      <circle cx="20" cy="26" r="4" />
      <line x1="28" y1="24" x2="46" y2="24" />
      <line x1="28" y1="31" x2="46" y2="31" />
      <line x1="16" y1="40" x2="48" y2="40" />
    </g>
  ),
  content: (
    <g>
      <line x1="14" y1="18" x2="50" y2="18" />
      <line x1="14" y1="26" x2="50" y2="26" />
      <line x1="14" y1="34" x2="50" y2="34" />
      <line x1="14" y1="42" x2="34" y2="42" />
    </g>
  ),
  images: (
    <g>
      <rect x="10" y="14" width="44" height="36" rx="6" />
      <circle cx="22" cy="26" r="4" />
      <path d="M10 42 L26 28 L36 38 L44 30 L54 42" />
    </g>
  ),
  links: (
    <g>
      <rect x="16" y="10" width="32" height="44" rx="4" />
      <circle cx="40" cy="32" r="2.6" />
      <path d="M16 22 h32 M16 30 h32" />
    </g>
  ),
  security: (
    <g>
      <rect x="14" y="26" width="36" height="24" rx="6" />
      <path d="M22 26 v-6 a10 10 0 0 1 20 0 v6" />
      <circle cx="32" cy="38" r="3" />
    </g>
  ),
}

/** A small line icon for each haunted room — pure inline SVG, no assets. */
export default function RoomIcon({ room, size = 30 }: { room: RoomId; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-hidden="true"
      style={{ flex: 'none' }}
    >
      {ICONS[room]}
    </svg>
  )
}
