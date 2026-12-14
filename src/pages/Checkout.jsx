import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { supabase } from '../lib/supabase.js'
import { Empty, Totals } from '../components/ui.jsx'

const loadRazorpay = () => new Promise((resolve, reject) => {
  if (window.Razorpay) return resolve()
  const s = document.createElement('script')
  s.src = 'https://checkout.razorpay.com/v1/checkout.js'
  s.onload = resolve
  s.onerror = () => { s.remove(); reject(new Error('Could not load the payment window. Check your connection.')) }
  document.body.appendChild(s)
})

// Calls a server function and turns its error reply into a readable message
async function call(name, body) {
  const { data, error } = await supabase.functions.invoke(name, { body })
  if (!error) return data
  const reply = await error.context?.json?.().catch(() => null)
  throw new Error(reply?.error || 'The server could not be reached.')
}

export default function Checkout() {
  const { lines, totals, coupon, user, authReady, clearCart, loadProducts } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  if (!lines.length) return <Empty title="Nothing to check out" text="Your cart is empty." />
  if (!supabase) return <Empty title="Payments are off in preview" text="Connect the database and Razorpay to take payments." to="/cart" label="Back to cart" />
  if (!authReady) return <p className="wrap">Loading…</p>
  if (!user) return <Empty title="Sign in to check out" text="So you can track your order." to="/account?next=/checkout" label="Sign in" />

  const pay = async (e) => {
    e.preventDefault()
    setError(''); setBusy(true)
    const address = Object.fromEntries(new FormData(e.target))
    try {
      await loadRazorpay()
      // The server recalculates the price from the database
      const order = await call('create-order', { items: lines.map((l) => ({ id: l.id, size: l.size, qty: l.qty })), address, coupon: coupon?.code })
      const window_ = new window.Razorpay({
        key: order.key, order_id: order.rzpOrderId, amount: order.amount, currency: 'INR',
        name: 'Teak & Tale', description: 'Order ' + order.number,
        prefill: { name: address.name, email: user.email, contact: address.phone },
        theme: { color: '#2b2119' },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (response) => {
          try {
            await call('verify-payment', response)
            clearCart(); loadProducts()
            navigate('/account?paid=' + order.number)
          } catch (err) {
            setError(err.message + ' If money was deducted, do not pay again. Check your account in a few minutes.')
            setBusy(false)
          }
        },
      })
      window_.on('payment.failed', (r) => setError(r.error.description))
      window_.open()
    } catch (err) {
      setError(err.message); setBusy(false)
    }
  }

  return (
    <section className="wrap">
      <h1>Checkout</h1>
      <div className="split">
        <form className="box" onSubmit={pay}>
          <label>Full name<input name="name" required maxLength="80" autoComplete="name" /></label>
          <label>Mobile number<input name="phone" required pattern="[6-9][0-9]{9}" title="10 digit mobile number" autoComplete="tel-national" /></label>
          <label>Address<textarea name="line" required rows="3" maxLength="300" autoComplete="street-address" /></label>
          <label>City<input name="city" required maxLength="60" /></label>
          <label>State<input name="state" required maxLength="60" /></label>
          <label>PIN code<input name="pin" required pattern="[1-9][0-9]{5}" title="6 digit PIN code" /></label>
          {error && <p role="alert" className="error">{error}</p>}
          <button className="btn" disabled={busy}>{busy ? 'Please wait…' : 'Pay securely'}</button>
          <p>By paying you agree to our <Link to="/policy/terms">terms</Link>.</p>
        </form>
        <aside className="box">{lines.map((l) => <p key={l.id + l.size}>{l.name} ({l.size}) × {l.qty}</p>)}<Totals t={totals} /></aside>
      </div>
    </section>
  )
}
