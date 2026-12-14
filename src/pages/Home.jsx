import { Link } from 'react-router-dom'
import { useStore } from '../context/Store.jsx'
import { categories, img } from '../lib/pricing.js'
import { Card, Photo, Reveal } from '../components/ui.jsx'

export default function Home() {
  const { products } = useStore()
  const live = products.filter((p) => p.active)
  const hero = 'https://images.unsplash.com/photo-1713602597931-92743f61a443'

  return (
    <>
      <section className="hero" style={{ backgroundImage: `linear-gradient(90deg, #1d1712b8, #1d171220), url(${img(hero, 1800)})` }}>
        <div>
          <p className="kicker">The Winter Collection</p>
          <h1>Furniture made to be lived with.</h1>
          <p>Honest materials, quiet forms and pieces that only get better with time.</p>
          <div className="actions">
            <Link to="/shop" className="btn light">Explore the collection</Link>
            <Link to="/room-planner" className="btn ghost">Plan your room</Link>
          </div>
        </div>
      </section>

      <div className="promises">
        <div><b>Solid craftsmanship</b><span>Built for everyday use</span></div>
        <div><b>Free delivery</b><span>On orders over ₹25,000</span></div>
        <div><b>Complete the room</b><span>Save 8% across four categories</span></div>
      </div>

      <Reveal className="wrap">
        <h2 className="center">Shop by category</h2>
        <div className="tiles">
          {categories.map((c) => {
            const p = live.find((x) => x.category === c)
            return p && <Link key={c} to={'/shop?category=' + c} className="tile"><Photo p={p} w={700} /><b>{c}</b></Link>
          })}
        </div>
      </Reveal>

      <Reveal className="wrap">
        <h2 className="center">Signature pieces</h2>
        <div className="grid">{live.filter((p) => [1, 4, 6, 10].includes(p.id)).map((p) => <Card key={p.id} p={p} />)}</div>
      </Reveal>

      <Reveal className="wrap duo">
        <Link to="/room-planner" className="panel dark"><h2>Room Planner</h2><p>Place a sofa, chair, table and lamp side by side, and see your total as you choose.</p><b>Start planning →</b></Link>
        <Link to="/style-finder" className="panel sand"><h2>Style Finder</h2><p>Answer three short questions and we will suggest pieces that suit your home.</p><b>Find your style →</b></Link>
      </Reveal>
    </>
  )
}
