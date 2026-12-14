import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const secretKey = () => JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

async function hmac(text: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: signature } = await req.json()
    const expected = await hmac(`${order}|${payment}`, Deno.env.get('RAZORPAY_KEY_SECRET')!)
    if (!order || !payment || signature !== expected) return reply({ error: 'Payment could not be verified.' }, 400)
    const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey())
    const { data, error } = await db.rpc('mark_paid', { p_rzp_order: order, p_payment: payment })
    if (error) throw error
    return reply({ number: data })
  } catch (err) {
    console.error(err)
    return reply({ error: 'We could not confirm the order yet.' }, 500)
  }
})
