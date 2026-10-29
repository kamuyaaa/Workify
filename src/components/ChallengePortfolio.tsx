import { useEffect, useState } from 'react'
import { CheckCircle2, FolderPlus, ImagePlus, Link as LinkIcon, Plus, Sparkles } from 'lucide-react'
import { auth } from '../lib/auth'
import { WorkerSkillPicker } from './WorkerSkillPicker'

type Challenge = { id: string; title: string; description: string; skillFocus: string[]; status: 'ACTIVE' | 'COMPLETED' | 'SKIPPED' }
type Item = { id: string; title: string; description?: string | null; category?: string | null; imageUrl?: string | null; linkUrl?: string | null; skills: string[]; challenge?: { title: string } | null }
type Form = { title: string; description: string; category: string; linkUrl: string; skills: string[]; useChallenge: boolean }

async function request(path: string, options: RequestInit = {}) {
  const session = auth.get()
  const response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.token ?? ''}`, ...options.headers } })
  const raw = await response.text()
  const body = raw ? JSON.parse(raw) : {}
  if (!response.ok) throw new Error(body.message || 'Unable to load your portfolio.')
  return body
}

export function ChallengePortfolio() {
  const [items, setItems] = useState<Item[]>([])
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [profileSkills, setProfileSkills] = useState<string[]>([])
  const [showForm, setShowForm] = useState(false)
  const [imageDataUrl, setImageDataUrl] = useState('')
  const [imageName, setImageName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Form>({ title: '', description: '', category: '', linkUrl: '', skills: [], useChallenge: false })

  useEffect(() => {
    Promise.all([request('/api/worker/portfolio'), request('/api/worker/daily-challenge'), request('/api/worker/profile')])
      .then(([portfolio, daily, profile]) => {
        setItems(portfolio.items)
        setChallenge(daily.challenge)
        setProfileSkills(profile.profile.skills)
      })
      .catch(reason => setError(reason.message))
  }, [])

  const openForm = (useChallenge = false) => {
    setForm({
      title: useChallenge && challenge ? challenge.title : '',
      description: useChallenge && challenge ? challenge.description : '',
      category: useChallenge ? 'Workify Challenge' : '',
      linkUrl: '',
      skills: useChallenge && challenge ? challenge.skillFocus : profileSkills,
      useChallenge,
    })
    setImageDataUrl('')
    setImageName('')
    setShowForm(true)
  }

  const chooseImage = (file?: File) => {
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 4 * 1024 * 1024) {
      setError('Choose a PNG, JPEG, or WebP image smaller than 4 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImageDataUrl(String(reader.result))
      setImageName(file.name)
      setError('')
    }
    reader.readAsDataURL(file)
  }

  const save = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const imageUrl = imageDataUrl
        ? (await request('/api/worker/portfolio/image', { method: 'POST', body: JSON.stringify({ dataUrl: imageDataUrl }) })).imageUrl
        : null
      const body = await request('/api/worker/portfolio', {
        method: 'POST',
        body: JSON.stringify({ ...form, imageUrl, challengeId: form.useChallenge ? challenge?.id : null }),
      })
      setItems(current => [body.item, ...current])
      if (body.challenge) setChallenge(body.challenge)
      setShowForm(false)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save evidence.')
    } finally {
      setSaving(false)
    }
  }

  const hasChallengeEvidence = Boolean(challenge && items.some(item => item.challenge?.title === challenge.title))
  const canAddChallengeEvidence = Boolean(challenge && challenge.status !== 'SKIPPED' && !hasChallengeEvidence)

  return (
    <>
      <section className="portfolio-hero">
        <div>
          <span className="eyebrow">Your evidence of ability</span>
          <h2>Show people what you can do.</h2>
          <p>Turn completed challenges and independent work into honest portfolio evidence.</p>
        </div>
        <button className="button" type="button" onClick={() => openForm()}><FolderPlus size={17} /> Add evidence</button>
      </section>

      {canAddChallengeEvidence && challenge && (
        <section className="challenge-evidence-prompt">
          <div>
            <Sparkles size={20} />
            <span><b>Add evidence to complete today&apos;s challenge</b><small>{challenge.title}</small></span>
          </div>
          <button type="button" onClick={() => openForm(true)}>Add challenge evidence <Plus size={15} /></button>
        </section>
      )}

      {challenge?.status === 'COMPLETED' && hasChallengeEvidence && (
        <section className="challenge-evidence-prompt challenge-evidence-complete">
          <div><CheckCircle2 size={20} /><span><b>Today&apos;s challenge is complete</b><small>Evidence has been added to your portfolio.</small></span></div>
        </section>
      )}

      {error && <p className="auth-error">{error}</p>}

      {showForm && (
        <section className="worker-surface portfolio-evidence-form">
          <div>
            <span className="eyebrow plain">{form.useChallenge ? 'Today\'s Workify Challenge' : 'New portfolio evidence'}</span>
            <h2>{form.useChallenge ? 'Add your completed work' : 'Add a portfolio item'}</h2>
            <p>{form.useChallenge ? 'Publishing this evidence marks today\'s challenge as complete.' : 'Use only work you created yourself.'}</p>
          </div>
          <form onSubmit={save}>
            <label>Project title<input required minLength={3} maxLength={120} value={form.title} onChange={event => setForm({ ...form, title: event.target.value })} /></label>
            <label>What did you create and how did you approach it?<textarea required minLength={20} maxLength={1500} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} /></label>
            <div className="portfolio-form-row">
              <label>Category<input value={form.category} onChange={event => setForm({ ...form, category: event.target.value })} placeholder="e.g. Graphic design" /></label>
              <label>Project link (optional)<input type="url" value={form.linkUrl} onChange={event => setForm({ ...form, linkUrl: event.target.value })} placeholder="GitHub, deployed site, Drive, or video link" /></label>
            </div>
            <label className="portfolio-image-picker">Evidence image (optional)<span><ImagePlus size={18} /> Choose image from computer or gallery<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => chooseImage(event.target.files?.[0])} /></span><small>{imageName ? `Selected: ${imageName}` : 'PNG, JPEG, or WebP - maximum 4 MB'}</small></label>
            {imageDataUrl && <img className="portfolio-image-preview" src={imageDataUrl} alt="Selected evidence preview" />}
            <label>Skills demonstrated<WorkerSkillPicker skills={form.skills} onChange={skills => setForm({ ...form, skills })} /></label>
            <div className="portfolio-form-actions"><button type="button" onClick={() => setShowForm(false)}>Cancel</button><button className="button" disabled={saving || !form.skills.length} type="submit">{saving ? 'Saving...' : form.useChallenge ? 'Publish evidence and complete' : 'Publish evidence'} <CheckCircle2 size={16} /></button></div>
          </form>
        </section>
      )}

      <section className="portfolio-grid live-portfolio-grid">
        {items.length === 0 ? <p className="portfolio-empty">No portfolio evidence yet. Complete a daily challenge or add a project you genuinely created.</p> : items.map(item => (
          <article className="portfolio-card" key={item.id}>
            {item.imageUrl ? <img src={item.imageUrl} alt="Evidence for portfolio project" /> : <div className="portfolio-placeholder"><FolderPlus size={28} /></div>}
            <span>{item.challenge ? 'Workify Challenge' : 'Portfolio evidence'}</span>
            <h3>{item.title}</h3><p>{item.description}</p>
            <div className="portfolio-skill-tags">{item.skills.map(skill => <small key={skill}>{skill}</small>)}</div>
            {item.linkUrl && <a href={item.linkUrl} target="_blank" rel="noreferrer"><LinkIcon size={14} /> View project</a>}
          </article>
        ))}
      </section>
    </>
  )
}
