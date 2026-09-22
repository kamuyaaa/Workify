import { LandingPage } from './LandingPage'
import { ExploreJobsPage } from './ExploreJobsPage'
import { AboutPage } from './AboutPage'
import { RoleDashboard } from './RoleDashboard'
import { AuthPage } from './AuthPage'
import { ClientPage } from './ClientPages'
import { WorkerPage } from './WorkerPages'
import type { ReactElement } from 'react'
import '../styles/landing.css'
import '../styles/explore-jobs.css'
import '../styles/typography.css'
import '../styles/category-cards.css'
import '../styles/benefit-cards.css'
import '../styles/portal.css'
import '../styles/worker-sidebar.css'

const routes: Record<string, ReactElement> = {'/':<LandingPage/>, '/explore-jobs':<ExploreJobsPage/>, '/client':<RoleDashboard role="client"/>, '/client/post-job':<ClientPage page="post"/>, '/client/talent':<ClientPage page="talent"/>, '/client/jobs':<ClientPage page="jobs"/>, '/client/messages':<ClientPage page="messages"/>, '/client/settings':<ClientPage page="settings"/>, '/worker':<RoleDashboard role="worker"/>, '/worker/profile':<WorkerPage page="profile"/>, '/worker/portfolio':<WorkerPage page="portfolio"/>, '/worker/jobs':<WorkerPage page="jobs"/>, '/worker/messages':<WorkerPage page="messages"/>, '/worker/settings':<WorkerPage page="settings"/>, '/about':<AboutPage/>, '/login':<AuthPage initialMode="login"/>, '/signup':<AuthPage initialMode="signup"/>}
export default function App(){ return routes[window.location.pathname] ?? <LandingPage/> }
