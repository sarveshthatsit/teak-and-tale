import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { supabase } from '../lib/supabase.js'
import { rupees } from '../lib/pricing.js'
import { Empty } from '../components/ui.jsx'

const steps = ['paid', 'packed', 'shipped', 'delivered']

function SignIn() {
  const [mode, setMode] = useState('in') // in | up | reset
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    const { name, email, password } = Object.fromEntries(new FormData(e.target))
    setBusy(true); setMsg('')
    const back = { redirectTo: location.origin + '/account' }
    const { data, error } =
      mode === 'up' ? await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: back.redirectTo } })
      : mode === 'in' ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.resetPasswordForEmail(email, back)
    setBusy(false)
    if (error) setMsg(error.message)
    else if (mode === 'reset') setMsg('Check your email for the reset link.')
    else if (mode === 'up' && !data.session) setMsg('Check your email to confirm your account.')
  }
  return (
    <section className="wrap narrow">
      <h1>{mode === 'up' ? 'Create your account' : mode === 'in' ? 'Sign in' : 'Reset password'}</h1>
      <form className="box" onSubmit={submit}>
        {mode === 'up' && <label>Name<input name="name" required /></label>}
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        {mode !== 'reset' && <label>Password<input name="password" type="password" required minLength="8" autoComplete={mode === 'up' ? 'new-password' : 'current-password'} /></label>}
        {msg && <p role="alert">{msg}</p>}
        <button className="btn" disabled={busy}>{mode === 'up' ? 'Create account' : mode === 'in' ? 'Sign in' : 'Send link'}</button>
      </form>
      <p><button className="text" onClick={() => setMode(mode === 'up' ? 'in' : 'up')}>{mode === 'up' ? 'I already have an account' : 'Create an account'}</button>
        {mode === 'in' && <> · <button className="text" onClick={() => setMode('reset')}>Forgot password?</button></>}</p>
    </section>
  )
}

export default function Account() {
  const { user, authReady, recovering, setRecovering, notify } = useStore()
  const [orders, setOrders] = useState(null)
  const [params] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return setOrders(null)
    if (params.get('next') === '/checkout') return navigate('/checkout')
    supabase.from('orders').select('*, order_items(*)').eq('user_id', user.id).neq('status', 'pending')
      .order('created_at', { ascending: false }).then(({ data }) => setOrders(data || []))
  }, [user?.id])

  if (!supabase) return <Empty title="Accounts are off in preview" text="Connect the database to enable sign-in." />
  if (!authReady) return <p className="wrap">Loading…</p>
  if (!user) return <SignIn />

  const newPassword = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ password: new FormData(e.target).get('password') })
    notify(error ? error.message : 'Password updated')
    if (!error) setRecovering(false)
  }

  return (
    <section className="wrap">
      {recovering && <form className="box" onSubmit={newPassword}><label>New password<input name="password" type="password" minLength="8" required /></label><button className="btn">Save password</button></form>}
      {params.get('paid') && <div className="success"><h2>Payment received</h2><p>Order {params.get('paid')} is confirmed.</p></div>}
      <h1>Your orders</h1>
      <p>{user.email} · <button className="text" onClick={() => supabase.auth.signOut()}>Sign out</button></p>
      {orders === null ? <p>Loading…</p> : !orders.length ? <p>No orders yet.</p> : orders.map((o) => (
        <article className="box order" key={o.id}>
          <div className="between"><h3>{o.number}</h3><b>{rupees(o.total)}</b></div>
          <p>{new Date(o.created_at).toLocaleDateString('en-IN')} · {o.order_items.map((i) => `${i.name} (${i.size}) × ${i.qty}`).join(', ')}</p>
          {o.status === 'cancelled' ? <p>Cancelled</p> : <ol className="track">{steps.map((s, i) => <li key={s} className={i <= steps.indexOf(o.status) ? 'done' : ''}>{s}</li>)}</ol>}
        </article>
      ))}
    </section>
  )
}
