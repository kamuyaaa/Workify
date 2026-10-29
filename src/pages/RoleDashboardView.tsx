import { ArrowRight, CheckCircle2, Clock3, DollarSign, Star } from 'lucide-react'
import { NotificationBell } from '../components/NotificationBell'
import { RoleSidebar } from '../components/RoleSidebar'
import { auth } from '../lib/auth'

const dashboardImages = {
  worker: 'https://imaginablefutures.com/wp-content/uploads/2025/05/Generation-Kenya-1.jpg',
  client: 'https://streamlinefeed.tech/storage/v1/object/public/business-media/thumbnails/7c6bb91e-4fda-4c54-b982-1e686ddfee34/1777623783489-1ksuder02lm.jpg',
}

const workerStats = [
  ['Active Jobs', '3', Clock3],
  ['Total Earnings', 'KSh 15,600', DollarSign],
  ['Average Rating', '4.8', Star],
  ['Profile Views', '248', CheckCircle2],
]

const clientStats = [
  ['Jobs Posted', '5', Clock3],
  ['Active Applications', '12', CheckCircle2],
  ['Hired Talent', '2', Star],
  ['Total Spent', 'KSh 62,400', DollarSign],
]

export function RoleDashboardView({ role }: { role: 'worker' | 'client' }) {
  const worker = role === 'worker'
  const stats = worker ? workerStats : clientStats
  const user = auth.get()?.user
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'

  return (
    <div className="portal">
      <RoleSidebar role={role} />
      <main className="dashboard">
        <div className="dashboard-top">
          <span>{greeting}, {firstName}</span>
          <NotificationBell />
        </div>

        <section className="dashboard-hero">
          <div>
            <span className="eyebrow">{worker ? 'Small jobs to big progress' : 'Build better teams, better work'}</span>
            <h1>{worker ? <>Your skills create <span>real opportunities</span></> : <>Find the right talent for your <span>next project</span></>}</h1>
            <p>{worker ? 'Complete jobs, build your portfolio, and grow your career - one project at a time.' : 'Post a job, browse skilled professionals, and get quality work done all in one place.'}</p>
            <a className="button" href={worker ? '/explore-jobs' : '/client/post-job'}>
              {worker ? 'Explore Jobs' : 'Post a Job'} <ArrowRight size={16} />
            </a>
          </div>
          <img src={worker ? dashboardImages.worker : dashboardImages.client} alt="Workify member" />
        </section>

        <section className="dashboard-stats">
          {stats.map(([label, value, Icon]) => {
            const StatIcon = Icon as typeof Clock3
            return (
              <article key={label as string}>
                <StatIcon />
                <small>{label as string}</small>
                <b>{value as string}</b>
                <em>Progress this month</em>
              </article>
            )
          })}
        </section>

        <section className="dashboard-content">
          <div>
            <h2>{worker ? 'Recommended Jobs for You' : 'Recent Job Posts'}</h2>
            {['Social Media Graphics for Brand', 'Website Redesign (Landing Page)', 'Video Editing (Short Form)'].map(name => (
              <article className="dashboard-row" key={name}>
                <div>
                  <b>{name}</b>
                  <span>{worker ? 'Remote | KSh 6,500 | 2 days left' : '12 applicants | Active | Posted today'}</span>
                </div>
                <button>{worker ? 'Apply' : 'Manage'}</button>
              </article>
            ))}
          </div>
          <aside>
            <h3>{worker ? 'Complete Your Profile' : 'Your Hiring Stats'}</h3>
            <p>{worker ? 'You are 85% complete. Add portfolio items and availability to stand out.' : '5 jobs posted, 3 active projects, and 2 successful hires.'}</p>
            <button className="button">{worker ? 'Continue' : 'View Analytics'}</button>
          </aside>
        </section>
      </main>
    </div>
  )
}
