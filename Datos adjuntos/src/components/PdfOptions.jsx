import { useState } from 'react'

const SIZES = [
  { s: '58', t: '58 mm', d: 'Mini POS' },
  { s: '80', t: '80 mm', d: 'POS grande' },
  { s: 'letter', t: 'Carta', d: 'Impresora normal' }
]

export default function PdfOptions({ initial, onGo, onCancel }) {
  const [size, setSize] = useState(initial)
  return (
    <>
      <div className="fld">Tamaño de hoja</div>
      <div className="sizes" role="radiogroup" aria-label="Tamaño de hoja">
        {SIZES.map((o) => (
          <button key={o.s} role="radio" aria-checked={size === o.s} onClick={() => setSize(o.s)}>
            <b>{o.t}</b><span>{o.d}</span>
          </button>
        ))}
      </div>
      <p className="hint" style={{ fontSize: 13, margin: '10px 0 0' }}>
        Los tiquetes salen en blanco y negro, con letra grande y un cuadro para marcar.
      </p>
      <div className="acts">
        <button className="sbtn" onClick={onCancel}>Cancelar</button>
        <button className="pbtn" onClick={() => onGo(size)}>Crear PDF</button>
      </div>
    </>
  )
}
