import React, { useEffect, useRef } from 'react'

// Pannello che sale da sotto (bottom sheet) per menu e azioni di riga.
// Chiusura con Esc o tocco fuori; il focus resta dentro finché aperto.
export default function BottomSheet({ title, onClose, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const first = ref.current?.querySelector('button, input, select, textarea')
    first?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="sheet-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} ref={ref}>
        <div className="sheet-handle" aria-hidden="true" />
        {title && <p className="sheet-title">{title}</p>}
        <div className="sheet-actions">{children}</div>
      </div>
    </div>
  )
}
