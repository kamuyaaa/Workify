import { useEffect, useState } from 'react'
import { ArrowRight, BriefcaseBusiness, CheckCircle2, Sparkles, Trophy, UserRound } from 'lucide-react'
import { DailyChallenge } from '../components/DailyChallenge'
import { NotificationBell } from '../components/NotificationBell'
import { RoleSidebar } from '../components/RoleSidebar'
import { auth } from '../lib/auth'
import '../styles/member-home.css'

type Challenge = { status: 'ACTIVE' | 'COMPLETED' | 'SKIPPED' }

async function requestChallenge() {
  const session = auth.get()
  const response = await fetch('/api/worker/daily-challenge', { headers: { Authorization: `Bearer ${session?.token ?? ''}` } })
  if (!response.ok) throw new Error('Unable to load today\'s challenge.')
  return response.json()
}

export function MemberHomePageView() {
  const name = auth.get()?.user.name?.trim().split(/\s+/)[0] || 'there'
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  useEffect(() => { requestChallenge().then(body => setChallenge(body.challenge)).catch(() => setChallenge(null)) }, [])

  const completed = challenge?.status === 'COMPLETED'
  const skipped = challenge?.status === 'SKIPPED'
  const milestones = [
    ['Profile', 'Tell people what you can do', true],
    ['Evidence', completed ? 'Today\'s evidence has been saved' : 'Complete a practical challenge', completed],
    ['Portfolio', completed ? 'Your new work is in your portfolio' : 'Publish your best work', completed],
    ['Opportunity', 'Apply with confidence', false],
  ]

  return <div className="portal"><RoleSidebar role="worker" /><main className="member-home"><div className="member-top"><div><span className="eyebrow"><Sparkles size={13} /> Your Workify journey</span><h1>Build proof of what you can do, {name}.</h1><p>Every small project makes your profile stronger and brings you closer to a real opportunity.</p></div><NotificationBell /></div><section className={`member-hero ${completed ? 'member-hero-complete' : ''}`}><div className="member-hero-copy"><span>{completed ? 'Today\'s challenge complete' : skipped ? 'Today\'s challenge skipped' : 'Today\'s focus'}</span><h2>{completed ? 'You completed today\'s challenge.' : skipped ? 'Tomorrow is a fresh start.' : 'Create something worth showing.'}</h2><p>{completed ? 'Your portfolio evidence has been saved. A new skill-based challenge will be available tomorrow.' : skipped ? 'This challenge is closed for today. Come back tomorrow for a new opportunity to build your portfolio.' : 'Use a guided challenge based on your own skills to turn practice into visible portfolio evidence.'}</p><div>{completed ? <span className="member-challenge-complete"><CheckCircle2 size={17} /> Completed today</span> : skipped ? <span className="member-challenge-complete member-challenge-skipped">Available again tomorrow</span> : <a className="button" href="#daily-challenge">See today&apos;s challenge <ArrowRight size={16} /></a>}<a className="member-secondary-link" href="/worker/profile">Update my skills <UserRound size={16} /></a></div></div><div className="member-hero-art"><img src="https://s.wsj.net/public/resources/images/BN-SX073_AFRTIT_HD_20170410153650.jpg" alt="Young Kenyan professionals collaborating at a technology hub" /><div className="member-hero-note"><Trophy size={18} /><span><b>{completed ? 'Challenge complete' : 'Portfolio momentum'}</b><small>{completed ? 'Your evidence is saved' : 'One project can open a door'}</small></span></div></div></section><section className="journey-panel"><div className="journey-heading"><div><span className="eyebrow plain">Your progress</span><h2>From skill to opportunity</h2></div><b>{completed ? 'Today\'s work complete' : 'Build your first evidence'}</b></div><div className="journey-steps">{milestones.map(([title, copy, complete], index) => <article className={complete ? 'journey-complete' : index === 1 ? 'journey-current' : ''} key={title as string}><span>{complete ? <CheckCircle2 size={18} /> : index + 1}</span><div><b>{title as string}</b><small>{copy as string}</small></div></article>)}</div></section><DailyChallenge /><section className="member-bottom-grid"><article className="next-step-card"><span className="eyebrow plain">Recommended next step</span><h2>Keep your skills accurate</h2><p>Your saved skills control the challenges Workify creates for you. Add new skills only when you can show the work.</p><a className="button ghost" href="/worker/profile"><UserRound size={16} /> Update profile</a></article><article className="starter-card"><span className="eyebrow plain">Starter opportunities</span><h2>Ready for a real project?</h2><p>Explore approved jobs that match the kind of evidence you are building.</p><a href="/worker/jobs"><BriefcaseBusiness size={16} /> Explore opportunities <ArrowRight size={16} /></a></article></section></main></div>
}
