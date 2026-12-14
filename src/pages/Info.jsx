import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useStore } from '../context/Store.jsx'
import { Empty } from '../components/ui.jsx'

export function About() {
  const { notify } = useStore()
  const [sent, setSent] = useState(false)
  const send = async (e) => {
    e.preventDefault()
    const form = e.target
    if (!supabase) return notify('Messages work after the database is connected')
    const { error } = await supabase.from('messages').insert(Object.fromEntries(new FormData(form)))
    if (error) return notify('Could not send. Please try again.')
    form.reset(); setSent(true)
  }
  return (
    <section className="wrap split">
      <div>
        <h1>About Teak & Tale</h1>
        <p>Teak & Tale brings together a small, considered collection of furniture and lighting for homes that value calm and quality. It is a fictional brand created for a college project.</p>
        {/* EDIT: put the real business details here */}
        <p><b>Business name:</b> [Registered business name]<br /><b>Address:</b> [Business address]<br /><b>Email:</b> [support email]<br /><b>Phone:</b> [phone number]</p>
      </div>
      <form className="box" onSubmit={send}>
        <label>Name<input name="name" required maxLength="80" /></label>
        <label>Email<input name="email" type="email" required maxLength="120" /></label>
        <label>Message<textarea name="body" rows="5" required maxLength="1000" /></label>
        <button className="btn">Send</button>
        {sent && <p role="status">Got it. We will reply by email.</p>}
      </form>
    </section>
  )
}

// EDIT: these are starting drafts. Make them match how the business really works before going live.
const policies = {
  shipping: ['Shipping policy', 'Orders are dispatched within [2] working days and usually arrive in [2 to 4] weeks within India.', 'Delivery is free on orders of ₹25,000 and above. Otherwise it is ₹999.'],
  returns: ['Returns and refunds', 'Unused furniture in its original condition can be returned within [7] days of delivery.', 'Approved refunds go back to the original payment method within [5 to 7] working days.', 'To cancel or return, write to [support email] with your order number.'],
  privacy: ['Privacy policy', 'We collect your name, email, phone number and delivery address to fulfil orders.', 'Payments are handled by Razorpay. We never see or store your card or UPI details.', 'We do not sell your data. Ask [support email] to delete your account.'],
  terms: ['Terms of use', 'Prices are in Indian Rupees and include applicable taxes.', 'An order is confirmed only after payment is received. We may cancel and refund an order if an item is out of stock.', 'These terms are governed by the laws of India.'],
}

export function Policy() {
  const p = policies[useParams().page]
  if (!p) return <Empty title="Not found" text="No such policy." />
  return <section className="wrap narrow"><h1>{p[0]}</h1>{p.slice(1).map((t) => <p key={t}>{t}</p>)}</section>
}
