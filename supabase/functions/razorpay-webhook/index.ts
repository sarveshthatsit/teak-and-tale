// Razorpay calls this directly, so orders are confirmed even if the customer closes the browser
import { createClient } from 'npm:@supabase/supabase-js@2'

const secretKey = () => JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

async function hmac(text: string, secret: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req) => {
  const raw = await req.text()
  const secret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET')
  if (!secret || req.headers.get('x-razorpay-signature') !== (await hmac(raw, secret))) return new Response('bad signature', { status: 401 })
  const event = JSON.parse(raw)
  if (event.event === 'order.paid') {
    const db = createClient(Deno.env.get('SUPABASE_URL')!, secretKey())
    const { error } = await db.rpc('mark_paid', { p_rzp_order: event.payload.order.entity.id, p_payment: event.payload.payment.entity.id })
    if (error) { console.error(error); return new Response('retry', { status: 500 }) }
  }
  return new Response('ok')
})
