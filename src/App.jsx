import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase.js'
import { generateSample } from './lib/sample.js'
import Login from './components/Login.jsx'
import Dashboard from './components/Dashboard.jsx'

async function loadFromSupabase() {
  const [p, c, o] = await Promise.all([
    supabase.from('products').select('*'),
    supabase.from('customers').select('*'),
    supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(1000),
  ])
  const err = p.error || c.error || o.error
  if (err) throw err
  return { products: p.data, customers: c.data, orders: o.data }
}

export default function App() {
  const [session, setSession] = useState(null) // Supabase session or { demo: true }
  const [ready, setReady] = useState(!supabase)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setData(null); return }
    if (session.demo) { setData(generateSample()); return }
    loadFromSupabase().then(setData).catch((e) => setError(e.message || 'Could not load data.'))
  }, [session])

  const signOut = () => (session?.demo ? setSession(null) : supabase.auth.signOut())

  if (!ready) return <p className="p-8 text-muted">Loading…</p>
  if (!session) return <Login onDemo={() => setSession({ demo: true })} />
  if (error) return <p className="p-8 text-red-400" role="alert">{error}</p>
  if (!data) return <p className="p-8 text-muted">Loading data…</p>
  return <Dashboard data={data} demo={!!session.demo} onSignOut={signOut} />
}
