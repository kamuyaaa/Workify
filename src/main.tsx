import { createRoot } from 'react-dom/client'
import App from './pages/App'

// The public Home CTAs start the account-creation journey before a role is chosen.
document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement
  const link = target.closest('a[href="/worker"]')
  if (window.location.pathname === '/' && link) {
    event.preventDefault()
    window.location.href = '/signup'
  }
})
createRoot(document.getElementById('root')!).render(<App/>)
