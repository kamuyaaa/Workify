import { useEffect, useState } from 'react'
import { ArrowRight, CheckCircle2, Clock3, Lightbulb, Target } from 'lucide-react'
import { auth } from '../lib/auth'

type Challenge = { id: string; title: string; description: string; objectives: string[]; deliverables: string[]; skillFocus: string[]; estimatedMinutes: number; status: 'ACTIVE' | 'COMPLETED' | 'SKIPPED'; source: string }

async function request(path: string, options: RequestInit = {}) {
  const session = auth.get()
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.token ?? ''}`, ...options.headers } })
  const raw = await response.text()
  const body = raw ? JSON.parse(raw) : {}
  if (!response.ok) throw new Error(body.message || 'Unable to load your challenge.')
  return body
}

export function DailyChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(false)
  useEffect(() => { request('/api/worker/daily-challenge').then(body => setChallenge(body.challenge)).catch(reason => setError(reason.message)) }, [])
  const update = async (status: Challenge['status']) => {
    if (!challenge) return
    setUpdating(true)
    try { const body = await request(`/api/worker/daily-challenge/${challenge.id}`, { method: 'PATCH', body: JSON.stringify({ status }) }); setChallenge(body.challenge) }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to update challenge.') }
    finally { setUpdating(false) }
  }
  return <section className="daily-challenge" id="daily-challenge"><div className="section-heading"><div><span className="eyebrow plain">AI daily portfolio challenge</span><h2>Make today’s work count.</h2><p>Your challenge is generated from your saved skills and remains clearly labelled as practice work.</p></div></div>{error && <p className="auth-error">{error}</p>}{!challenge && !error && <p className="admin-users-loading">Creating a challenge from your skills…</p>}{challenge && <article className="challenge-feature"><div className="challenge-icon"><Lightbulb size={30} /></div><div className="challenge-copy"><span>{challenge.source === 'gemini' ? 'AI tailored to your skills' : 'Skill-based practice challenge'}</span><h3>{challenge.title}</h3><p>{challenge.description}</p><div className="challenge-details"><span><Target size={15} /> {challenge.skillFocus.join(', ')}</span><span><Clock3 size={15} /> {challenge.estimatedMinutes} minutes</span></div><div className="challenge-lists"><div><b>Objectives</b><ul>{challenge.objectives.map(item => <li key={item}>{item}</li>)}</ul></div><div><b>Portfolio deliverables</b><ul>{challenge.deliverables.map(item => <li key={item}>{item}</li>)}</ul></div></div></div><div className="challenge-actions">{challenge.status === 'COMPLETED' ? <><span className="challenge-complete"><CheckCircle2 size={17} /> Completed</span><a className="button" href="/worker/portfolio">Add to portfolio <ArrowRight size={16} /></a></> : <><a className="button" href="/worker/portfolio">Start challenge <ArrowRight size={16} /></a><button type="button" disabled={updating} onClick={() => update('COMPLETED')}>Mark complete</button><button type="button" disabled={updating} onClick={() => update('SKIPPED')}>Skip for today</button></>}</div></article>}</section>
}
