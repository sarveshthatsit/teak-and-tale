import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { categories } from '../lib/pricing.js'
import { Card } from '../components/ui.jsx'

export default function Shop() {
  const { products } = useStore()
  const [params, setParams] = useSearchParams()
  const cat = params.get('category') || 'All'
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('new')
  const list = products
    .filter((p) => p.active && (cat === 'All' || p.category === cat))
    .filter((p) => `${p.name} ${p.description} ${p.vibes.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : a.id - b.id))

  return (
    <section className="wrap">
      <h1>The collection</h1>
      <div className="bar">
        <div className="chips">
          {['All', ...categories].map((c) => <button key={c} className={c === cat ? 'on' : ''} onClick={() => setParams(c === 'All' ? {} : { category: c })}>{c}</button>)}
        </div>
        <input type="search" aria-label="Search" placeholder="Search name or style" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="grid">{list.map((p) => <Card key={p.id} p={p} />)}</div>
      {!list.length && <p>Nothing matches that search.</p>}
    </section>
  )
}
