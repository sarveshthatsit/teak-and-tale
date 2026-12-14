// Starter catalogue. It fills the database, and is shown on its own before the database is connected.
const u = (id) => `https://images.unsplash.com/photo-${id}`
const p = (id, name, category, price, photo, sizes, vibes, description) =>
  ({ id, name, category, price, image_url: u(photo), sizes, vibes, description, stock: 8, active: true })

const fabric = ['Oat', 'Stone', 'Olive'], wood = ['Natural teak', 'Walnut']

export const seed = [
  p(1, 'Aranya Three-Seater', 'Sofas', 54900, '1653972233229-1b8c042d6d8e', fabric, ['minimal', 'modern'], 'A low, clean sofa with deep seats for long evenings.'),
  p(2, 'Malabar Sofa', 'Sofas', 62900, '1699976102698-47feeeb07074', fabric, ['warm', 'classic'], 'Generous cushions and a relaxed, mid-century shape.'),
  p(3, 'Nilgiri Lounge Sofa', 'Sofas', 48900, '1605554495565-09d1b51c7b76', fabric, ['modern', 'warm'], 'A compact sofa that suits city living rooms.'),
  p(4, 'Kaveri Armchair', 'Chairs', 16900, '1616593969747-4797dc75033e', wood, ['minimal', 'modern'], 'A solid wood armchair with an easy, open frame.'),
  p(5, 'Heritage Armchair', 'Chairs', 18900, '1484935494280-c21fdf67d5cc', wood, ['classic', 'warm'], 'A reading chair with a timeless profile.'),
  p(6, 'Sahyadri Dining Set', 'Tables', 42900, '1620207370579-ae2276efbdbe', wood, ['classic', 'warm'], 'A dining table and chairs made for unhurried meals.'),
  p(7, 'Ink Coffee Table', 'Tables', 12900, '1609766857120-0183863c7971', ['Charcoal', 'Walnut'], ['modern', 'minimal'], 'A dark, low table that grounds a light room.'),
  p(8, 'Oval Dining Table', 'Tables', 29900, '1568842361248-f22be693dc03', wood, ['minimal', 'classic'], 'Soft curves and room for everyone.'),
  p(9, 'Halo Bedside Lamp', 'Lighting', 4200, '1618941027499-790b098c04b3', ['Brass'], ['modern', 'warm'], 'A metallic lamp that warms the bedside.'),
  p(10, 'Atelier Reading Lamp', 'Lighting', 3650, '1682310916699-d9c6b360199d', ['Antique gold'], ['classic', 'warm'], 'Golden light for a book and a quiet hour.'),
  p(11, 'Verde Table Lamp', 'Lighting', 3900, '1592195985871-2d326ada5d51', ['Green'], ['minimal', 'classic'], 'A touch of green with a soft white shade.'),
]
