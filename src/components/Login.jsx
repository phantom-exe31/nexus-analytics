import { useState } from 'react'
import { supabase } from '../lib/supabase.js'

export default function Login({ onDemo }) {
  const [mode, setMode] = useState('in')
  const [f, setF] = useState({ email: '', password: '' })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setMsg('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return setMsg('Enter a valid email.')
    if (f.password.length < 8) return setMsg('Password must be at least 8 characters.')
    setBusy(true)
    const { error } = mode === 'in' ? await supabase.auth.signInWithPassword(f) : await supabase.auth.signUp(f)
    setBusy(false)
    if (error) setMsg(error.message)
    else if (mode === 'up') setMsg('Account created. Check your email if confirmation is required, then sign in.')
  }

  const input = 'mt-1 w-full rounded-lg border border-white/10 bg-slate px-4 py-2.5'
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-6">
      <h1 className="text-3xl font-bold">Nexus<span className="text-electric"> Analytics</span></h1>
      <p className="mt-2 text-muted">Sales, customers and product performance in one place.</p>
      {supabase ? (
        <form onSubmit={submit} noValidate className="mt-8 space-y-4">
          <label className="block text-sm">Email<input type="email" className={input} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></label>
          <label className="block text-sm">Password<input type="password" className={input} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete={mode === 'in' ? 'current-password' : 'new-password'} /></label>
          {msg && <p className="text-sm text-ice" role="alert">{msg}</p>}
          <button disabled={busy} className="w-full rounded-lg bg-electric py-3 font-medium text-white disabled:opacity-60">{mode === 'in' ? 'Sign in' : 'Create account'}</button>
          <button type="button" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setMsg('') }} className="w-full text-sm text-muted hover:text-cloud">
            {mode === 'in' ? 'Need an account? Sign up' : 'Have an account? Sign in'}
          </button>
        </form>
      ) : (
        <div className="mt-8 rounded-xl border border-white/10 bg-slate p-5">
          <p className="text-sm text-muted">Demo mode: no database is connected, so this uses generated sample data. Nothing is stored.</p>
          <button onClick={onDemo} className="mt-4 w-full rounded-lg bg-electric py-3 font-medium text-white">Enter demo dashboard</button>
        </div>
      )}
    </main>
  )
}
