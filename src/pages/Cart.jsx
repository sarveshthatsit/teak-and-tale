import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { rupees } from '../lib/pricing.js'
import { Empty, Photo, Totals } from '../components/ui.jsx'

export default function Cart() {
  const { lines, totals, setQty, remove, coupon, setCoupon, applyCoupon } = useStore()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  if (!lines.length) return <Empty title="Your cart is empty" text="Find a piece you love." />
  return (
    <section className="wrap">
      <h1>Your cart</h1>
      <div className="split">
        <div>
          {lines.map((l) => (
            <div className="line-item" key={l.id + l.size}>
              <Photo p={l} w={200} />
              <div>
                <h3>{l.name}</h3><p>{l.size} · {rupees(l.price)}</p>
                <div className="qty">
                  <button onClick={() => setQty(l.id, l.size, l.qty - 1)} disabled={l.qty <= 1} aria-label={'Decrease ' + l.name}>−</button>
                  <span>{l.qty}</span>
                  <button onClick={() => setQty(l.id, l.size, l.qty + 1)} disabled={l.qty >= 5} aria-label={'Increase ' + l.name}>+</button>
                  <button className="text" onClick={() => remove(l.id, l.size)}>Remove</button>
                </div>
              </div>
              <b>{rupees(l.price * l.qty)}</b>
            </div>
          ))}
        </div>
        <aside className="box">
          {coupon ? <p>Code {coupon.code} applied. <button className="text" onClick={() => setCoupon(null)}>Remove</button></p> : (
            <form className="couponform" onSubmit={async (e) => { e.preventDefault(); setMsg(await applyCoupon(code)) }}>
              <input aria-label="Coupon code" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} />
              <button className="btn line">Apply</button>
            </form>
          )}
          {msg && !coupon && <p role="alert">{msg}</p>}
          <Totals t={totals} />
          <Link to="/checkout" className="btn">Checkout</Link>
        </aside>
      </div>
    </section>
  )
}
