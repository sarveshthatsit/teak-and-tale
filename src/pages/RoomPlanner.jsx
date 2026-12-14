import { useState } from 'react'
import { useStore } from '../context/Store.jsx'
import { categories, price, rupees } from '../lib/pricing.js'
import { Photo } from '../components/ui.jsx'

export default function RoomPlanner() {
  const { products, add, notify } = useStore()
  const options = Object.fromEntries(categories.map((c) => [c, products.filter((p) => p.category === c && p.active && p.stock > 0)]))
  const [at, setAt] = useState({ Sofas: 0, Chairs: 0, Tables: 0, Lighting: 0 })
  const [sizes, setSizes] = useState({})
  const [locked, setLocked] = useState({})

  const picked = categories.map((c) => options[c][at[c] % (options[c].length || 1)]).filter(Boolean)
  const t = price(picked.map((p) => ({ ...p, qty: 1 })))
  const step = (c, d) => setAt((a) => ({ ...a, [c]: (a[c] + d + options[c].length) % options[c].length }))

  // Picks a new combination and leaves the kept pieces in place
  const shuffle = () =>
    setAt((a) => Object.fromEntries(categories.map((c) => [c, locked[c] || !options[c].length ? a[c] : Math.floor(Math.random() * options[c].length)])))
  const sizeOf = (p) => (p.sizes.length === 1 ? p.sizes[0] : p.sizes.includes(sizes[p.category]) ? sizes[p.category] : '')
  const addFit = () => {
    if (picked.some((p) => !sizeOf(p))) return notify('Choose a finish for every piece')
    picked.forEach((p) => add(p.id, sizeOf(p), true))
    notify('Your room is in the cart')
  }

  return (
    <section className="wrap">
      <p className="kicker">Room Planner</p>
      <h1>Compose your room</h1>
      <p>Browse each category, keep what you love and see how the pieces sit together.</p>
      <div className="slots">
        {categories.map((c) => {
          const p = picked.find((x) => x.category === c)
          return (
            <div className={'slot' + (locked[c] ? ' locked' : '')} key={c}>
              <div className="slothead"><b>{c}</b><button onClick={() => setLocked({ ...locked, [c]: !locked[c] })} aria-pressed={Boolean(locked[c])}>{locked[c] ? 'Kept ✓' : 'Keep'}</button></div>
              {p ? <>
                <Photo p={p} w={500} />
                <div className="arrows"><button onClick={() => step(c, -1)} aria-label={'Previous ' + c}>←</button><span>{p.name}<br />{rupees(p.price)}</span><button onClick={() => step(c, 1)} aria-label={'Next ' + c}>→</button></div>
                <select aria-label={c + ' finish'} value={sizeOf(p)} onChange={(e) => setSizes({ ...sizes, [c]: e.target.value })}>
                  {p.sizes.length > 1 && <option value="">Choose finish</option>}
                  {p.sizes.map((s) => <option key={s}>{s}</option>)}
                </select>
              </> : <p>Sold out</p>}
            </div>
          )
        })}
      </div>
      <div className="fitbar">
        <div><span className="strike">{rupees(t.subtotal)}</span><strong>{rupees(t.subtotal - t.fit)}</strong>{t.fit > 0 && <em>You save {rupees(t.fit)}</em>}</div>
        <div className="actions"><button className="btn line" onClick={shuffle}>Suggest a room</button><button className="btn" onClick={addFit}>Add room to cart</button></div>
      </div>
    </section>
  )
}
