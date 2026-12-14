import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { seed } from '../lib/seed.js'
import { price } from '../lib/pricing.js'

const Store = createContext()
export const useStore = () => useContext(Store)

function useSaved(key, fallback) {
  const [value, setValue] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
  })
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)) }, [key, value])
  return [value, setValue]
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(supabase ? [] : seed)
  const [loading, setLoading] = useState(Boolean(supabase))
  const [error, setError] = useState('')
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [isAdmin, setIsAdmin] = useState(false)
  const [recovering, setRecovering] = useState(false)
  const [cart, setCart] = useSaved('teaktale-cart', []) // [{ id, size, qty }]
  const [wishlist, setWishlist] = useSaved('teaktale-wishlist', [])
  const [coupon, setCoupon] = useSaved('teaktale-coupon', null) // { code, percent }
  const [toast, setToast] = useState('')

  const loadProducts = useCallback(async () => {
    if (!supabase) return
    const { data, error } = await supabase.from('products').select('*').order('id')
    setError(error ? 'Could not load products. Please refresh.' : '')
    setProducts(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      setUser(session?.user ?? null)
      setAuthReady(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => { loadProducts() }, [loadProducts, user?.id])

  useEffect(() => {
    setIsAdmin(false)
    if (user) supabase.from('admins').select('user_id').maybeSingle().then(({ data }) => setIsAdmin(Boolean(data)))
  }, [user?.id])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2400)
    return () => clearTimeout(t)
  }, [toast])

  const lines = cart
    .map((c) => ({ ...products.find((p) => p.id === c.id), size: c.size, qty: c.qty }))
    .filter((l) => l.name && l.active)
  const count = lines.reduce((s, l) => s + l.qty, 0)
  const totals = price(lines, coupon?.percent)
  const same = (a, id, size) => a.id === id && a.size === size

  const add = (id, size, quiet) => {
    setCart((c) => c.some((x) => same(x, id, size))
      ? c.map((x) => (same(x, id, size) ? { ...x, qty: Math.min(5, x.qty + 1) } : x))
      : [...c, { id, size, qty: 1 }])
    if (!quiet) setToast('Added to your cart')
  }
  const setQty = (id, size, qty) => setCart((c) => c.map((x) => (same(x, id, size) ? { ...x, qty: Math.max(1, Math.min(5, qty)) } : x)))
  const remove = (id, size) => setCart((c) => c.filter((x) => !same(x, id, size)))
  const clearCart = () => { setCart([]); setCoupon(null) }
  const toggleWish = (id) => setWishlist((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]))

  const applyCoupon = async (code) => {
    if (!supabase) return 'Coupons work after the database is connected.'
    const { data } = await supabase.rpc('check_coupon', { p_code: code })
    if (!data) return 'That code is not valid.'
    setCoupon({ code: code.trim().toUpperCase(), percent: data })
    return ''
  }

  return (
    <Store.Provider value={{ products, loading, error, loadProducts, user, authReady, isAdmin, recovering, setRecovering,
      lines, count, totals, coupon, setCoupon, applyCoupon, add, setQty, remove, clearCart, wishlist, toggleWish, notify: setToast }}>
      {children}
      <div className={'toast' + (toast ? ' show' : '')} role="status">{toast}</div>
    </Store.Provider>
  )
}
