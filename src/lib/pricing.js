// Display copy of the pricing rules. The amount actually charged is recalculated on the server.
export const categories = ['Sofas', 'Chairs', 'Tables', 'Lighting']
export const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN')
export const img = (url, w = 800) => (url.includes('images.unsplash.com') ? `${url}?auto=format&fit=crop&w=${w}&q=75` : url)

export function price(lines, percent = 0) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0)
  const has = categories.map((c) => lines.filter((l) => l.category === c).map((l) => l.price))
  // Full room: 8% off one item (the dearest) from each of the four categories
  const fit = has.every((x) => x.length) ? Math.round(has.reduce((s, x) => s + Math.max(...x), 0) * 0.08) : 0
  const coupon = Math.round(((subtotal - fit) * percent) / 100)
  const shipping = !subtotal || subtotal >= 25000 ? 0 : 999
  return { subtotal, fit, coupon, discount: fit + coupon, shipping, total: subtotal - fit - coupon + shipping }
}
