import { useMemo, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { categoryStats, customerStats, daysAgo, filterOrders, isoDay, kpis, money, productStats, revenueSeries } from '../lib/analytics.js'
import { downloadCsv } from '../lib/csv.js'

const TABS = ['Overview', 'Customers', 'Products']
const PRESETS = [7, 30, 90, 180]
const axis = { stroke: '#8995a8', fontSize: 12 }
const tip = { contentStyle: { background: '#151e2e', border: '1px solid rgba(255,255,255,.1)', borderRadius: 8 }, formatter: (v) => money(v) }

const Card = ({ title, children }) => (
  <section className="rounded-xl border border-white/5 bg-slate p-5"><h3 className="mb-4 text-sm font-medium text-muted">{title}</h3>{children}</section>
)

function Table({ cols, rows }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/5 bg-slate">
      <table className="w-full text-left text-sm">
        <thead className="text-muted"><tr>{cols.map(([k, label]) => <th key={k} className="px-4 py-3 font-medium">{label}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id} className="border-t border-white/5">{cols.map(([k, , fmt]) => <td key={k} className="px-4 py-3">{fmt ? fmt(r[k]) : r[k]}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

export default function Dashboard({ data, demo, onSignOut }) {
  const [tab, setTab] = useState('Overview')
  const [range, setRange] = useState({ from: daysAgo(90), to: isoDay(Date.now()) })
  const [q, setQ] = useState('')

  const orders = useMemo(() => filterOrders(data.orders, range), [data.orders, range])
  const k = useMemo(() => kpis(orders), [orders])
  const series = useMemo(() => revenueSeries(orders, range), [orders, range])
  const prods = useMemo(() => productStats(orders, data.products), [orders, data.products])
  const cats = useMemo(() => categoryStats(prods), [prods])
  const custs = useMemo(() => customerStats(orders, data.customers), [orders, data.customers])
  const shownCusts = custs.filter((c) => (c.name + c.email + c.city).toLowerCase().includes(q.toLowerCase()))

  const exportCsv = () => {
    const name = `nexus-${tab.toLowerCase()}-${range.from}-to-${range.to}.csv`
    if (tab === 'Products') downloadCsv(name, prods.map(({ name, category, price, units, revenue }) => ({ name, category, price, units, revenue })))
    else if (tab === 'Customers') downloadCsv(name, shownCusts.map(({ name, email, city, orders, spent, last }) => ({ name, email, city, orders, spent, last_order: last })))
    else downloadCsv(name, orders.map((o) => ({ order_id: o.id, date: isoDay(o.created_at), customer: data.customers.find((c) => c.id === o.customer_id)?.name, product: data.products.find((p) => p.id === o.product_id)?.name, qty: o.qty, total: o.total })))
  }

  const setPreset = (n) => setRange({ from: daysAgo(n), to: isoDay(Date.now()) })
  const inp = 'rounded-lg border border-white/10 bg-slate px-3 py-1.5 text-sm'
  const kpiItems = [['Revenue', money(k.revenue)], ['Orders', k.count.toLocaleString()], ['Avg order value', money(k.aov)], ['Active customers', k.customers]]

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Nexus<span className="text-electric"> Analytics</span></h1>
        <div className="flex items-center gap-3 text-sm">
          {demo && <span className="rounded-full bg-electric/15 px-3 py-1 text-ice">Demo data</span>}
          <button onClick={onSignOut} className="text-muted hover:text-cloud">{demo ? 'Exit demo' : 'Sign out'}</button>
        </div>
      </header>

      <nav className="mt-6 flex flex-wrap items-center gap-2" aria-label="Views">
        {TABS.map((t) => <button key={t} onClick={() => setTab(t)} aria-pressed={tab === t} className={`rounded-lg px-4 py-1.5 text-sm ${tab === t ? 'bg-electric text-white' : 'text-muted hover:text-cloud'}`}>{t}</button>)}
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {PRESETS.map((n) => <button key={n} onClick={() => setPreset(n)} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-muted hover:text-cloud">{n}d</button>)}
        <input type="date" aria-label="From date" className={inp} value={range.from} max={range.to} onChange={(e) => e.target.value && setRange({ ...range, from: e.target.value })} />
        <input type="date" aria-label="To date" className={inp} value={range.to} min={range.from} onChange={(e) => e.target.value && setRange({ ...range, to: e.target.value })} />
        <button onClick={exportCsv} className="ml-auto rounded-lg border border-electric px-4 py-1.5 text-sm text-ice hover:bg-electric/10">Export CSV</button>
      </div>

      {tab === 'Overview' && (
        <div className="mt-6 space-y-5">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpiItems.map(([l, v]) => <div key={l} className="rounded-xl border border-white/5 bg-slate p-5"><p className="text-sm text-muted">{l}</p><p className="mt-2 font-heading text-2xl font-bold">{v}</p></div>)}
          </div>
          <Card title="Revenue over time">
            <div className="h-64"><ResponsiveContainer><AreaChart data={series}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="label" {...axis} /><YAxis {...axis} tickFormatter={money} width={60} /><Tooltip {...tip} /><Area dataKey="revenue" stroke="#377dff" fill="#377dff" fillOpacity={0.2} /></AreaChart></ResponsiveContainer></div>
          </Card>
          <Card title="Revenue by category">
            <div className="h-56"><ResponsiveContainer><BarChart data={cats}><CartesianGrid stroke="rgba(255,255,255,.06)" vertical={false} /><XAxis dataKey="category" {...axis} /><YAxis {...axis} tickFormatter={money} width={60} /><Tooltip {...tip} /><Bar dataKey="revenue" fill="#8ab4ff" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
          </Card>
        </div>
      )}

      {tab === 'Customers' && (
        <div className="mt-6 space-y-4">
          <input className={inp + ' w-full sm:w-72'} placeholder="Search name, email or city" aria-label="Search customers" value={q} onChange={(e) => setQ(e.target.value)} />
          <Table rows={shownCusts} cols={[['name', 'Name'], ['city', 'City'], ['orders', 'Orders'], ['spent', 'Spent', money], ['last', 'Last order']]} />
        </div>
      )}

      {tab === 'Products' && (
        <div className="mt-6 space-y-5">
          <Card title="Revenue by product">
            <div className="h-72"><ResponsiveContainer><BarChart data={prods} layout="vertical" margin={{ left: 40 }}><CartesianGrid stroke="rgba(255,255,255,.06)" horizontal={false} /><XAxis type="number" {...axis} tickFormatter={money} /><YAxis type="category" dataKey="name" {...axis} width={120} /><Tooltip {...tip} /><Bar dataKey="revenue" fill="#377dff" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer></div>
          </Card>
          <Table rows={prods} cols={[['name', 'Product'], ['category', 'Category'], ['price', 'Price', money], ['units', 'Units sold'], ['revenue', 'Revenue', money]]} />
        </div>
      )}
      <p className="mt-8 text-center text-xs text-muted">{orders.length === 0 ? 'No orders in this date range.' : `${orders.length} orders in range`}</p>
    </div>
  )
}
