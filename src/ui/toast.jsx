import React, { createContext, useCallback, useContext, useRef, useState } from 'react'

// Toast in-app: piccoli messaggi che compaiono in basso e spariscono da soli.
const ToastContext = createContext(() => {})

export function useToast() {
  return useContext(ToastContext)
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const seq = useRef(0)

  const show = useCallback((message, ms = 2600) => {
    const id = ++seq.current
    setToasts((list) => [...list, { id, message }])
    window.setTimeout(() => {
      setToasts((list) => list.filter((t) => t.id !== id))
    }, ms)
  }, [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-wrap" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">{t.message}</div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
