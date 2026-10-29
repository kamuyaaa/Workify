import { Bell, CheckCheck, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { auth } from '../lib/auth'
import '../styles/notifications.css'

type Notification = { id: string; title: string; body: string; readAt?: string | null; createdAt: string }
async function request(path: string, options: RequestInit = {}) { const session = auth.get(); const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.token ?? ''}`, ...options.headers } }); const raw = await response.text(); const body = raw ? JSON.parse(raw) : {}; if (!response.ok) throw new Error(body.message || 'Unable to load notifications.'); return body }
const relative = (date: string) => { const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).valueOf()) / 60000)); return minutes < 1 ? 'Just now' : minutes < 60 ? `${minutes} min ago` : minutes < 1440 ? `${Math.floor(minutes / 60)} hr ago` : `${Math.floor(minutes / 1440)} days ago` }

export function NotificationBell() {
  const [open, setOpen] = useState(false), [items, setItems] = useState<Notification[]>([])
  const wrapper = useRef<HTMLDivElement>(null)
  const load = () => request('/api/notifications').then(body => setItems(body.notifications)).catch(() => setItems([]))
  useEffect(() => { load(); const timer = window.setInterval(load, 30000); return () => window.clearInterval(timer) }, [])
  useEffect(() => { const close = (event: MouseEvent) => { if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false) }; document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close) }, [])
  const unread = items.filter(item => !item.readAt)
  const markRead = async (ids?: string[]) => { try { await request('/api/notifications/read', { method: 'PATCH', body: JSON.stringify(ids ? { ids } : {}) }); setItems(current => current.map(item => !ids || ids.includes(item.id) ? { ...item, readAt: new Date().toISOString() } : item)) } catch {} }
  const toggle = () => { const next = !open; setOpen(next); if (next) load() }
  return <div className="notification-wrap" ref={wrapper}><button className="notification-trigger" aria-label="Notifications" onClick={toggle}><Bell size={19} />{unread.length > 0 && <span>{unread.length}</span>}</button>{open && <section className="notification-panel"><header><div><h3>Notifications</h3><p>{unread.length ? `${unread.length} new update${unread.length === 1 ? '' : 's'}` : 'You’re all caught up'}</p></div><button aria-label="Close notifications" onClick={() => setOpen(false)}><X size={18} /></button></header>{items.length ? <><div className="notification-list">{items.map(item => <article className={item.readAt ? 'read' : ''} key={item.id}><i /><div><b>{item.title}</b><p>{item.body}</p><small>{relative(item.createdAt)}</small></div>{!item.readAt && <button aria-label={`Mark ${item.title} as read`} onClick={() => markRead([item.id])}>×</button>}</article>)}</div>{unread.length > 0 && <button className="mark-read" onClick={() => markRead()}><CheckCheck size={16} /> Mark all as read</button>}</> : <div className="notification-empty"><CheckCheck size={28} /><b>All caught up</b><p>New activity will appear here.</p></div>}</section>}</div>
}
