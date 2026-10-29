import { BriefcaseBusiness, Filter } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { auth } from '../lib/auth'
import { ReportJobButton } from './ReportJobButton'

type Job = { id: string; title: string; category: string; arrangement: string; budget: number; status: string; createdAt: string; _count?: { applications: number } }
async function request(path: string) { const session = auth.get(); const response = await fetch(path, { headers: { Authorization: `Bearer ${session?.token ?? ''}` } }); const raw = await response.text(); const body = raw ? JSON.parse(raw) : {}; if (!response.ok) throw new Error(body.message || 'Unable to load jobs.'); return body }

export function ClientJobsData() {
  const [jobs, setJobs] = useState<Job[]>([]), [error, setError] = useState(''), [sort, setSort] = useState('newest'), [page, setPage] = useState(1)
  useEffect(() => { request('/api/jobs/mine').then(body => setJobs(body.jobs)).catch(reason => setError(reason.message)) }, [])
  const open = jobs.filter(job => job.status === 'OPEN').length
  const applications = jobs.reduce((total, job) => total + (job._count?.applications ?? 0), 0)
  const ordered = useMemo(() => [...jobs].sort((a, b) => sort === 'alphabetical' ? a.title.localeCompare(b.title) : new Date(b.createdAt).valueOf() - new Date(a.createdAt).valueOf()), [jobs, sort])
  const totalPages = Math.max(1, Math.ceil(ordered.length / 5)); const pageJobs = ordered.slice((page - 1) * 5, page * 5)
  return <><section className="job-summary"><article><small>Open jobs</small><b>{open}</b><em>Live database count</em></article><article><small>Total applications</small><b>{applications}</b><em>Across your job posts</em></article><article><small>Awaiting review</small><b>{jobs.filter(job => job.status === 'PENDING_REVIEW').length}</b><em>Ready for admin review</em></article><a className="button" href="/client/post-job">Post a job</a></section><section className="client-surface jobs-list"><div className="list-heading"><h2>Your job posts</h2><label className="job-sort"><Filter size={15} /><select value={sort} onChange={event => { setSort(event.target.value); setPage(1) }}><option value="newest">Most recent</option><option value="alphabetical">Alphabetical A–Z</option></select></label></div>{error && <p className="auth-error">{error}</p>}{!error && jobs.length === 0 && <p className="job-empty">No jobs have been posted from this client account yet.</p>}{pageJobs.map(job => <article key={job.id}><span className="job-small-icon"><BriefcaseBusiness size={18} /></span><div><h3>{job.title}</h3><p>{job.arrangement}, KSh {job.budget.toLocaleString()}, {job.category}</p></div><b className={`status ${job.status === 'OPEN' ? 'live' : 'review'}`}>{job.status.replaceAll('_', ' ')}</b><span>{job._count?.applications ?? 0} applications</span><ReportJobButton jobId={job.id} /></article>)}{ordered.length > 5 && <div className="job-pagination"><button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next</button></div>}</section></>
}
