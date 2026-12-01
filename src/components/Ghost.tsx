import type { Severity } from '../lib/audit'

const COLORS: Record<Severity, { body: string; face: string }> = {
  critical: { body: '#ff8fa3', face: '#3a0f16' },
  warning: { body: '#ffc95e', face: '#3a2a08' },
  info: { body: '#8fd0ff', face: '#0f2a3a' },
}

/** A ghost drawn with pure inline SVG — no AI images, no external assets. */
export default function Ghost({
  severity,
  size = 44,
  label,
}: {
  severity: Severity
  size?: number
  label: string
}) {
  const c = COLORS[severity]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label={label}
      style={{ flex: 'none' }}
    >
      <path
        d="M32 6c-11 0-18 8.5-18 20v26l6-5 6 5 6-5 6 5 6-5 6 5V26C50 14.5 43 6 32 6z"
        fill={c.body}
      />
      <circle cx="25" cy="27" r="3.4" fill={c.face} />
      <circle cx="39" cy="27" r="3.4" fill={c.face} />
      <ellipse cx="32" cy="39" rx="4" ry="5.4" fill={c.face} />
    </svg>
  )
}
