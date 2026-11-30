import React, { useEffect, useRef } from 'react'
import { IconChevronLeft, IconChevronRight } from './icons'

// Striscia orizzontale scorrevole di giornate (V4): numero, data e puntino di stato.
// Stati: calcolata (verde), oggi (oro), da giocare (grigio).
export default function DayStrip({ dates, selected, onSelect, computedSet = {}, todayKey }) {
  const stripRef = useRef(null)

  // Centra la giornata selezionata quando cambia
  useEffect(() => {
    const el = stripRef.current?.querySelector('[aria-current="true"]')
    if (el && stripRef.current) {
      const strip = stripRef.current
      const target = el.offsetLeft - strip.clientWidth / 2 + el.clientWidth / 2
      strip.scrollTo({ left: Math.max(0, target), behavior: 'smooth' })
    }
  }, [selected])

  const shift = (dir) => {
    const strip = stripRef.current
    if (strip) strip.scrollBy({ left: dir * (strip.clientWidth * 0.7), behavior: 'smooth' })
  }

  return (
    <div className="day-strip-wrap">
      <button type="button" className="strip-arrow" onClick={() => shift(-1)} aria-label="Scorri le giornate indietro">
        <IconChevronLeft />
      </button>
      <div className="day-strip" ref={stripRef} role="tablist" aria-label="Scegli la giornata">
        {dates.map((d, i) => {
          const done = Boolean(computedSet[d])
          const isToday = d === todayKey
          return (
            <button
              key={d}
              type="button"
              role="tab"
              className="day-pill"
              aria-current={d === selected ? 'true' : undefined}
              aria-selected={d === selected}
              onClick={() => onSelect(d)}
            >
              <span className="d-num">{i + 1}/{dates.length}</span>
              <span className="d-date">{formatShort(d)}</span>
              <span className={`d-dot ${done ? 'done' : ''} ${isToday ? 'today' : ''}`} aria-hidden="true" />
              <span className="sr-only">
                {done ? 'calcolata' : isToday ? 'oggi' : 'da giocare'}
              </span>
            </button>
          )
        })}
      </div>
      <button type="button" className="strip-arrow" onClick={() => shift(1)} aria-label="Scorri le giornate avanti">
        <IconChevronRight />
      </button>
    </div>
  )
}

// "gio 24 dic" breve, senza anno
function formatShort(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })
}
