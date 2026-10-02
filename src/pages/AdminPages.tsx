import { ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, LockKeyhole, ShieldCheck, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { SiteHeader } from '../components/SiteHeader'
import { auth } from '../lib/auth'
import '../styles/admin.css'

export function AdminSetupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [seedPassword, setSeedPassword] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [complete, setComplete] = useState(false)
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setError('')
    if (password !== confirmPassword) { setError('Passwords do not match.'); return }
    setLoading(true)
    try {
      const response = await fetch('/api/auth/admin-setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password, seedPassword }) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.message || 'Unable to set up the administrator account.')
      setComplete(true)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to set up the administrator account.') } finally { setLoading(false) }
  }
  return <><SiteHeader active="" /><main className="admin-setup"><section className="admin-intro"><span className="eyebrow"><ShieldCheck size={14} /> System administration</span><h1>Set up the <span>Workify control centre.</span></h1><p>This protected, one-time step creates the system administrator who can then use the same normal login experience as everyone else.</p><div className="admin-intro-points"><span><LockKeyhole size={17} /> Seed password required</span><span><BadgeCheck size={17} /> One admin setup only</span><span><UsersRound size={17} /> Separate from client & worker accounts</span></div></section><section className="admin-card">{complete ? <div className="admin-success"><CheckCircle2 size={42} /><h2>Admin account created</h2><p>Your administrator status is saved. Use your email and new password on the normal login page.</p><a className="button" href="/login">Go to login <ArrowRight size={16} /></a></div> : <><div className="admin-card-heading"><span className="admin-icon"><LockKeyhole size={21} /></span><div><h2>Administrator setup</h2><p>Enter the seed password, then create your secure admin login.</p></div></div><form onSubmit={submit}><label>Administrator name<input required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} placeholder="Full name" /></label><label>Administrator email<input required type="email" maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="admin@example.com" /></label><label>Seed password<input required type="password" value={seedPassword} onChange={event => setSeedPassword(event.target.value)} placeholder="Known only to the system owner" /></label><label>New admin password<input required type="password" minLength={8} maxLength={128} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" /></label><label>Confirm new password<input required type="password" minLength={8} maxLength={128} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Repeat your new password" /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" disabled={loading} type="submit">{loading ? 'Setting up…' : 'Create administrator account'} <ArrowRight size={17} /></button></form></>}</section></main></>
}

export function AdminDashboard() {
  const user = auth.get()?.user
  const logout = () => { auth.clear(); window.location.assign('/') }
  return <main className="admin-dashboard"><section className="admin-dashboard-top"><div><span className="eyebrow"><ShieldCheck size={14} /> System administrator</span><h1>Welcome, {user?.name?.split(' ')[0] || 'Admin'}.</h1><p>System overview for the Workify marketplace.</p></div><button onClick={logout}>Log out</button></section><section className="admin-metrics"><article><UsersRound /><small>Total members</small><b>1,286</b><span>Workers and clients</span></article><article><BriefcaseBusiness /><small>Open opportunities</small><b>46</b><span>Across 8 skill categories</span></article><article><BadgeCheck /><small>Verified accounts</small><b>94%</b><span>Platform health is strong</span></article></section><section className="admin-overview"><article><h2>Today’s activity</h2><div><b>18</b><span>new worker accounts</span></div><div><b>6</b><span>new client accounts</span></div><div><b>12</b><span>new job posts</span></div></article><article><h2>Account roles</h2><p>Workers <b>72%</b></p><i><em /></i><p>Clients <b>27%</b></p><i className="client-role"><em /></i><p>System admin <b>1%</b></p></article></section></main>
}
