import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { rupees } from '../lib/pricing.js'
import { Card, Empty, Photo } from '../components/ui.jsx'

function Details({ p }) {
  const { products, add, wishlist, toggleWish } = useStore()
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : '')
  const [warn, setWarn] = useState(false)
  const pairs = ['Sofas', 'Chairs', 'Tables', 'Lighting'].filter((c) => c !== p.category)
    .map((c) => products.find((x) => x.active && x.category === c && x.vibes.some((v) => p.vibes.includes(v)))).filter(Boolean)

  return (
    <section className="wrap">
      <div className="detail">
        <div className="sticky"><Photo p={p} w={1400} /></div>
        <div>
          <Link to={'/shop?category=' + p.category} className="kicker">{p.category}</Link>
          <h1>{p.name}</h1>
          <p className="price">{rupees(p.price)}</p>
          <p>{p.description}</p>
          <div className="sizes" role="group" aria-label="Finish">
            {p.sizes.map((s) => <button key={s} className={s === size ? 'on' : ''} onClick={() => { setSize(s); setWarn(false) }}>{s}</button>)}
          </div>
          {warn && <p role="alert">Please choose a finish first.</p>}
          <div className="actions">
            <button className="btn" disabled={p.stock < 1} onClick={() => (size ? add(p.id, size) : setWarn(true))}>{p.stock < 1 ? 'Sold out' : 'Add to cart'}</button>
            <button className="btn line" onClick={() => toggleWish(p.id)}>{wishlist.includes(p.id) ? '♥ Saved' : '♡ Save'}</button>
          </div>
          <details open><summary>Delivery</summary><p>Free over ₹25,000, otherwise ₹999. <Link to="/policy/shipping">Shipping policy</Link></p></details>
          <details><summary>Returns</summary><p>See our <Link to="/policy/returns">returns policy</Link>.</p></details>
        </div>
      </div>
      <h2>Pairs beautifully with</h2>
      <div className="grid">{pairs.map((x) => <Card key={x.id} p={x} />)}</div>
    </section>
  )
}

export default function Product() {
  const { id } = useParams()
  const { products } = useStore()
  const p = products.find((x) => x.id === Number(id) && x.active)
  return p ? <Details key={p.id} p={p} /> : <Empty title="Gone" text="This piece is not available." />
}
