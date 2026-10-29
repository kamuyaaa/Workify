import { Check, Plus, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import '../styles/skill-picker.css'

const skillLibrary = ['Graphic Design', 'Brand Identity', 'Canva', 'Figma', 'UI/UX Design', 'Web Development', 'HTML & CSS', 'JavaScript', 'React', 'WordPress', 'Software Support', 'Content Writing', 'Copywriting', 'Social Media', 'SEO', 'Digital Marketing', 'Photography', 'Videography', 'Video Editing', 'Data Entry', 'Virtual Assistance', 'Customer Support', 'Research', 'Bookkeeping', 'Plumbing', 'Electrical Wiring', 'Appliance Repair', 'Painting', 'Welding', 'Cleaning', 'Catering', 'Baking', 'Farming', 'Tutoring', 'Mathematics', 'Science', 'Transport & Delivery', 'Tailoring', 'Hair & Beauty']

export function WorkerSkillPicker({ skills, onChange }: { skills: string[]; onChange: (skills: string[]) => void }) {
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')
  const matches = useMemo(() => skillLibrary.filter(skill => skill.toLowerCase().includes(query.toLowerCase())), [query])
  const toggle = (skill: string) => onChange(skills.includes(skill) ? skills.filter(item => item !== skill) : skills.length < 12 ? [...skills, skill] : skills)
  const addCustom = () => { const skill = custom.trim().slice(0, 40); if (skill && !skills.some(item => item.toLowerCase() === skill.toLowerCase()) && skills.length < 12) onChange([...skills, skill]); setCustom('') }
  return <div className="worker-skill-picker"><div className="worker-skill-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search the available skills" /></div><div className="worker-skill-library">{matches.map(skill => <button type="button" onClick={() => toggle(skill)} className={skills.includes(skill) ? 'selected' : ''} key={skill}>{skills.includes(skill) && <Check size={14} />}{skill}</button>)}</div><div className="worker-custom-skill"><input value={custom} onChange={event => setCustom(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') { event.preventDefault(); addCustom() } }} maxLength={40} placeholder="Add a skill not listed" /><button type="button" onClick={addCustom}><Plus size={16} /> Add</button></div><div className="worker-selected-skills">{skills.map(skill => <span key={skill}>{skill}<button type="button" onClick={() => toggle(skill)} aria-label={`Remove ${skill}`}><X size={13} /></button></span>)}</div><small>{skills.length}/12 skills selected</small></div>
}
