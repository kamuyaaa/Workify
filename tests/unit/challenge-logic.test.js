import { describe, expect, it, vi } from 'vitest'

process.env.NODE_ENV = 'test'

const prismaMock = vi.hoisted(() => ({ user: { findUnique: vi.fn() } }))

vi.mock('@prisma/client', () => ({
  PrismaClient: class PrismaClient { constructor() { return prismaMock } },
  UserRole: { WORKER: 'WORKER', CLIENT: 'CLIENT', ADMIN: 'ADMIN' },
}))

const { cleanChallenge, fallbackChallenge, normaliseSkills, safeUser, skillLibrary } = await import('../../server/index.js')

describe('challenge and profile business rules', () => {
  it('normalises skills, removes duplicates, trims values and caps the list', () => {
    const input = [' React ', 'React', '', 24, ...Array.from({ length: 15 }, (_, index) => `Skill ${index}`)]
    const result = normaliseSkills(input)
    expect(result).toContain('React')
    expect(result.filter((skill) => skill === 'React')).toHaveLength(1)
    expect(result).toHaveLength(12)
    expect(result.every((skill) => skill.length <= 40)).toBe(true)
  })

  it('rejects non-array skill input without throwing', () => {
    expect(normaliseSkills(null)).toEqual([])
    expect(normaliseSkills('Welding')).toEqual([])
  })

  it('returns a useful fallback when a worker has no saved skills', () => {
    const challenge = fallbackChallenge([])
    expect(challenge.title).toMatch(/Choose skills/i)
    expect(challenge.skillFocus).toEqual([])
    expect(challenge.source).toBe('fallback')
  })

  it('creates a safe, trade-specific welding challenge', () => {
    const challenge = fallbackChallenge(['Welding'])
    expect(challenge.title).toMatch(/T-joint/i)
    expect(challenge.deliverables.join(' ')).toMatch(/photograph|video/i)
    expect(challenge.skillFocus).toEqual(['Welding'])
  })

  it('creates a web challenge with screenshots and a repository link', () => {
    const challenge = fallbackChallenge(['Web Development'])
    expect(challenge.title).toMatch(/car-sales/i)
    expect(challenge.deliverables.join(' ')).toMatch(/GitHub/i)
  })

  it('sanitises malformed AI output using the selected skill fallback', () => {
    const challenge = cleanChallenge({ title: 'x', estimatedMinutes: 999, objectives: 'bad' }, 'Plumbing', 'gemini')
    expect(challenge.title).toMatch(/pipe connection/i)
    expect(challenge.estimatedMinutes).toBe(60)
    expect(challenge.skillFocus).toEqual(['Plumbing'])
  })

  it('keeps valid bounded AI challenge values', () => {
    const challenge = cleanChallenge({
      title: 'Create a labelled plumbing practice board',
      description: 'Build a small, safe practice board that shows tidy plumbing connections and document the result clearly.',
      objectives: ['Plan the layout', 'Build the practice board', 'Document the result'],
      deliverables: ['Three photographs', 'A process note', 'A materials list'],
      estimatedMinutes: 90,
    }, 'Plumbing', 'gemini')
    expect(challenge.source).toBe('gemini')
    expect(challenge.estimatedMinutes).toBe(90)
    expect(challenge.objectives).toHaveLength(3)
  })

  it('only exposes safe user fields to the browser', () => {
    const user = safeUser({ id: 'user-1', name: 'Amina', email: 'amina@example.com', role: 'WORKER', persona: 'student', passwordHash: 'secret' })
    expect(user).toEqual({ id: 'user-1', name: 'Amina', email: 'amina@example.com', role: 'worker', persona: 'student' })
    expect(user).not.toHaveProperty('passwordHash')
  })

  it('provides a broad worker skill library', () => {
    expect(skillLibrary.length).toBeGreaterThanOrEqual(39)
    expect(skillLibrary).toEqual(expect.arrayContaining(['Welding', 'Web Development', 'Plumbing']))
  })
})
