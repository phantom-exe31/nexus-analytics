const DAY = 86400000
export const isoDay = (d) => new Date(d).toISOString().slice(0, 10)
export const daysAgo = (n) => isoDay(Date.now() - n * DAY)

export function filterOrders(orders, { from, to }) {
  const a = new Date(from + 'T00:00:00Z').getTime()
  const b = new Date(to + 'T23:59:59.999Z').getTime()
  return orders.filter((o) => { const t = new Date(o.created_at).getTime(); return t >= a && t <= b })
}

export function kpis(orders) {
  const revenue = orders.reduce((s, o) => s + Number(o.total), 0)
  return { revenue, count: orders.length, aov: orders.length ? revenue / orders.length : 0, customers: new Set(orders.map((o) => o.customer_id)).size }
}

// Daily buckets for short ranges, weekly (7-day blocks) for long ones.
export function revenueSeries(orders, { from, to }) {
  const start = new Date(from + 'T00:00:00Z').getTime()
  const span = Math.round((new Date(to + 'T00:00:00Z').getTime() - start) / DAY) + 1
  const step = span > 45 ? 7 : 1
  const buckets = Array.from({ length: Math.ceil(span / step) }, (_, i) => ({ label: isoDay(start + i * step * DAY).slice(5), revenue: 0 }))
  for (const o of orders) {
    const i = Math.floor((new Date(o.created_at).getTime() - start) / DAY / step)
    if (buckets[i]) buckets[i].revenue += Number(o.total)
  }
  return buckets
}

export function productStats(orders, products) {
  return products.map((p) => {
    const mine = orders.filter((o) => o.product_id === p.id)
    return { ...p, units: mine.reduce((s, o) => s + o.qty, 0), revenue: mine.reduce((s, o) => s + Number(o.total), 0) }
  }).sort((a, b) => b.revenue - a.revenue)
}

export function categoryStats(stats) {
  const m = {}
  for (const p of stats) m[p.category] = (m[p.category] || 0) + p.revenue
  return Object.entries(m).map(([category, revenue]) => ({ category, revenue }))
}

export function customerStats(orders, customers) {
  return customers.map((c) => {
    const mine = orders.filter((o) => o.customer_id === c.id)
    const last = mine.reduce((m, o) => (o.created_at > m ? o.created_at : m), '')
    return { ...c, orders: mine.length, spent: mine.reduce((s, o) => s + Number(o.total), 0), last: last ? isoDay(last) : '' }
  }).sort((a, b) => b.spent - a.spent)
}

export const money = (n) => '$' + Math.round(n).toLocaleString('en-US')
