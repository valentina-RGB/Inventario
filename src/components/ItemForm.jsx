import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

export default function ItemForm({ item, brands, onSave, onCancel, onDelete, nameTaken }) {
  const [name, setName] = useState(item?.name ?? '')
  const [brand, setBrand] = useState(item?.brand ?? '')
  const [qty, setQty] = useState(item?.qty ?? 1)
  const [err, setErr] = useState('')
  const nameRef = useRef(null)

  useEffect(() => { if (!item) setTimeout(() => nameRef.current?.focus(), 80) }, [item])

  const submit = (e) => {
    e.preventDefault()
    const n = name.trim()
    if (!n) { setErr('Escribe el nombre'); nameRef.current?.focus(); return }
    const b = brand.trim()
    if (nameTaken(n, b, item?.id)) { setErr(`Ya tienes “${n}${b ? ' ' + b : ''}”`); return }
    onSave({ name: n, brand: b, qty: Math.max(0, Math.round(Number(qty) || 0)) })
  }

  return (
    <form onSubmit={submit}>
      <label className="fld">Nombre
        <span className="box">
          <input ref={nameRef} value={name} onChange={(e) => { setName(e.target.value); setErr('') }}
            placeholder="Ej. Arroz" autoComplete="off" enterKeyHint="done" />
        </span>
        {err && <span className="err">{err}</span>}
      </label>
      <label className="fld">Marca
        <span className="box">
          <input value={brand} onChange={(e) => { setBrand(e.target.value); setErr('') }} list="brands"
            placeholder="Opcional" autoComplete="off" enterKeyHint="done" />
        </span>
        <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>
      </label>
      <div className="fld">Cantidad
        <div className="qrow">
          <button type="button" className="sb" aria-label="Menos" onClick={() => setQty((q) => Math.max(0, (Number(q) || 0) - 1))}><Icon name="minus" /></button>
          <input type="number" inputMode="numeric" min="0" value={qty} aria-label="Cantidad" onChange={(e) => setQty(e.target.value)} />
          <button type="button" className="sb" aria-label="Más" onClick={() => setQty((q) => (Number(q) || 0) + 1)}><Icon name="plus" /></button>
        </div>
        <span className="hint">Te avisamos cuando quede 1</span>
      </div>
      <div className="acts">
        <button type="button" className="sbtn" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="pbtn">Guardar</button>
      </div>
      {item && <button type="button" className="link" onClick={onDelete}>Eliminar producto</button>}
    </form>
  )
}
