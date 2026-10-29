export type AuthUser = { id: string; name: string; email: string; role: 'worker' | 'client' | 'admin'; persona?: string | null }
type AuthResponse = { token: string; user: AuthUser }
const sessionKey = 'workify-session'

export const auth = {
  get: (): AuthResponse | null => { try { const raw = localStorage.getItem(sessionKey); return raw ? JSON.parse(raw) : null } catch { return null } },
  save: (session: AuthResponse) => localStorage.setItem(sessionKey, JSON.stringify(session)),
  clear: () => localStorage.removeItem(sessionKey),
  request: async (path: string, payload: object): Promise<AuthResponse> => {
    let response: Response
    try { response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }) } catch { throw new Error('Unable to reach the Workify server. Start it with npm run dev.') }
    const raw = await response.text()
    let body: { message?: string; token?: string; user?: AuthUser } = {}
    try { body = raw ? JSON.parse(raw) : {} } catch { throw new Error('The Workify server returned an invalid response. Restart it with npm run dev.') }
    if (!response.ok) throw new Error(body.message || 'Something went wrong. Please try again.')
    if (!body.token || !body.user) throw new Error('The Workify server did not return a valid login session.')
    const session = body as AuthResponse
    auth.save(session)
    return session
  },
}
