import jwt from 'jsonwebtoken'
import request from 'supertest'
import { beforeEach, describe, expect, it, vi } from 'vitest'

process.env.NODE_ENV = 'test'
process.env.JWT_SECRET = 'test-only-jwt-secret-that-is-long-enough'
process.env.ADMIN_SETUP_SECRET = 'test-only-admin-setup-secret'

const prismaMock = vi.hoisted(() => ({
  $transaction: vi.fn(),
  conversation: { create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), update: vi.fn() },
  dailyChallenge: { create: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  job: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), count: vi.fn() },
  jobApplication: { create: vi.fn() },
  message: { create: vi.fn(), updateMany: vi.fn() },
  notification: { create: vi.fn(), findMany: vi.fn(), updateMany: vi.fn() },
  portfolioItem: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn() },
  report: { create: vi.fn(), findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), count: vi.fn() },
  user: { count: vi.fn(), create: vi.fn(), findFirst: vi.fn(), findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  workerProfile: { findUnique: vi.fn(), upsert: vi.fn() },
}))

vi.mock('@prisma/client', () => ({
  PrismaClient: class PrismaClient { constructor() { return prismaMock } },
  UserRole: { WORKER: 'WORKER', CLIENT: 'CLIENT', ADMIN: 'ADMIN' },
}))

const { app } = await import('../../server/index.js')

const worker = { id: 'worker-1', name: 'Amina Worker', email: 'amina@example.test', role: 'WORKER', persona: 'student' }
const client = { id: 'client-1', name: 'Kiboko Studio', email: 'client@example.test', role: 'CLIENT', persona: 'client' }
const admin = { id: 'admin-1', name: 'Admin User', email: 'admin@example.test', role: 'ADMIN', persona: 'administrator' }
const tokenFor = (user) => jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' })
const authenticated = (user) => ({ Authorization: `Bearer ${tokenFor(user)}` })

beforeEach(() => {
  vi.clearAllMocks()
  for (const group of Object.values(prismaMock)) {
    if (group && typeof group === 'object') for (const fn of Object.values(group)) fn?.mockReset?.()
  }
})

describe('authentication and access control', () => {
  it('rejects incomplete worker registration before database work', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'A', email: 'not-an-email', password: 'short', persona: 'student', skills: [] })
    expect(response.status).toBe(400)
    expect(response.body.message).toMatch(/name/i)
    expect(prismaMock.user.create).not.toHaveBeenCalled()
  })

  it('requires skills for worker registration', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'Amina Worker', email: 'amina@example.test', password: 'secure-pass-123', persona: 'student', skills: [] })
    expect(response.status).toBe(400)
    expect(response.body.message).toMatch(/skill/i)
  })

  it('creates a worker and its profile without exposing a password hash', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null)
    prismaMock.user.create.mockResolvedValue(worker)
    const response = await request(app).post('/api/auth/register').send({ name: worker.name, email: worker.email, password: 'secure-pass-123', persona: 'student', skills: ['Welding', 'Welding'] })
    expect(response.status).toBe(201)
    expect(response.body.user).toMatchObject({ email: worker.email, role: 'worker' })
    expect(response.body.user).not.toHaveProperty('passwordHash')
    expect(prismaMock.user.create.mock.calls[0][0].data.workerProfile.create.skills).toEqual(['Welding'])
  })

  it('rejects duplicate registration', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    const response = await request(app).post('/api/auth/register').send({ name: worker.name, email: worker.email, password: 'secure-pass-123', persona: 'student', skills: ['Welding'] })
    expect(response.status).toBe(409)
    expect(response.body.message).toMatch(/already exists/i)
  })

  it('rejects protected routes with no token, invalid token, or wrong role', async () => {
    expect((await request(app).get('/api/jobs')).status).toBe(401)
    expect((await request(app).get('/api/jobs').set('Authorization', 'Bearer invalid-token')).status).toBe(401)
    prismaMock.user.findUnique.mockResolvedValue(client)
    expect((await request(app).get('/api/jobs').set(authenticated(client))).status).toBe(403)
  })

  it('prevents admins from reading member conversations', async () => {
    prismaMock.user.findUnique.mockResolvedValue(admin)
    const response = await request(app).get('/api/conversations').set(authenticated(admin))
    expect(response.status).toBe(403)
    expect(response.body.message).toMatch(/workers and clients/i)
  })
})

describe('jobs, applications and private messaging', () => {
  it('validates client job budget boundaries and creates a pending job', async () => {
    prismaMock.user.findUnique.mockResolvedValue(client)
    const bad = await request(app).post('/api/jobs').set(authenticated(client)).send({ title: 'Repair cooker', description: 'A detailed repair description that is long enough.', category: 'Technical & Trades', arrangement: 'On-site', budget: 499 })
    expect(bad.status).toBe(400)
    prismaMock.job.create.mockResolvedValue({ id: 'job-1', status: 'PENDING_REVIEW' })
    const good = await request(app).post('/api/jobs').set(authenticated(client)).send({ title: 'Repair cooker', description: 'A detailed repair description that is long enough.', category: 'Technical & Trades', arrangement: 'On-site', budget: 6500 })
    expect(good.status).toBe(201)
    expect(prismaMock.job.create.mock.calls[0][0].data).toMatchObject({ clientId: client.id, budget: 6500 })
  })

  it('only returns approved jobs to a worker', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.job.findMany.mockResolvedValue([])
    const response = await request(app).get('/api/jobs').set(authenticated(worker))
    expect(response.status).toBe(200)
    expect(response.body).toEqual({ jobs: [] })
    expect(prismaMock.job.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { status: 'OPEN' } }))
  })

  it('creates an application, private conversation, initial message and client notification', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.job.findUnique.mockResolvedValue({ id: 'job-1', title: 'Fix office lights', status: 'OPEN', clientId: client.id })
    prismaMock.jobApplication.create.mockResolvedValue({ id: 'application-1' })
    prismaMock.conversation.create.mockResolvedValue({ id: 'conversation-1' })
    const response = await request(app).post('/api/jobs/job-1/applications').set(authenticated(worker)).send({ coverNote: 'I have electrical wiring experience and can safely complete this work.' })
    expect(response.status).toBe(201)
    expect(response.body.conversationId).toBe('conversation-1')
    expect(prismaMock.conversation.create).toHaveBeenCalledWith({ data: { applicationId: 'application-1', clientId: client.id, workerId: worker.id } })
    expect(prismaMock.message.create).toHaveBeenCalled()
    expect(prismaMock.notification.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ userId: client.id }) }))
  })

  it('prevents duplicate applications', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.job.findUnique.mockResolvedValue({ id: 'job-1', title: 'Fix office lights', status: 'OPEN', clientId: client.id })
    prismaMock.jobApplication.create.mockRejectedValue({ code: 'P2002' })
    const response = await request(app).post('/api/jobs/job-1/applications').set(authenticated(worker)).send({})
    expect(response.status).toBe(409)
    expect(response.body.message).toMatch(/already applied/i)
  })

  it('does not allow a worker to send blank or overlong messages', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.conversation.findFirst.mockResolvedValue({ id: 'conversation-1', clientId: client.id, workerId: worker.id, client, worker, messages: [] })
    expect((await request(app).post('/api/conversations/conversation-1/messages').set(authenticated(worker)).send({ body: ' ' })).status).toBe(400)
    expect((await request(app).post('/api/conversations/conversation-1/messages').set(authenticated(worker)).send({ body: 'x'.repeat(2001) })).status).toBe(400)
  })
})

describe('moderation, reporting and evidence safeguards', () => {
  it('limits admin job status changes to known states', async () => {
    prismaMock.user.findUnique.mockResolvedValue(admin)
    const invalid = await request(app).patch('/api/admin/jobs/job-1/status').set(authenticated(admin)).send({ status: 'PUBLISHED_FOREVER' })
    expect(invalid.status).toBe(400)
  })

  it('requires a valid report reason and the referenced job', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    const badReason = await request(app).post('/api/reports').set(authenticated(worker)).send({ jobId: 'job-1', reason: 'x' })
    expect(badReason.status).toBe(400)
    prismaMock.job.findUnique.mockResolvedValue(null)
    const missingJob = await request(app).post('/api/reports').set(authenticated(worker)).send({ jobId: 'missing', reason: 'Misleading job details' })
    expect(missingJob.status).toBe(404)
  })

  it('requires portfolio evidence before a worker completes a daily challenge', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.dailyChallenge.findFirst.mockResolvedValue({ id: 'challenge-1', userId: worker.id, status: 'ACTIVE' })
    prismaMock.portfolioItem.findUnique.mockResolvedValue(null)
    const response = await request(app).patch('/api/worker/daily-challenge/challenge-1').set(authenticated(worker)).send({ status: 'COMPLETED' })
    expect(response.status).toBe(400)
    expect(response.body.message).toMatch(/portfolio evidence/i)
  })

  it('returns and marks only the logged-in member notifications as read', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.notification.findMany.mockResolvedValue([{ id: 'notification-1', userId: worker.id, title: 'New message' }])
    const list = await request(app).get('/api/notifications').set(authenticated(worker))
    expect(list.status).toBe(200)
    expect(list.body.notifications).toHaveLength(1)
    const mark = await request(app).patch('/api/notifications/read').set(authenticated(worker)).send({ ids: ['notification-1'] })
    expect(mark.status).toBe(200)
    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith(expect.objectContaining({ where: expect.objectContaining({ userId: worker.id, id: { in: ['notification-1'] } }) }))
  })

  it('validates worker profile payout and availability boundaries', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    const invalidHours = await request(app).patch('/api/worker/profile').set(authenticated(worker)).send({ availabilityHours: 0 })
    expect(invalidHours.status).toBe(400)
    const invalidPayout = await request(app).patch('/api/worker/profile').set(authenticated(worker)).send({ payoutMethod: 'Cash under the table' })
    expect(invalidPayout.status).toBe(400)
    const invalidPhone = await request(app).patch('/api/worker/profile').set(authenticated(worker)).send({ payoutPhone: 'not-a-number' })
    expect(invalidPhone.status).toBe(400)
  })

  it('returns an existing daily challenge instead of generating a duplicate for the same day', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    prismaMock.dailyChallenge.findUnique.mockResolvedValue({ id: 'challenge-1', title: 'Weld a T-joint', source: 'gemini', skillFocus: ['Welding'] })
    prismaMock.workerProfile.findUnique.mockResolvedValue({ skills: ['Welding'] })
    const response = await request(app).get('/api/worker/daily-challenge').set(authenticated(worker))
    expect(response.status).toBe(200)
    expect(response.body.challenge.id).toBe('challenge-1')
    expect(prismaMock.dailyChallenge.create).not.toHaveBeenCalled()
  })

  it('rejects a portfolio entry with insufficient evidence detail', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    const response = await request(app).post('/api/worker/portfolio').set(authenticated(worker)).send({ title: 'x', description: 'too short' })
    expect(response.status).toBe(400)
    expect(response.body.message).toMatch(/portfolio title/i)
  })

  it('lets an admin approve an awaiting-review job and returns the updated record', async () => {
    prismaMock.user.findUnique.mockResolvedValue(admin)
    prismaMock.job.update.mockResolvedValue({ id: 'job-1', status: 'OPEN' })
    const response = await request(app).patch('/api/admin/jobs/job-1/status').set(authenticated(admin)).send({ status: 'OPEN' })
    expect(response.status).toBe(200)
    expect(response.body.job.status).toBe('OPEN')
  })

  it('lets an admin resolve a report and cancel the linked job', async () => {
    prismaMock.user.findUnique.mockResolvedValue(admin)
    prismaMock.report.findUnique.mockResolvedValue({ id: 'report-1', jobId: 'job-1', status: 'OPEN' })
    prismaMock.job.update.mockResolvedValue({ id: 'job-1', status: 'CANCELLED' })
    prismaMock.report.update.mockResolvedValue({ id: 'report-1', status: 'RESOLVED' })
    const response = await request(app).patch('/api/admin/reports/report-1').set(authenticated(admin)).send({ status: 'RESOLVED', jobAction: 'CANCEL' })
    expect(response.status).toBe(200)
    expect(prismaMock.job.update).toHaveBeenCalledWith({ where: { id: 'job-1' }, data: { status: 'CANCELLED' } })
  })

  it('denies clients and workers access to administrator directories', async () => {
    prismaMock.user.findUnique.mockResolvedValue(worker)
    const response = await request(app).get('/api/admin/users').set(authenticated(worker))
    expect(response.status).toBe(403)
    expect(response.body.message).toMatch(/administrator/i)
  })
})
