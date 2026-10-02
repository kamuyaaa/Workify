export type AuthUser = { id: string; name: string; email: string; role: 'worker' | 'client' | 'admin'; persona?: string | null }
type AuthResponse = { token: string; user: AuthUser }
const sessionKey = 'workify-session'

export const auth = {
  get: (): AuthResponse | null => { try { const raw = localStorage.getItem(sessionKey); return raw ? JSON.parse(raw) : null } catch { return null } },
  save: (session: AuthResponse) => localStorage.setItem(sessionKey, JSON.stringify(session)),
  clear: () => localStorage.removeItem(sessionKey),
  request: async (path: string, payload: object): Promise<AuthResponse> => {
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    const body = await response.json()
    if (!response.ok) throw new Error(body.message || 'Something went wrong. Please try again.')
    auth.save(body)
    return body
  },
}
