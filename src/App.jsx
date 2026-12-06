import { useMemo, useRef, useState } from 'react'
import { useInventory, status } from './store.js'
import { buildPdf, sharePdf } from './pdf.js'
import Icon from './components/Icon.jsx'
import Sheet from './components/Sheet.jsx'
import Stepper from './components/Stepper.jsx'
import ItemCard from './components/ItemCard.jsx'
import ItemForm from './components/ItemForm.jsx'
import PdfOptions from './components/PdfOptions.jsx'

const ORDER = { out: 0, low: 1, ok: 2 }

export default function App() {
  const { state, dispatch, inList, toBuy, amount } = useInventory()
  const [tab, setTab] = useState('inv')
  const [filter, setFilter] = useState('all')
  const [brandF, setBrandF] = useState('')
  const [q, setQ] = useState('')
  const [extra, setExtra] = useState('')
  const [form, setForm] = useState(null) // { item } | null
  const [confirm, setConfirm] = useState(null) // { title, body, yes, run }
  const [pdfKind, setPdfKind] = useState(null)
  const [toastMsg, setToastMsg] = useState('')
  const toastT = useRef(null)

  const toast = (t) => {
    setToastMsg(t)
    clearTimeout(toastT.current)
    toastT.current = setTimeout(() => setToastMsg(''), 2200)
  }

  const { items, extras, buy } = state
  const lowCount = items.filter((i) => status(i) !== 'ok').length
  const buyCount = toBuy.length + extras.length
  const brands = useMemo(
    () => [...new Set(items.map((i) => (i.brand || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [items]
  )
  const brandOn = brandF && brands.includes(brandF) ? brandF : ''
  const full = (i) => (i.brand ? `${i.name} · ${i.brand}` : i.name)
  const showTip = items.some((i) => i.qty > 0 && !inList(i))

  const list = useMemo(() => {
    const t = q.trim().toLowerCase()
    return items
      .filter((i) => (filter === 'all' || status(i) !== 'ok') && (!brandOn || i.brand === brandOn) &&
        (!t || i.name.toLowerCase().includes(t) || (i.brand || '').toLowerCase().includes(t)))
      .sort((a, b) => ORDER[status(a)] - ORDER[status(b)] || a.name.localeCompare(b.name))
  }, [items, filter, q, brandOn])

  const step = (i, d) => {
    if (d < 0 && i.qty === 0) return
    dispatch({ type: 'step', id: i.id, d })
    const next = i.qty + d
    if (d < 0 && next === 0) toast(`${i.name} se agotó: pasó a Compras`)
    else if (d < 0 && next === 1 && !inList(i)) toast(`Queda 1 de ${i.name}`)
  }
  const send = (i) => {
    if (inList(i)) { toast(`${i.name} ya está en Compras`); return }
    dispatch({ type: 'toList', id: i.id })
    toast(`${i.name} enviado a Compras`)
  }
  const nameTaken = (n, b, id) => items.some((i) => i.id !== id && i.name.toLowerCase() === n.toLowerCase() && (i.brand || '').toLowerCase() === b.toLowerCase())
  const save = (d) => {
    if (form.item) dispatch({ type: 'edit', id: form.item.id, ...d })
    else dispatch({ type: 'add', ...d })
    toast(form.item ? 'Guardado' : 'Producto agregado')
    setForm(null)
  }
  const askDelete = () => {
    const it = form.item
    setForm(null)
    setConfirm({ title: `¿Eliminar ${it.name}?`, body: 'No se puede deshacer.', yes: 'Eliminar', run: () => dispatch({ type: 'remove', id: it.id }) })
  }
  const addExtra = () => {
    const v = extra.trim()
    if (!v) return
    dispatch({ type: 'extraAdd', name: v })
    setExtra('')
  }
  const restock = () => {
    const ids = toBuy.filter((i) => buy[i.id]?.ok).map((i) => i.id)
    const done = extras.filter((x) => x.done).length
    if (!ids.length && !done) { toast('Marca lo que compraste'); return }
    setConfirm({
      title: '¿Actualizar inventario?',
      body: `Se sumará lo comprado a ${ids.length} producto${ids.length === 1 ? '' : 's'}${done ? ` y se quitarán ${done} de Otros` : ''}.`,
      yes: 'Actualizar',
      run: () => { dispatch({ type: 'restock', ids }); toast('Inventario actualizado') }
    })
  }

  const savedSize = () => { try { return localStorage.getItem('mi-inventario-size') || '58' } catch { return '58' } }
  const makePdf = async (size) => {
    try { localStorage.setItem('mi-inventario-size', size) } catch {}
    const kind = pdfKind
    setPdfKind(null)
    const rows = kind === 'buy'
      ? [...toBuy.map((i) => ({ t: full(i), r: 'x' + amount(i) })), ...extras.map((x) => ({ t: x.name, r: '' }))]
      : [...items].sort((a, b) => a.name.localeCompare(b.name)).map((i) => ({ t: full(i), r: String(i.qty), s: status(i) }))
    const doc = await buildPdf({
      title: kind === 'buy' ? 'Lista de compras' : 'Inventario',
      label: kind === 'buy' ? 'Comprar' : 'Cantidad',
      rows,
      size
    })
    const file = `${kind === 'buy' ? 'lista-de-compras' : 'inventario'}-${size === 'letter' ? '' : size + 'mm-'}${new Date().toLocaleDateString('en-CA')}.pdf`
    const r = await sharePdf(doc, file)
    if (r === 'downloaded') toast('PDF descargado')
  }

  return (
    <>
      <header>
        <div className="wrap">
          <div className="top">
            <div>
              <h1>Mi inventario</h1>
              <div className="sum">{items.length} productos{lowCount ? ` · ${lowCount} por acabarse` : ''}</div>
            </div>
            <button className="icb" onClick={() => setPdfKind('inv')} aria-label="Exportar inventario a PDF" title="Exportar inventario a PDF">
              <Icon name="pdf" />
            </button>
          </div>
          <div className="seg" role="tablist">
            <button role="tab" aria-selected={tab === 'inv'} onClick={() => setTab('inv')}>Inventario</button>
            <button role="tab" aria-selected={tab === 'buy'} onClick={() => setTab('buy')}>
              Compras {buyCount > 0 && <span className="badge">{buyCount}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
        {tab === 'inv' ? (
          <section>
            <label className="searchb">
              <Icon name="search" />
              <input type="search" placeholder="Buscar" aria-label="Buscar producto" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="chips">
              <button className="chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>Todos</button>
              <button className="chip" aria-pressed={filter === 'low'} onClick={() => setFilter('low')}>Por acabarse</button>
            </div>
            {brands.length > 0 && (
              <div className="brands" role="group" aria-label="Filtrar por marca">
                <button className="bchip" aria-pressed={!brandOn} onClick={() => setBrandF('')}>Todas las marcas</button>
                {brands.map((b) => (
                  <button key={b} className="bchip" aria-pressed={brandOn === b} onClick={() => setBrandF(brandOn === b ? '' : b)}>{b}</button>
                ))}
              </div>
            )}
            {showTip && (
              <div className="tip"><Icon name="cart" size={18} />Desliza una tarjeta a la derecha para enviarla a Compras</div>
            )}
            {list.length ? list.map((i) => (
              <ItemCard key={i.id} item={i} st={status(i)} inList={inList(i)}
                onStep={(d) => step(i, d)} onEdit={() => setForm({ item: i })} onSend={() => send(i)} />
            )) : (
              <div className="empty">
                <b>{items.length ? 'Sin resultados' : 'Aún no hay productos'}</b>
                {items.length ? 'Prueba con otra búsqueda.' : 'Toca el botón + para agregar el primero.'}
              </div>
            )}
          </section>
        ) : (
          <section>
            <div className="addrow">
              <input placeholder="Agregar a la lista" aria-label="Agregar a la lista" enterKeyHint="done"
                value={extra} onChange={(e) => setExtra(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addExtra()} />
              <button className="pbtn sq" onClick={addExtra} aria-label="Agregar"><Icon name="plus" /></button>
            </div>
            {toBuy.length || extras.length ? (
              <>
                {toBuy.length > 0 && <h2>Por comprar</h2>}
                {toBuy.map((i) => {
                  const ok = buy[i.id]?.ok
                  return (
                    <div key={i.id} className={`brow${ok ? ' done' : ''}`}>
                      <button className="ck" onClick={() => dispatch({ type: 'buyToggle', id: i.id })} aria-label={`Marcar ${i.name} comprado`}>
                        <span>{ok && <Icon name="check" />}</span>
                      </button>
                      <div style={{ flex: 1 }}>
                        <div className="nm">{i.name}</div>
                        <div className="bmeta">
                          {i.brand && <>{i.brand} · </>}Tienes {i.qty}
                          {i.qty > 0 && <> · <button className="lk" onClick={() => dispatch({ type: 'offList', id: i.id })}>Quitar</button></>}
                        </div>
                      </div>
                      <Stepper value={amount(i)} label={` a comprar de ${i.name}`}
                        onMinus={() => dispatch({ type: 'buyStep', id: i.id, d: -1 })}
                        onPlus={() => dispatch({ type: 'buyStep', id: i.id, d: 1 })} />
                    </div>
                  )
                })}
                {extras.length > 0 && <h2>Otros</h2>}
                {extras.map((x) => (
                  <div key={x.id} className={`brow${x.done ? ' done' : ''}`}>
                    <button className="ck" onClick={() => dispatch({ type: 'extraToggle', id: x.id })} aria-label={`Marcar ${x.name} comprado`}>
                      <span>{x.done && <Icon name="check" />}</span>
                    </button>
                    <div className="nm" style={{ flex: 1 }}>{x.name}</div>
                    <button className="del" onClick={() => dispatch({ type: 'extraRemove', id: x.id })} aria-label={`Quitar ${x.name}`}><Icon name="x" /></button>
                  </div>
                ))}
              </>
            ) : (
              <div className="empty">
                <b>No falta nada</b>
                Lo agotado llega aquí solo. Para lo demás, desliza su tarjeta a la derecha en Inventario.
              </div>
            )}
          </section>
        )}
      </main>

      {tab === 'inv' ? (
        <div className="fab">
          <button className="fadd" onClick={() => setForm({ item: null })} aria-label="Nuevo producto" title="Nuevo producto"><Icon name="plus" /></button>
        </div>
      ) : (
        <div className="bar">
          <div className="wrap">
            <button className="pbtn" onClick={restock}><Icon name="check" />Ya lo compré</button>
            <button className="sbtn" onClick={() => setPdfKind('buy')}><Icon name="pdf" />PDF</button>
          </div>
        </div>
      )}

      <Sheet open={!!form} onClose={() => setForm(null)} title={form?.item ? 'Editar producto' : 'Nuevo producto'}>
        {form && <ItemForm key={form.item?.id || 'new'} item={form.item} brands={brands} nameTaken={nameTaken}
          onSave={save} onCancel={() => setForm(null)} onDelete={askDelete} />}
      </Sheet>

      <Sheet open={!!pdfKind} onClose={() => setPdfKind(null)} title={pdfKind === 'buy' ? 'Exportar lista' : 'Exportar inventario'}>
        <PdfOptions initial={savedSize()} onGo={makePdf} onCancel={() => setPdfKind(null)} />
      </Sheet>

      <Sheet open={!!confirm} onClose={() => setConfirm(null)} title={confirm?.title}>
        <p style={{ color: 'var(--mute)', margin: 0 }}>{confirm?.body}</p>
        <div className="acts">
          <button className="sbtn" onClick={() => setConfirm(null)}>Cancelar</button>
          <button className="pbtn" onClick={() => { confirm.run(); setConfirm(null) }}>{confirm?.yes}</button>
        </div>
      </Sheet>

      <div className={`toast${toastMsg ? ' on' : ''}`} role="status">{toastMsg}</div>
    </>
  )
}
