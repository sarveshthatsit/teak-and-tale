import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const secretKey = () => JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey())
    const token = req.headers.get('Authorization')?.replace('Bearer ', '') ?? ''
    const { data: { user } } = await db.auth.getUser(token)
    if (!user) return reply({ error: 'Please sign in again.' }, 401)

    const { items, address, coupon } = await req.json()
    if (!Array.isArray(items) || !items.length || items.length > 30) return reply({ error: 'Your bag is not valid.' }, 400)
    const a: Record<string, string> = {}
    for (const k of ['name', 'phone', 'line', 'city', 'state', 'pin']) {
      a[k] = String(address?.[k] ?? '').trim().slice(0, 300)
      if (!a[k]) return reply({ error: 'Please fill in the whole address.' }, 400)
    }
    if (!/^[6-9]\d{9}$/.test(a.phone) || !/^[1-9]\d{5}$/.test(a.pin)) return reply({ error: 'Check the mobile number and PIN code.' }, 400)

    // Prices come from the database, never from the browser
    const { data: products, error } = await db.from('products').select('*').in('id', items.map((i) => i.id)).eq('active', true)
    if (error) throw error
    const wanted: Record<number, number> = {}
    const lines = []
    for (const i of items) {
      const p = products.find((x) => x.id === i.id)
      if (!p || !p.sizes.includes(i.size) || !Number.isInteger(i.qty) || i.qty < 1 || i.qty > 5) return reply({ error: 'An item in your bag is no longer available.' }, 400)
      wanted[p.id] = (wanted[p.id] ?? 0) + i.qty
      if (wanted[p.id] > p.stock) return reply({ error: `Only ${p.stock} of ${p.name} left.` }, 409)
      lines.push({ product_id: p.id, name: p.name, size: i.size, price: p.price, qty: i.qty, category: p.category })
    }

    let percent = 0
    if (coupon) {
      const { data } = await db.from('coupons').select('percent').eq('code', String(coupon).toUpperCase()).eq('active', true).maybeSingle()
      if (!data) return reply({ error: 'That coupon is no longer valid.' }, 400)
      percent = data.percent
    }
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
    const groups = ['Sofas', 'Chairs', 'Tables', 'Lighting'].map((c) => lines.filter((l) => l.category === c).map((l) => l.price))
    const fit = groups.every((g) => g.length) ? Math.round(groups.reduce((s, g) => s + Math.max(...g), 0) * 0.08) : 0
    const discount = fit + Math.round(((subtotal - fit) * percent) / 100)
    const shipping = subtotal >= 25000 ? 0 : 999
    const total = subtotal - discount + shipping

    const number = 'HL' + crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()
    const key = Deno.env.get('RAZORPAY_KEY_ID')!
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + btoa(`${key}:${Deno.env.get('RAZORPAY_KEY_SECRET')}`), 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: total * 100, currency: 'INR', receipt: number }),
    })
    const rzp = await res.json()
    if (!res.ok) { console.error(rzp); return reply({ error: 'The payment service rejected the request.' }, 502) }

    const { data: order, error: e1 } = await db.from('orders')
      .insert({ number, user_id: user.id, subtotal, discount, shipping, total, address: a, razorpay_order_id: rzp.id }).select('id').single()
    if (e1) throw e1
    const { error: e2 } = await db.from('order_items').insert(lines.map(({ category, ...l }) => ({ ...l, order_id: order.id })))
    if (e2) throw e2

    return reply({ key, rzpOrderId: rzp.id, amount: total * 100, number })
  } catch (err) {
    console.error(err)
    return reply({ error: 'Something went wrong. You have not been charged.' }, 500)
  }
})
