import { Activity, ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, Clock3, FolderKanban, LockKeyhole, MessageSquareWarning, ShieldCheck, Sparkles, UsersRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SiteHeader } from '../components/SiteHeader'
import { auth } from '../lib/auth'
import { AdminSidebar } from '../components/AdminSidebar'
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

export function AdminDashboardPage() {
  return <AdminHomePage />
}

const adminCards = [
  ['Member growth', '24', 'accounts joined this week', UsersRound, 'admin-violet'],
  ['Jobs awaiting review', '7', 'need a quick quality check', BriefcaseBusiness, 'admin-blue'],
  ['Safety reports', '3', 'open items to review', MessageSquareWarning, 'admin-peach'],
]

export function AdminHomeStaticPage() {
  const user = auth.get()?.user
  const name = user?.name?.trim().split(/\s+/)[0] || 'Admin'
  return <div className="admin-shell"><AdminSidebar /><main className="admin-home"><header className="admin-home-top"><div><span className="eyebrow"><ShieldCheck size={14} /> Workify control centre</span><h1>Good to see you, {name}.</h1><p>Start with the work that keeps the marketplace safe, useful, and moving forward.</p></div><div className="admin-avatar">{name[0]}</div></header><section className="admin-command"><div><span>Platform pulse</span><h2>Workify is healthy today.</h2><p>Member activity is up, and your immediate attention is needed on three safety and quality checks.</p><a className="button" href="/admin/reports">Review priority items <ArrowRight size={16} /></a></div><div className="admin-command-orb"><Activity size={44} /><b>99.8%</b><small>system uptime</small></div></section><section className="admin-card-grid">{adminCards.map(([label, value, copy, Icon, tone]) => { const CardIcon = Icon as typeof Activity; return <article className={`admin-action-card ${tone}`} key={label as string}><CardIcon size={22} /><small>{label as string}</small><b>{value as string}</b><span>{copy as string}</span><a href={label === 'Safety reports' ? '/admin/reports' : label === 'Jobs awaiting review' ? '/admin/jobs' : '/admin/users'}>Open workspace <ArrowRight size={14} /></a></article> })}</section><section className="admin-work-grid"><article className="admin-priority-list"><div className="admin-section-title"><div><span className="eyebrow plain">Priority queue</span><h2>Make the marketplace stronger</h2></div><a href="/admin/reports">View all</a></div>{[['Review 3 reported items', 'Safety', 'Reports include suspicious profile content and one job listing.'], ['Check 7 newly posted jobs', 'Quality', 'Confirm titles, descriptions, and budgets are clear for workers.'], ['Welcome new members', 'Growth', '24 people joined this week and may need onboarding support.']].map(([title, tag, copy], index) => <div className="admin-priority-item" key={title}><span>{index + 1}</span><div><b>{title}</b><small>{copy}</small></div><em>{tag}</em><ArrowRight size={17} /></div>)}</article><aside className="admin-activity"><span className="eyebrow plain">Live activity</span><h2>What’s happening now</h2>{[['11:24', 'A new client account was created'], ['10:58', 'Portfolio submission waiting for moderation'], ['10:31', 'Starter opportunity received its first application'], ['09:46', 'A safety report was submitted']].map(([time, copy]) => <div key={time}><i /><span><b>{time}</b>{copy}</span></div>)}<a href="/admin/dashboard">Open platform dashboard <ArrowRight size={15} /></a></aside></section><section className="admin-tools"><article><FolderKanban size={24} /><div><h3>Content & categories</h3><p>Keep the skill categories and challenge pathways useful for members.</p><a href="/admin/settings">Manage platform content <ArrowRight size={15} /></a></div></article><article><Sparkles size={24} /><div><h3>Challenge quality</h3><p>Review the daily challenge experience that helps beginners build evidence.</p><a href="/admin/portfolio">Review challenges <ArrowRight size={15} /></a></div></article></section></main></div>
}

export function AdminWorkspace({ title, description, kind }: { title: string; description: string; kind: 'users' | 'jobs' | 'portfolio' | 'reports' | 'settings' }) {
  const entries = kind === 'reports' ? [['Suspicious portfolio claim', 'Reported 18 min ago', 'Needs review'], ['Misleading job description', 'Reported 1 hr ago', 'Needs review'], ['Inappropriate profile message', 'Reported yesterday', 'Reviewing']] : kind === 'jobs' ? [['Social media campaign for salon', 'KSh 12,000 · Remote', 'Pending review'], ['Website landing page build', 'KSh 32,000 · Remote', 'Approved'], ['Photography for product launch', 'Nairobi · On-site', 'Pending review']] : kind === 'users' ? [['Amina Wanjiru', 'Worker · Joined today', 'Profile 70% complete'], ['Kiboko Studio', 'Client · Joined today', 'Business profile ready'], ['Kelvin Otieno', 'Worker · Joined yesterday', 'Portfolio submitted']] : [['Workify Challenge — Social launch post', 'Graphic Design · Created today', 'Published'], ['Workify Challenge — Landing page refresh', 'Web & Software · Created today', 'Pending review'], ['Workify Challenge — Product story', 'Writing & Content · Created yesterday', 'Published']]
  return <div className="admin-shell"><AdminSidebar /><main className="admin-workspace"><header><div><span className="eyebrow"><ShieldCheck size={14} /> Administration workspace</span><h1>{title}</h1><p>{description}</p></div><a className="button ghost" href="/admin/home">Back to admin home</a></header>{kind === 'settings' ? <section className="admin-settings-grid"><article><h2>Platform preferences</h2><label>Marketplace name<input defaultValue="Workify" /></label><label>Support email<input defaultValue="support@workify.co.ke" /></label><label>Default opportunity visibility<select><option>Visible after review</option></select></label><button className="button">Save settings</button></article><article><h2>Safety defaults</h2><p>Reported content remains visible until an administrator reviews it.</p><div><CheckCircle2 size={17} /> Account reports enabled</div><div><CheckCircle2 size={17} /> Portfolio moderation enabled</div><div><CheckCircle2 size={17} /> Job review queue enabled</div></article></section> : <section className="admin-table"><div className="admin-table-heading"><h2>Recent items</h2><button>Filter <ArrowRight size={14} /></button></div>{entries.map(([name, meta, status]) => <article key={name}><span className="admin-row-icon">{kind === 'reports' ? <MessageSquareWarning size={18} /> : kind === 'jobs' ? <BriefcaseBusiness size={18} /> : kind === 'users' ? <UsersRound size={18} /> : <FolderKanban size={18} />}</span><div><b>{name}</b><small>{meta}</small></div><em>{status}</em><button>Review</button></article>)}</section>}</main></div>
}

type AdminOverview = { totalMembers: number; workers: number; clients: number; administrators: number; newThisWeek: number; totalJobs: number; openJobs: number; pendingJobs: number; openReports: number }

export function AdminHomePage() {
  const user = auth.get()?.user
  const name = user?.name?.trim().split(/\s+/)[0] || 'Admin'
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const session = auth.get()
    if (!session) return
    fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${session.token}` } })
      .then(async response => {
        const raw = await response.text()
        let body: AdminOverview & { message?: string } = {} as AdminOverview & { message?: string }
        try { body = raw ? JSON.parse(raw) : body } catch { throw new Error('The Workify API returned an invalid response. Restart the project with npm run dev.') }
        if (!response.ok) throw new Error(body.message || 'Unable to load administrator data.')
        setOverview(body)
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Unable to load administrator data.'))
  }, [])

  const cards: [string, number | string, string, typeof UsersRound, string, string][] = [
    ['Registered members', overview?.totalMembers ?? '…', 'All people in the Workify database', UsersRound, 'admin-violet', '/admin/users'],
    ['New this week', overview?.newThisWeek ?? '…', 'Accounts created in the last 7 days', Sparkles, 'admin-blue', '/admin/users'],
    ['Jobs awaiting review', overview?.pendingJobs ?? '…', 'Client-owned job posts ready for moderation', BriefcaseBusiness, 'admin-peach', '/admin/jobs'],
  ]

  return <div className="admin-shell"><AdminSidebar /><main className="admin-home"><header className="admin-home-top"><div><span className="eyebrow"><ShieldCheck size={14} /> Workify control centre</span><h1>Good to see you, {name}.</h1><p>Live overview of the people and opportunities registered on your Workify platform.</p></div><div className="admin-avatar">{name[0]}</div></header><section className="admin-command"><div><span>Platform pulse</span><h2>{overview ? 'Your marketplace data is ready.' : 'Loading your platform data…'}</h2><p>{overview ? `Workify currently has ${overview.totalMembers} registered members and ${overview.totalJobs} client-owned job posts.` : 'Connecting to the Workify database to retrieve current member and job information.'}</p><a className="button" href="/admin/jobs">Open job directory <ArrowRight size={16} /></a></div><div className="admin-command-orb"><Activity size={44} /><b>{overview ? 'Live' : '…'}</b><small>database data</small></div></section>{error && <p className="admin-data-error">{error}</p>}<section className="admin-card-grid">{cards.map(([label, value, copy, Icon, tone, href]) => <article className={`admin-action-card ${tone}`} key={label}><Icon size={22} /><small>{label}</small><b>{value}</b><span>{copy}</span><a href={href}>Open workspace <ArrowRight size={14} /></a></article>)}</section><section className="admin-work-grid"><article className="admin-priority-list"><div className="admin-section-title"><div><span className="eyebrow plain">Database overview</span><h2>People and opportunities</h2></div><a href="/admin/users">View all members</a></div><div className="admin-priority-item"><span>1</span><div><b>Workers</b><small>{overview ? `${overview.workers} worker accounts are registered and can build their portfolios.` : 'Loading worker accounts…'}</small></div><em>Live</em><ArrowRight size={17} /></div><div className="admin-priority-item"><span>2</span><div><b>Clients</b><small>{overview ? `${overview.clients} client accounts are linked to ${overview.totalJobs} job posts.` : 'Loading client accounts…'}</small></div><em>Live</em><ArrowRight size={17} /></div><div className="admin-priority-item"><span>3</span><div><b>Open opportunities</b><small>{overview ? `${overview.openJobs} approved job post${overview.openJobs === 1 ? '' : 's'} is currently open to workers.` : 'Loading job records…'}</small></div><em>Live</em><ArrowRight size={17} /></div></article><aside className="admin-activity"><span className="eyebrow plain">Data source</span><h2>What this dashboard shows</h2><div><i /><span><b>PostgreSQL</b>Member and job counts come directly from your local database.</span></div><div><i /><span><b>Linked ownership</b>Every job record identifies the client that created it.</span></div><div><i /><span><b>Live directories</b>Open either workspace to view the full records.</span></div><a href="/admin/jobs">Open job directory <ArrowRight size={15} /></a></aside></section><section className="admin-tools"><article><FolderKanban size={24} /><div><h3>Member records</h3><p>Search the full user list to demonstrate the worker, client, and administrator accounts in your database.</p><a href="/admin/users">View all registered users <ArrowRight size={15} /></a></div></article><article><Sparkles size={24} /><div><h3>Job moderation</h3><p>Inspect each opportunity and the client account that owns it before approving work for the marketplace.</p><a href="/admin/jobs">Review live job posts <ArrowRight size={15} /></a></div></article></section></main></div>
}
