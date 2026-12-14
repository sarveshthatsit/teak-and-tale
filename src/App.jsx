import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './context/Store.jsx'
import { supabase } from './lib/supabase.js'
import Home from './pages/Home.jsx'
import Shop from './pages/Shop.jsx'
import Product from './pages/Product.jsx'
import RoomPlanner from './pages/RoomPlanner.jsx'
import StyleFinder from './pages/StyleFinder.jsx'
import Cart from './pages/Cart.jsx'
import Checkout from './pages/Checkout.jsx'
import Account from './pages/Account.jsx'
import Admin from './pages/Admin.jsx'
import { About, Policy } from './pages/Info.jsx'
import { Empty, Card } from './components/ui.jsx'

function Wishlist() {
  const { products, wishlist } = useStore()
  const list = products.filter((p) => wishlist.includes(p.id))
  if (!list.length) return <Empty title="Nothing saved yet" text="Tap the heart on anything you like." />
  return <section className="wrap"><h1>Saved</h1><div className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</div></section>
}

export default function App() {
  const { pathname } = useLocation()
  const { count, wishlist, user, isAdmin, loading, error } = useStore()
  const [open, setOpen] = useState(false)
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])

  return (
    <>
      {!supabase && <div className="preview">Preview mode: connect the database to enable accounts and payments</div>}
      <header className="nav">
        <Link to="/" className="logo">Teak <span>&</span> Tale</Link>
        <button className="menu" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        <nav className={open ? 'open' : ''}>
          <NavLink to="/shop">Shop</NavLink>
          <NavLink to="/room-planner">Room Planner</NavLink>
          <NavLink to="/style-finder">Style Finder</NavLink>
          <NavLink to="/wishlist">Saved ({wishlist.length})</NavLink>
          <NavLink to="/account">{user ? 'Account' : 'Sign in'}</NavLink>
          {isAdmin && <NavLink to="/admin">Admin</NavLink>}
          <NavLink to="/cart" className="bag">Cart ({count})</NavLink>
        </nav>
      </header>
      <main>
        {loading ? <p className="wrap">Loading the collection…</p> : error ? <Empty title="Something went wrong" text={error} /> : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="/room-planner" element={<RoomPlanner />} />
            <Route path="/style-finder" element={<StyleFinder />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/about" element={<About />} />
            <Route path="/policy/:page" element={<Policy />} />
            <Route path="*" element={<Empty title="Page not found" text="That page does not exist." />} />
          </Routes>
        )}
      </main>
      <footer>
        <p className="logo">Teak & Tale</p>
        <p>Furniture made to be lived with. A college project demonstration store.</p>
        <div className="links">
          <Link to="/about">About & Contact</Link>
          <Link to="/policy/shipping">Shipping</Link>
          <Link to="/policy/returns">Returns & refunds</Link>
          <Link to="/policy/privacy">Privacy</Link>
          <Link to="/policy/terms">Terms</Link>
        </div>
      </footer>
    </>
  )
}
