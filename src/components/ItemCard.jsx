import { useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Stepper from './Stepper.jsx'

const SEND_AT = 90 // px que hay que deslizar para enviar a Compras

// Tarjeta de producto: deslizar a la derecha la envía a Compras.
export default function ItemCard({ item, st, inList, onStep, onEdit, onSend }) {
  const [dx, setDx] = useState(0)
  const [drag, setDrag] = useState(false)
  const g = useRef(null)
  const wasDrag = useRef(false)

  const down = (e) => {
    if (e.button > 0) return
    g.current = { x: e.clientX, y: e.clientY, on: false, id: e.pointerId }
  }
  const move = (e) => {
    const s = g.current
    if (!s || e.pointerId !== s.id) return
    const mx = e.clientX - s.x
    const my = e.clientY - s.y
    if (!s.on) {
      if (Math.abs(my) > 10 && Math.abs(my) > Math.abs(mx)) { g.current = null; return }
      if (mx > 12 && mx > Math.abs(my)) {
        s.on = true
        setDrag(true)
        e.currentTarget.setPointerCapture?.(e.pointerId)
      } else return
    }
    setDx(Math.max(0, Math.min(mx, e.currentTarget.clientWidth * 0.6)))
  }
  const up = (e) => {
    const s = g.current
    g.current = null
    if (!s?.on) return
    wasDrag.current = true
    setTimeout(() => { wasDrag.current = false }, 300)
    setDrag(false)
    if (dx > SEND_AT) {
      navigator.vibrate?.(30)
      setTimeout(onSend, 180)
    }
    setDx(0)
  }
  const guard = (fn) => (e) => { if (wasDrag.current) { e.preventDefault(); return } fn() }

  let pill = null
  if (st === 'out') pill = <span className="pill">Agotado · en Compras</span>
  else if (inList) pill = <span className="pill lst">En Compras</span>
  else if (st === 'low') pill = <span className="pill">Queda 1</span>

  return (
    <div className={`sw${drag ? ' drag' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <div className="swl"><Icon name="cart" />{inList ? 'Ya está en Compras' : 'Enviar a Compras'}</div>
      <div className={`card ${st}`} style={{ transform: dx ? `translateX(${dx}px)` : undefined }}>
        <button className="info" onClick={guard(onEdit)} aria-label={`Editar ${item.name}`}>
          <span className="nm">{item.name}</span>
          {item.brand && <span className="brand">{item.brand}</span>}
          {pill}
        </button>
        {st === 'low' && !inList && (
          <button className="cartb" onClick={guard(onSend)} aria-label={`Enviar ${item.name} a Compras`} title="Enviar a Compras">
            <Icon name="cart" />
          </button>
        )}
        <Stepper
          value={item.qty}
          label={` de ${item.name}`}
          onMinus={guard(() => onStep(-1))}
          onPlus={guard(() => onStep(1))}
        />
      </div>
    </div>
  )
}
