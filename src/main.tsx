import { createRoot } from 'react-dom/client'
import App from './pages/App'

const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
if (apiBaseUrl) {
  const browserFetch = window.fetch.bind(window)
  window.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
    const target = typeof input === 'string' && input.startsWith('/api/') ? `${apiBaseUrl}${input}` : input
    return browserFetch(target, init)
  }) as typeof window.fetch
}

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
