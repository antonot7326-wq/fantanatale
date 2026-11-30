import React from 'react'

// Palette di squadre: colori ispirati alle maglie calcistiche, nessun marchio reale.
export const TEAM_COLORS = [
  { c1: '#c02c2c', c2: '#1b2420', pattern: 'stripes' },
  { c1: '#12a05f', c2: '#ffffff', pattern: 'solid' },
  { c1: '#1a56c4', c2: '#ffffff', pattern: 'band' },
  { c1: '#c7890f', c2: '#1b2420', pattern: 'solid' },
  { c1: '#5b3a8e', c2: '#f2d24b', pattern: 'band' },
  { c1: '#e07b2a', c2: '#ffffff', pattern: 'stripes' },
  { c1: '#1b2420', c2: '#e6ebe7', pattern: 'solid' },
  { c1: '#0f7f8f', c2: '#ffffff', pattern: 'stripes' },
]

export function teamPalette(team, index = 0) {
  const base = TEAM_COLORS[index % TEAM_COLORS.length]
  if (!team || (!team.color1 && !team.color2)) return base
  return {
    c1: team.color1 || base.c1,
    c2: team.color2 || base.c2,
    pattern: team.pattern || base.pattern,
  }
}

// Stemma generato in SVG da 2 colori + motivo. Nessun marchio: forme geometriche nostre.
export function Crest({ team, index = 0, size = 'md' }) {
  const { c1, c2, pattern } = teamPalette(team, index)
  const id = React.useId().replace(/[:]/g, '')
  return (
    <svg
      className={`crest crest-${size}`}
      viewBox="0 0 40 45"
      role="img"
      aria-label={`Stemma ${team?.name ?? ''}`}
    >
      <defs>
        <clipPath id={`shield-${id}`}>
          <path d="M2 2h36v26c0 9-8 13-18 15C10 41 2 37 2 28V2z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#shield-${id})`}>
        <rect x="0" y="0" width="40" height="45" fill={c1} />
        {pattern === 'stripes' && (
          <g fill={c2}>
            <rect x="6" y="0" width="6" height="45" />
            <rect x="18" y="0" width="6" height="45" />
            <rect x="30" y="0" width="6" height="45" />
          </g>
        )}
        {pattern === 'band' && (
          <path d="M-4 30 30 -4h10L6 45H-4z" fill={c2} />
        )}
        {pattern === 'hoops' && (
          <g fill={c2}>
            <rect x="0" y="8" width="40" height="5" />
            <rect x="0" y="20" width="40" height="5" />
            <rect x="0" y="32" width="40" height="5" />
          </g>
        )}
      </g>
      <path
        d="M2 2h36v26c0 9-8 13-18 15C10 41 2 37 2 28V2z"
        fill="none"
        stroke="rgba(0,0,0,0.25)"
        strokeWidth="1.6"
      />
    </svg>
  )
}

// Avatar con le iniziali del giocatore, colorato con i colori della squadra.
export function initialsOf(name) {
  const parts = String(name || '?').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export function Avatar({ name, color = '#12a05f', size = 'md' }) {
  return (
    <span className={`avatar avatar-${size}`} style={{ background: color }} aria-hidden="true">
      {initialsOf(name)}
    </span>
  )
}
