import { useEffect, useReducer } from 'react'

// Todo se guarda en el celular (localStorage): funciona sin internet.
const KEY = 'mi-inventario-v1'
const uid = () => Math.random().toString(36).slice(2, 10)

export const MIN = 1 // con 1 el producto está "por acabarse"
export const status = (i) => (i.qty <= 0 ? 'out' : i.qty <= MIN ? 'low' : 'ok')

const empty = { items: [], extras: [], buy: {} }

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    if (s && Array.isArray(s.items)) return { ...empty, ...s }
  } catch {}
  return empty
}

// buy[id] = { n: cantidad a comprar, ok: marcado como comprado, list: enviado a mano }
function reducer(s, a) {
  const buyOf = (id) => s.buy[id] || { n: 1, ok: false }
  switch (a.type) {
    case 'add':
      return { ...s, items: [...s.items, { id: uid(), name: a.name, brand: a.brand || '', qty: a.qty }] }
    case 'edit':
      return { ...s, items: s.items.map((i) => (i.id === a.id ? { ...i, name: a.name, brand: a.brand || '', qty: a.qty } : i)) }
    case 'remove': {
      const { [a.id]: _, ...buy } = s.buy
      return { ...s, items: s.items.filter((i) => i.id !== a.id), buy }
    }
    case 'step':
      return { ...s, items: s.items.map((i) => (i.id === a.id ? { ...i, qty: Math.max(0, i.qty + a.d) } : i)) }
    case 'toList':
      return { ...s, buy: { ...s.buy, [a.id]: { ...buyOf(a.id), list: true } } }
    case 'offList': {
      const { [a.id]: _, ...buy } = s.buy
      return { ...s, buy }
    }
    case 'buyToggle':
      return { ...s, buy: { ...s.buy, [a.id]: { ...buyOf(a.id), ok: !buyOf(a.id).ok } } }
    case 'buyStep': {
      const b = buyOf(a.id)
      return { ...s, buy: { ...s.buy, [a.id]: { ...b, n: Math.max(1, b.n + a.d) } } }
    }
    case 'extraAdd':
      return { ...s, extras: [...s.extras, { id: uid(), name: a.name, done: false }] }
    case 'extraToggle':
      return { ...s, extras: s.extras.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x)) }
    case 'extraRemove':
      return { ...s, extras: s.extras.filter((x) => x.id !== a.id) }
    case 'restock': {
      const bought = new Set(a.ids)
      const buy = { ...s.buy }
      const items = s.items.map((i) => {
        if (!bought.has(i.id)) return i
        const n = buyOf(i.id).n
        delete buy[i.id]
        return { ...i, qty: i.qty + n }
      })
      return { ...s, items, buy, extras: s.extras.filter((x) => !x.done) }
    }
    default:
      return s
  }
}

export function useInventory() {
  const [state, dispatch] = useReducer(reducer, null, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {}
  }, [state])

  const inList = (i) => i.qty <= 0 || !!state.buy[i.id]?.list
  const toBuy = state.items.filter(inList)
  const amount = (i) => state.buy[i.id]?.n ?? 1
  return { state, dispatch, inList, toBuy, amount }
}
