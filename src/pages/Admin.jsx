import { useEffect, useState } from 'react'
import { useStore } from '../context/Store.jsx'
import { supabase } from '../lib/supabase.js'
import { categories, rupees } from '../lib/pricing.js'
import { Empty, Photo } from '../components/ui.jsx'

const statuses = ['paid', 'packed', 'shipped', 'delivered', 'cancelled']
const blank = { name: '', category: 'Sofas', price: '', stock: 5, sizes: ['Natural teak', 'Walnut'], vibes: ['modern'], description: '', image_url: '', active: true }
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean)

function ProductForm({ start, done }) {
  const { notify, loadProducts } = useStore()
  const [busy, setBusy] = useState(false)
  const save = async (e) => {
    e.preventDefault()
    const f = new FormData(e.target)
    setBusy(true)
    let image_url = f.get('image_url').trim()
    const file = f.get('file')
    if (file.size) {
      const path = `${Date.now()}.${file.name.split('.').pop().toLowerCase()}`
      const { error } = await supabase.storage.from('products').upload(path, file)
      if (error) { setBusy(false); return notify(error.message) }
      image_url = supabase.storage.from('products').getPublicUrl(path).data.publicUrl
    }
    if (!image_url) { setBusy(false); return notify('Add a photo') }
    const row = {
      name: f.get('name'), category: f.get('category'), price: Number(f.get('price')), stock: Number(f.get('stock')),
      sizes: list(f.get('sizes')), vibes: list(f.get('vibes')), description: f.get('description'), image_url, active: f.has('active'),
    }
    const { error } = start.id ? await supabase.from('products').update(row).eq('id', start.id) : await supabase.from('products').insert(row)
    setBusy(false)
    if (error) return notify(error.message)
    notify('Product saved'); await loadProducts(); done()
  }
  return (
    <form className="box formgrid" onSubmit={save}>
      <label>Name<input name="name" defaultValue={start.name} required /></label>
      <label>Category<select name="category" defaultValue={start.category}>{categories.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label>Price (₹)<input name="price" type="number" min="1" defaultValue={start.price} required /></label>
      <label>Stock<input name="stock" type="number" min="0" defaultValue={start.stock} required /></label>
      <label>Finishes (comma separated)<input name="sizes" defaultValue={start.sizes.join(', ')} required /></label>
      <label>Styles (minimal, warm, modern, classic)<input name="vibes" defaultValue={start.vibes.join(', ')} /></label>
      <label>Upload photo<input name="file" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <label>or photo link<input name="image_url" defaultValue={start.image_url} /></label>
      <label className="wide">Description<textarea name="description" defaultValue={start.description} required /></label>
      <label className="check"><input name="active" type="checkbox" defaultChecked={start.active} /> Visible in shop</label>
      <div className="actions wide"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button><button type="button" className="btn line" onClick={done}>Cancel</button></div>
    </form>
  )
}

export default function Admin() {
  const { isAdmin, products, notify } = useStore()
  const [tab, setTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [messages, setMessages] = useState([])
  const [editing, setEditing] = useState(null)

  const load = () => {
    supabase.from('orders').select('*, order_items(*)').neq('status', 'pending').order('created_at', { ascending: false }).limit(200).then(({ data }) => setOrders(data || []))
    supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(100).then(({ data }) => setMessages(data || []))
  }
  useEffect(() => { if (isAdmin) load() }, [isAdmin])
  if (!isAdmin) return <Empty title="Staff only" text="Sign in with an admin account." to="/account" label="Sign in" />

  const setStatus = async (id, status) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', id)
    notify(error ? error.message : 'Order updated'); load()
  }
  const sales = orders.filter((o) => o.status !== 'cancelled')

  return (
    <section className="wrap">
      <h1>Dashboard</h1>
      <div className="stats">
        <div className="box"><b>{rupees(sales.reduce((s, o) => s + o.total, 0))}</b>Revenue (last 200)</div>
        <div className="box"><b>{sales.length}</b>Paid orders</div>
        <div className="box"><b>{orders.filter((o) => o.status === 'paid').length}</b>Waiting to pack</div>
        <div className="box"><b>{products.filter((p) => p.active && p.stock <= 5).length}</b>Low stock</div>
      </div>
      <div className="chips">{['orders', 'products', 'messages'].map((t) => <button key={t} className={t === tab ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === 'orders' && orders.map((o) => (
        <article className="box order" key={o.id}>
          <div className="between"><h3>{o.number} · {rupees(o.total)}</h3>
            <select aria-label="Status" value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></div>
          <p>{o.order_items.map((i) => `${i.name} (${i.size}) × ${i.qty}`).join(', ')}</p>
          <p>{o.address.name}, {o.address.phone}, {o.address.line}, {o.address.city}, {o.address.state} {o.address.pin}<br />Payment ID: {o.razorpay_payment_id}</p>
        </article>
      ))}

      {tab === 'products' && (editing ? <ProductForm key={editing.id || 'new'} start={editing} done={() => setEditing(null)} /> : <>
        <p><button className="btn" onClick={() => setEditing(blank)}>+ New product</button></p>
        {products.map((p) => (
          <div className="line-item" key={p.id}>
            <Photo p={p} w={160} />
            <div><h3>{p.name}{!p.active && ' (hidden)'}</h3><p>{p.category} · {rupees(p.price)} · stock {p.stock}</p></div>
            <button className="btn line" onClick={() => setEditing(p)}>Edit</button>
          </div>
        ))}
      </>)}

      {tab === 'messages' && messages.map((m) => <article className="box order" key={m.id}><h3>{m.name}</h3><p>{m.email}</p><p>{m.body}</p></article>)}
    </section>
  )
}
