import { useEffect, useState } from 'react'
import { ArrowRight, ShieldCheck, UsersRound } from 'lucide-react'
import { AdminSidebar } from '../components/AdminSidebar'
import { auth } from '../lib/auth'

type AdminUser = { id: string; name: string; email: string; role: 'worker' | 'client' | 'admin'; persona?: string | null }

const roleLabel = (user: AdminUser) => user.role === 'admin' ? 'Administrator' : user.role === 'client' ? 'Client' : user.persona ? `Worker · ${user.persona}` : 'Worker'

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const session = auth.get()
    if (!session) return
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${session.token}` } })
      .then(async response => {
        const raw = await response.text()
        let body: { users?: AdminUser[]; message?: string } = {}
        try { body = raw ? JSON.parse(raw) : {} } catch { throw new Error('The Workify API returned an invalid response. Restart the project with npm run dev.') }
        if (!response.ok) throw new Error(body.message || 'Unable to load members.')
        setUsers(body.users ?? [])
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Unable to load members.'))
  }, [])

  return <div className="admin-shell"><AdminSidebar /><main className="admin-workspace admin-users-page"><header><div><span className="eyebrow"><ShieldCheck size={14} /> Administration workspace</span><h1>Member management</h1><p>Review the people who make up the Workify marketplace.</p></div><span className="admin-member-total"><UsersRound size={18} /> {users.length || '…'} members</span></header><section className="admin-table"><div className="admin-table-heading"><div><h2>All registered users</h2><p>Live records from the Workify database.</p></div><span>{users.length} accounts</span></div>{error ? <p className="admin-users-error">{error}</p> : users.length === 0 ? <p className="admin-users-loading">Loading user records…</p> : <div className="admin-user-list">{users.map(user => <article key={user.id}><span className={`admin-row-icon role-${user.role}`}><UsersRound size={18} /></span><div><b>{user.name}</b><small>{user.email}</small></div><em>{roleLabel(user)}</em><button type="button">View <ArrowRight size={14} /></button></article>)}</div>}</section></main></div>
}
