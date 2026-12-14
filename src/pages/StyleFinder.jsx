import { useState } from 'react'
import { useStore } from '../context/Store.jsx'
import { categories } from '../lib/pricing.js'
import { Card } from '../components/ui.jsx'

const questions = [
  ['What should your home feel like?', [['Calm and uncluttered', 'minimal'], ['Warm and welcoming', 'warm'], ['Current and sharp', 'modern'], ['Timeless', 'classic']]],
  ['Pick a weekend', [['A quiet morning with coffee', 'minimal'], ['Family over for dinner', 'warm'], ['Friends and music', 'modern'], ['A long book', 'classic']]],
  ['Which material draws you in?', [['Plain linen', 'minimal'], ['Rich teak', 'warm'], ['Dark metal and wood', 'modern'], ['Polished brass', 'classic']]],
]
const names = { minimal: 'Quiet Minimal', warm: 'Warm Heritage', modern: 'Modern Edge', classic: 'Timeless Classic' }

export default function StyleFinder() {
  const { products } = useStore()
  const [answers, setAnswers] = useState([])
  const step = answers.length

  if (step < questions.length) {
    const [q, options] = questions[step]
    return (
      <section className="wrap center quiz">
        <p className="kicker">Style Finder · {step + 1} of 3</p>
        <h1>{q}</h1>
        <div className="answers">{options.map(([label, v]) => <button key={label} onClick={() => setAnswers([...answers, v])}>{label}</button>)}</div>
      </section>
    )
  }
  const score = (p) => answers.reduce((s, v) => s + (p.vibes.includes(v) ? 1 : 0), 0)
  const top = [...answers].sort((a, b) => answers.filter((x) => x === b).length - answers.filter((x) => x === a).length)[0]
  const fit = categories.map((c) => products.filter((p) => p.category === c && p.active && p.stock > 0).sort((a, b) => score(b) - score(a))[0]).filter(Boolean)
  return (
    <section className="wrap center">
      <p className="kicker">Your style</p>
      <h1>{names[top]}</h1>
      <div className="grid">{fit.map((p) => <Card key={p.id} p={p} />)}</div>
      <p><button className="btn line" onClick={() => setAnswers([])}>Start again</button></p>
    </section>
  )
}
