import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, ShieldCheck } from 'lucide-react'
import { AdminSidebar } from '../components/AdminSidebar'
import { auth } from '../lib/auth'

type AdminJob = { id: string; title: string; category: string; arrangement: string; budget: number; status: string; client: { name: string; email: string }; _count: { applications: number } }

export function AdminJobsPage() {
  const [jobs, setJobs] = useState<AdminJob[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const session = auth.get()
    if (!session) return
    fetch('/api/admin/jobs', { headers: { Authorization: `Bearer ${session.token}` } })
      .then(async response => {
        const raw = await response.text()
        let body: { jobs?: AdminJob[]; message?: string } = {}
        try { body = raw ? JSON.parse(raw) : {} } catch { throw new Error('The Workify API returned an invalid response. Restart the project with npm run dev.') }
        if (!response.ok) throw new Error(body.message || 'Unable to load jobs.')
        setJobs(body.jobs ?? [])
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : 'Unable to load jobs.'))
  }, [])

  return <div className="admin-shell"><AdminSidebar /><main className="admin-workspace admin-users-page"><header><div><span className="eyebrow"><ShieldCheck size={14} /> Administration workspace</span><h1>Jobs and opportunities</h1><p>Live job posts, each linked to the client account that created it.</p></div><span className="admin-member-total"><BriefcaseBusiness size={18} /> {jobs.length || '…'} jobs</span></header><section className="admin-table"><div className="admin-table-heading"><div><h2>All posted jobs</h2><p>Records loaded from the Workify PostgreSQL database.</p></div><span>{jobs.length} records</span></div>{error ? <p className="admin-users-error">{error}</p> : jobs.length === 0 ? <p className="admin-users-loading">Loading job records…</p> : <div className="admin-user-list admin-job-list">{jobs.map(job => <article key={job.id}><span className="admin-row-icon role-client"><BriefcaseBusiness size={18} /></span><div><b>{job.title}</b><small>{job.client.name} · {job.client.email} · {job.category}</small></div><em>{job.status.replaceAll('_', ' ')}</em><button type="button">{job._count.applications} applications <ArrowRight size={14} /></button></article>)}</div>}</section></main></div>
}
