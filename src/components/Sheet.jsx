import { useEffect, useRef } from 'react'

// Hoja inferior basada en <dialog>: se cierra con atrás/Esc o tocando fuera.
export default function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose() }}
    >
      {open && (
        <div className="sheet">
          <div className="grab" />
          {title && <h3>{title}</h3>}
          {children}
        </div>
      )}
    </dialog>
  )
}
