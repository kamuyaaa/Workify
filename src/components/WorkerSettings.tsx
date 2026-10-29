import { BellRing, CheckCircle2, CreditCard, Eye, EyeOff, Save, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { auth } from '../lib/auth'

type SettingsProfile = {
  headline?: string | null
  location?: string | null
  bio?: string | null
  profileVisible: boolean
  messageAlerts: boolean
  applicationAlerts: boolean
  payoutMethod?: string | null
  payoutPhone?: string | null
}
type User = { name: string; email: string; persona?: string | null }
type Tab = 'account' | 'notifications' | 'visibility' | 'payments'

async function request(path: string, options: RequestInit = {}) {
  const session = auth.get()
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.token ?? ''}`, ...options.headers } })
  const raw = await response.text()
  const body = raw ? JSON.parse(raw) : {}
  if (!response.ok) throw new Error(body.message || 'Unable to save your settings.')
  return body
}

export function WorkerSettings() {
  const [tab, setTab] = useState<Tab>('account')
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<SettingsProfile | null>(null)
  const [form, setForm] = useState({ name: '', headline: '', location: '', bio: '', profileVisible: true, messageAlerts: true, applicationAlerts: true, payoutMethod: '', payoutPhone: '' })
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    request('/api/worker/profile').then(body => {
      setUser(body.user)
      setProfile(body.profile)
      setForm({
        name: body.user.name,
        headline: body.profile.headline ?? '',
        location: body.profile.location ?? '',
        bio: body.profile.bio ?? '',
        profileVisible: body.profile.profileVisible,
        messageAlerts: body.profile.messageAlerts,
        applicationAlerts: body.profile.applicationAlerts,
        payoutMethod: body.profile.payoutMethod ?? '',
        payoutPhone: body.profile.payoutPhone ?? '',
      })
    }).catch(reason => setError(reason.message))
  }, [])

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const body = await request('/api/worker/profile', { method: 'PATCH', body: JSON.stringify(form) })
      setUser(body.user)
      setProfile(body.profile)
      setNotice('Settings saved successfully.')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save settings.')
    } finally {
      setSaving(false)
    }
  }

  if (!user || !profile) return <p className="admin-users-loading">Loading your settings...</p>

  return <form className="worker-settings-live" onSubmit={save}>
    <aside className="worker-settings-menu">
      <b>Settings</b>
      <button className={tab === 'account' ? 'chosen' : ''} type="button" onClick={() => setTab('account')}><UserRound size={16} /> Account</button>
      <button className={tab === 'notifications' ? 'chosen' : ''} type="button" onClick={() => setTab('notifications')}><BellRing size={16} /> Notifications</button>
      <button className={tab === 'visibility' ? 'chosen' : ''} type="button" onClick={() => setTab('visibility')}><Eye size={16} /> Profile visibility</button>
      <button className={tab === 'payments' ? 'chosen' : ''} type="button" onClick={() => setTab('payments')}><CreditCard size={16} /> Payout preferences</button>
    </aside>

    <section className="worker-surface worker-settings-panel">
      {tab === 'account' && <><span className="eyebrow plain">Account details</span><h2>Your worker account</h2><p>Keep the details clients see on your Workify profile accurate.</p><label>Full name<input value={form.name} onChange={event => setForm({ ...form, name: event.target.value })} /></label><label>Email address<input value={user.email} disabled /><small>Your email is your secure sign-in identity and cannot be changed here.</small></label><label>Professional headline<input value={form.headline} onChange={event => setForm({ ...form, headline: event.target.value })} placeholder="e.g. Maths Tutor" /></label><label>Location<input value={form.location} onChange={event => setForm({ ...form, location: event.target.value })} placeholder="e.g. Kisumu, Kenya" /></label><label>About you<textarea value={form.bio} onChange={event => setForm({ ...form, bio: event.target.value })} placeholder="Tell clients about your experience and strengths." /></label></>}

      {tab === 'notifications' && <><span className="eyebrow plain">Notifications</span><h2>Choose your updates</h2><p>These preferences control notifications within Workify. You can still view earlier alerts from the bell icon.</p><label className="setting-switch"><span><b>Message alerts</b><small>Notify me when a client sends a job-linked message.</small></span><input type="checkbox" checked={form.messageAlerts} onChange={event => setForm({ ...form, messageAlerts: event.target.checked })} /></label><label className="setting-switch"><span><b>Application updates</b><small>Show updates when your applications change status.</small></span><input type="checkbox" checked={form.applicationAlerts} onChange={event => setForm({ ...form, applicationAlerts: event.target.checked })} /></label></>}

      {tab === 'visibility' && <><span className="eyebrow plain">Profile visibility</span><h2>Control who can find you</h2><p>Choose whether approved clients can discover your worker profile in Workify.</p><label className="setting-switch"><span><b>{form.profileVisible ? 'Your profile is visible' : 'Your profile is hidden'}</b><small>{form.profileVisible ? 'Clients can view your public profile and portfolio evidence.' : 'Clients cannot discover your profile until you make it visible again.'}</small></span><input type="checkbox" checked={form.profileVisible} onChange={event => setForm({ ...form, profileVisible: event.target.checked })} /></label><div className="settings-status-card">{form.profileVisible ? <Eye size={19} /> : <EyeOff size={19} />}<span><b>{form.profileVisible ? 'Visible to clients' : 'Hidden from clients'}</b><small>Your change takes effect as soon as you save.</small></span></div></>}

      {tab === 'payments' && <><span className="eyebrow plain">Payout preferences</span><h2>Where you prefer to be paid</h2><p>Save a payout preference for demonstration purposes. Never enter a card number, PIN, or account password.</p><label>Preferred payout method<select value={form.payoutMethod} onChange={event => setForm({ ...form, payoutMethod: event.target.value })}><option value="">Choose a method</option><option value="M-Pesa">M-Pesa</option><option value="Bank transfer">Bank transfer</option></select></label><label>{form.payoutMethod === 'Bank transfer' ? 'Bank account reference' : 'M-Pesa phone number'}<input value={form.payoutPhone} onChange={event => setForm({ ...form, payoutPhone: event.target.value })} placeholder={form.payoutMethod === 'Bank transfer' ? 'Account reference or number' : 'e.g. +254712345678'} /></label><div className="settings-status-card"><CheckCircle2 size={19} /><span><b>Your data stays private</b><small>This preference is only saved to your worker account; Workify does not process payments here.</small></span></div></>}

      {error && <p className="auth-error">{error}</p>}
      {notice && <p className="settings-success"><CheckCircle2 size={16} /> {notice}</p>}
      <button className="button worker-settings-save" type="submit" disabled={saving}><Save size={16} /> {saving ? 'Saving...' : 'Save settings'}</button>
    </section>
  </form>
}
