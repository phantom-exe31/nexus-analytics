// Deterministic sample data, same shape as the Supabase tables.
const PRODUCTS = [
  ['Solar Lantern', 'Home', 18], ['Phone Charger', 'Electronics', 9], ['Bluetooth Speaker', 'Electronics', 32],
  ['Cooking Oil 2L', 'Groceries', 6], ['Maize Meal 10kg', 'Groceries', 8], ['School Backpack', 'Fashion', 22],
  ['Sneakers', 'Fashion', 35], ['Water Bottle', 'Home', 7], ['Power Bank', 'Electronics', 20], ['Blanket', 'Home', 15],
]
const FIRST = ['Tendai', 'Rudo', 'Farai', 'Chipo', 'Tatenda', 'Nyasha', 'Kuda', 'Tariro', 'Blessing', 'Ruvimbo']
const LAST = ['Moyo', 'Ncube', 'Dube', 'Sibanda', 'Chikwanha', 'Mutasa', 'Banda', 'Phiri']
const CITIES = ['Harare', 'Bulawayo', 'Mutare', 'Gweru', 'Masvingo']

function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateSample(now = new Date()) {
  const r = rng(42)
  const day = 86400000
  const products = PRODUCTS.map(([name, category, price], i) => ({ id: i + 1, name, category, price }))
  const customers = Array.from({ length: 40 }, (_, i) => ({
    id: i + 1,
    name: `${FIRST[i % 10]} ${LAST[Math.floor(i / 10) % 8]}`,
    email: `customer${i + 1}@example.com`,
    city: CITIES[i % 5],
    joined_at: new Date(now - Math.floor(r() * 400) * day).toISOString().slice(0, 10),
  }))
  const orders = Array.from({ length: 600 }, (_, i) => {
    const p = products[Math.floor(r() * products.length)]
    const qty = 1 + Math.floor(r() * 3)
    const daysAgo = Math.floor((1 - Math.sqrt(r())) * 180) // more recent orders = growth trend
    return { id: i + 1, customer_id: 1 + Math.floor(r() * 40), product_id: p.id, qty, total: qty * p.price, created_at: new Date(now - daysAgo * day - Math.floor(r() * day)).toISOString() }
  })
  return { products, customers, orders }
}
