import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { img, rupees } from '../lib/pricing.js'

export function Photo({ p, w = 800 }) {
  return <div className="photo"><img src={img(p.image_url, w)} alt={p.name} loading="lazy" onError={(e) => (e.target.style.opacity = 0)} /></div>
}

// Fades its content in when it scrolls into view
export function Reveal({ children, className = '' }) {
  const ref = useRef()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.08 })
    o.observe(ref.current)
    return () => o.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`}>{children}</div>
}

// 3D tilt that follows the pointer
const tilt = (e) => {
  if (e.pointerType !== 'mouse') return
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
  e.currentTarget.style.cssText = `--rx:${(0.5 - y) * 10}deg;--ry:${(x - 0.5) * 10}deg;--gx:${x * 100}%;--gy:${y * 100}%`
}

export function Card({ p }) {
  const { wishlist, toggleWish } = useStore()
  const saved = wishlist.includes(p.id)
  return (
    <article className="card">
      <div className="tilt" onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.style.cssText = '')}>
        <Link to={'/product/' + p.id}><Photo p={p} w={600} /></Link>
        <button className="heart" onClick={() => toggleWish(p.id)} aria-label={(saved ? 'Unsave ' : 'Save ') + p.name}>{saved ? '♥' : '♡'}</button>
        {p.stock < 1 ? <span className="tag">Sold out</span> : p.stock <= 5 && <span className="tag">Only {p.stock} left</span>}
      </div>
      <Link to={'/product/' + p.id} className="meta"><h3>{p.name}</h3><span>{rupees(p.price)}</span></Link>
    </article>
  )
}

export function Empty({ title, text, to = '/shop', label = 'View the collection' }) {
  return <section className="wrap center"><h1>{title}</h1><p>{text}</p><Link className="btn" to={to}>{label}</Link></section>
}

export function Totals({ t }) {
  return (
    <div className="totals">
      <div><span>Subtotal</span><span>{rupees(t.subtotal)}</span></div>
      {t.discount > 0 && <div className="save"><span>Savings</span><span>−{rupees(t.discount)}</span></div>}
      <div><span>Delivery</span><span>{t.shipping ? rupees(t.shipping) : 'Free'}</span></div>
      <div className="grand"><span>Total</span><span>{rupees(t.total)}</span></div>
    </div>
  )
}
