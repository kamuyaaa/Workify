import { ClientJobsData } from '../components/ClientJobsData'
import { RoleSidebar } from '../components/RoleSidebar'

export function ClientJobsPage() {
  return <div className="portal"><RoleSidebar role="client" /><main className="client-main"><div className="client-top"><div><span>CLIENT AREA</span><h1>My jobs</h1></div><div className="client-avatar">SM</div></div><ClientJobsData /></main></div>
}
