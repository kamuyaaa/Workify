import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import crypto from 'crypto'
import express from 'express'
import { mkdir, writeFile } from 'fs/promises'
import jwt from 'jsonwebtoken'
import path from 'path'
import { PrismaClient, UserRole } from '@prisma/client'

const app = express()
const prisma = new PrismaClient()
const port = process.env.PORT || process.env.API_PORT || 3001
const jwtSecret = process.env.JWT_SECRET
const adminSetupSecret = process.env.ADMIN_SETUP_SECRET
const geminiApiKey = process.env.GEMINI_API_KEY
const geminiModel = process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite'
const uploadDirectory = path.join(process.cwd(), 'uploads')
const apiPublicOrigin = process.env.API_PUBLIC_ORIGIN || `http://localhost:${port}`
const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME
const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY
const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET
const cloudinaryEnabled = Boolean(cloudinaryCloudName && cloudinaryApiKey && cloudinaryApiSecret)

if (!jwtSecret) throw new Error('JWT_SECRET is required. Add it to .env before starting the API.')
if (!adminSetupSecret) throw new Error('ADMIN_SETUP_SECRET is required. Add it to .env before starting the API.')

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(origin => origin.trim()).filter(Boolean)
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(new Error('This origin is not allowed to access the Workify API.'))
  },
}))
app.use(express.json({ limit: '6mb' }))
app.use('/uploads', express.static(uploadDirectory))

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const safeUser = ({ id, name, email, role, persona }) => ({ id, name, email, role: role.toLowerCase(), persona })
const createToken = (user) => jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' })
const secretsMatch = (submitted, expected) => {
  const submittedBuffer = Buffer.from(submitted)
  const expectedBuffer = Buffer.from(expected)
  return submittedBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(submittedBuffer, expectedBuffer)
}

const storeImage = async (dataUrl, userId, category) => {
  if (cloudinaryEnabled) {
    const timestamp = Math.floor(Date.now() / 1000)
    const folder = `workify/${category}`
    const publicId = `${userId}-${crypto.randomUUID()}`
    const signature = crypto.createHash('sha1').update(`folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${cloudinaryApiSecret}`).digest('hex')
    const form = new FormData()
    form.append('file', dataUrl)
    form.append('api_key', cloudinaryApiKey)
    form.append('timestamp', String(timestamp))
    form.append('folder', folder)
    form.append('public_id', publicId)
    form.append('signature', signature)
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`, { method: 'POST', body: form })
    const body = await response.json()
    if (!response.ok || !body.secure_url) throw new Error(body.error?.message || 'Cloud image storage failed.')
    return body.secure_url
  }
  if (process.env.NODE_ENV === 'production') throw new Error('Image storage is not configured. Add the Cloudinary environment variables.')
  await mkdir(uploadDirectory, { recursive: true })
  const imageType = dataUrl.match(/^data:image\/(png|jpeg|webp);base64,/)
  const extension = imageType?.[1] === 'jpeg' ? 'jpg' : imageType?.[1]
  const filename = `${userId}-${category}-${crypto.randomUUID()}.${extension}`
  await writeFile(path.join(uploadDirectory, filename), Buffer.from(dataUrl.split(',')[1], 'base64'))
  return `${apiPublicOrigin}/uploads/${filename}`
}

const skillLibrary = ['Graphic Design', 'Brand Identity', 'Canva', 'Figma', 'UI/UX Design', 'Web Development', 'HTML & CSS', 'JavaScript', 'React', 'WordPress', 'Software Support', 'Content Writing', 'Copywriting', 'Social Media', 'SEO', 'Digital Marketing', 'Photography', 'Videography', 'Video Editing', 'Data Entry', 'Virtual Assistance', 'Customer Support', 'Research', 'Bookkeeping', 'Plumbing', 'Electrical Wiring', 'Appliance Repair', 'Painting', 'Welding', 'Cleaning', 'Catering', 'Baking', 'Farming', 'Tutoring', 'Mathematics', 'Science', 'Transport & Delivery', 'Tailoring', 'Hair & Beauty']
const normaliseSkills = (skills) => Array.isArray(skills) ? [...new Set(skills.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean).map(item => item.slice(0, 40)))].slice(0, 12) : []
const todayUtc = () => new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00.000Z`)

const pickSkill = (skills) => skills.length ? skills[Math.floor(Math.random() * skills.length)] : null
const fallbackChallenge = (skills) => {
  const primary = pickSkill(skills)
  if (!primary) return { title: 'Choose skills to unlock your first challenge', description: 'Add skills to your profile, then Workify will create a focused practical task from one skill you selected.', objectives: ['Choose at least one skill you genuinely want to demonstrate'], deliverables: ['Save your selected skills to your profile'], skillFocus: [], estimatedMinutes: 20, source: 'fallback' }
  const templates = {
    'Welding': { title: 'Practice a clean T-joint weld', description: 'Using safe workshop practice and scrap metal, prepare and weld a basic T-joint. Focus on joint preparation, a steady bead, and a clean finish.', deliverables: ['Clear before-and-after photographs of the T-joint', 'A short video showing your safe setup or finished bead', 'A brief note on materials, process, and what you would improve'] },
    'Web Development': { title: 'Build a simple car-sales landing page', description: 'Create a responsive one-page website for a fictional Kenyan car sales shop. Include a hero section, three vehicle cards, contact details, and a clear call to action.', deliverables: ['Desktop and mobile screenshots', 'A GitHub repository link or deployed project link', 'A short description of the layout and responsive choices'] },
    'HTML & CSS': { title: 'Create a responsive service-business website', description: 'Build a one-page website for a fictional local service business using semantic HTML and responsive CSS.', deliverables: ['Desktop and mobile screenshots', 'A GitHub repository or CodePen link', 'A short explanation of your layout and responsive styling'] },
    'JavaScript': { title: 'Build a simple booking-cost calculator', description: 'Create a small browser tool that lets a fictional service business calculate a booking total from user inputs.', deliverables: ['A screenshot or short screen-recording of the calculator working', 'A GitHub repository or CodePen link', 'A short note explaining the JavaScript logic'] },
    'React': { title: 'Build a vehicle-listing interface in React', description: 'Create a small React interface for a fictional car-sales shop with a vehicle list, filter, and enquiry button.', deliverables: ['Desktop and mobile screenshots', 'A GitHub repository or deployed link', 'A short explanation of your components and state'] },
    'Plumbing': { title: 'Assemble and test a small pipe connection', description: 'Using safe tools and suitable practice materials, assemble a simple pipe connection and demonstrate neat preparation and leak-checking technique.', deliverables: ['Clear photographs of the finished connection', 'A short video or photo sequence of the test', 'A short note on tools, materials, and safety checks'] },
    'Electrical Wiring': { title: 'Plan a safe single-light circuit demonstration', description: 'Create a clearly labelled, safety-first practice demonstration of a basic single-light circuit. Do not work on live mains power; use an approved training setup or diagram if needed.', deliverables: ['A labelled circuit diagram or photographs of a safe training setup', 'A short video or photo sequence of the test', 'A safety note explaining isolation and checks'] },
    'Photography': { title: 'Photograph a product story for a local business', description: 'Create a three-image product set for a fictional Kenyan small business, showing a hero image, detail image, and lifestyle image.', deliverables: ['Three edited photographs', 'A before-and-after edit comparison', 'A short note on lighting, composition, and editing choices'] },
    'Video Editing': { title: 'Edit a 20-second local-business promo', description: 'Create a short vertical promo for a fictional local business using your own or copyright-safe footage.', deliverables: ['A 20-second exported video', 'A link to the video or a short screen recording', 'A short note on pacing, captions, and audio choices'] },
  }
  const template = templates[primary] || { title: `Create a focused ${primary} mini-project`, description: `Create a small practical project that demonstrates one real ${primary} skill for a fictional Kenyan small business, community group, or service provider.`, deliverables: ['Photographs, screenshots, or a short video showing the finished work', 'A link to the work where relevant, such as GitHub, Drive, or a deployed site', 'A short description of the brief, your process, and the outcome'] }
  return { ...template, objectives: [`Demonstrate one practical ${primary} technique`, 'Complete a small, safe, clearly scoped outcome', 'Prepare honest evidence for your portfolio'], skillFocus: [primary], estimatedMinutes: 60, source: 'fallback' }
}

const cleanChallenge = (candidate, selectedSkill, source) => {
  const fallback = fallbackChallenge([selectedSkill])
  const list = (value, fallbackValue, limit) => Array.isArray(value) ? value.filter(item => typeof item === 'string').map(item => item.trim()).filter(Boolean).slice(0, limit) : fallbackValue
  return { title: typeof candidate?.title === 'string' && candidate.title.trim().length >= 6 ? candidate.title.trim().slice(0, 120) : fallback.title, description: typeof candidate?.description === 'string' && candidate.description.trim().length >= 30 ? candidate.description.trim().slice(0, 1200) : fallback.description, objectives: list(candidate?.objectives, fallback.objectives, 4), deliverables: list(candidate?.deliverables, fallback.deliverables, 4), skillFocus: [selectedSkill], estimatedMinutes: Number.isInteger(candidate?.estimatedMinutes) && candidate.estimatedMinutes >= 20 && candidate.estimatedMinutes <= 180 ? candidate.estimatedMinutes : fallback.estimatedMinutes, source }
}

const generateChallenge = async (skills) => {
  const selectedSkill = pickSkill(skills)
  if (!selectedSkill || !geminiApiKey) return fallbackChallenge(selectedSkill ? [selectedSkill] : [])
  const prompt = `Create one small, ethical, portfolio-building challenge for a Kenyan young worker. Use ONLY this selected skill: ${selectedSkill}. Do not combine it with other skills. Make the task practical and specific to the trade: for example welding can use a T-joint with photo/video evidence; web development can use a simple fictional car-sales website with screenshots and GitHub/deployed link. The task must be achievable alone in 20 to 180 minutes, use no real client data, and create an honest portfolio artefact. Deliverables must include suitable evidence such as photos/video for hands-on work or screenshots plus a GitHub/deployed link for digital work. Return only valid JSON with title, description, objectives (array of 3 strings), deliverables (array of 3 strings), and estimatedMinutes.`
  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent?key=${geminiApiKey}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.7, maxOutputTokens: 700 } }) })
    if (!response.ok) throw new Error(`Gemini returned ${response.status}`)
    const body = await response.json()
    return cleanChallenge(JSON.parse(body?.candidates?.[0]?.content?.parts?.[0]?.text), selectedSkill, 'gemini')
  } catch (error) {
    console.warn('Daily challenge AI generation failed; using local fallback.', error.message)
    return fallbackChallenge([selectedSkill])
  }
}

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, persona, skills } = req.body ?? {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const allowedPersonas = ['student', 'graduate', 'trainee', 'client']
  if (normalizedName.length < 2 || normalizedName.length > 80) return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' })
  if (!emailPattern.test(normalizedEmail) || normalizedEmail.length > 254) return res.status(400).json({ message: 'Enter a valid email address.' })
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be 8 to 128 characters.' })
  if (!allowedPersonas.includes(persona)) return res.status(400).json({ message: 'Choose an account type to continue.' })
  const selectedSkills = normaliseSkills(skills)
  if (persona !== 'client' && selectedSkills.length === 0) return res.status(400).json({ message: 'Choose at least one skill so Workify can personalise your portfolio challenges.' })
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (exists) return res.status(409).json({ message: 'An account already exists for this email.' })
  const role = persona === 'client' ? UserRole.CLIENT : UserRole.WORKER
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({ data: { name: normalizedName, email: normalizedEmail, passwordHash, role, persona, ...(role === UserRole.WORKER ? { workerProfile: { create: { skills: selectedSkills } } } : {}) } })
  return res.status(201).json({ token: createToken(user), user: safeUser(user) })
})

app.post('/api/auth/admin-setup', async (req, res) => {
  const { name, email, password, seedPassword } = req.body ?? {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  if (typeof seedPassword !== 'string' || seedPassword.length === 0 || !secretsMatch(seedPassword, adminSetupSecret)) return res.status(403).json({ message: 'The administrator setup password is incorrect.' })
  if (normalizedName.length < 2 || normalizedName.length > 80) return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' })
  if (!emailPattern.test(normalizedEmail) || normalizedEmail.length > 254) return res.status(400).json({ message: 'Enter a valid email address.' })
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be 8 to 128 characters.' })
  const existingAdmin = await prisma.user.findFirst({ where: { role: UserRole.ADMIN } })
  if (existingAdmin) return res.status(409).json({ message: 'An administrator has already been set up. Use the normal login page.' })
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (exists) return res.status(409).json({ message: 'An account already exists for this email.' })
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({ data: { name: normalizedName, email: normalizedEmail, passwordHash, role: UserRole.ADMIN, persona: 'administrator' } })
  return res.status(201).json({ message: 'Administrator account created. Please log in.', user: safeUser(user) })
})

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body ?? {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!emailPattern.test(normalizedEmail) || typeof password !== 'string') return res.status(400).json({ message: 'Enter your email and password.' })
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return res.status(401).json({ message: 'Incorrect email or password.' })
  return res.json({ token: createToken(user), user: safeUser(user) })
})

app.get('/api/auth/me', async (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user) return res.status(401).json({ message: 'Account not found.' })
    return res.json({ user: safeUser(user) })
  } catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }) }
})

const requireAdmin = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user || user.role !== UserRole.ADMIN) return res.status(403).json({ message: 'Administrator access required.' })
    req.admin = user
    next()
  } catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }) }
}

app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  const users = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, persona: true, createdAt: true },
    orderBy: [{ role: 'asc' }, { name: 'asc' }],
  })
  return res.json({ users: users.map(safeUser), total: users.length })
})

app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)
  const [totalMembers, workers, clients, administrators, newThisWeek, totalJobs, openJobs, pendingJobs, openReports] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: UserRole.WORKER } }),
    prisma.user.count({ where: { role: UserRole.CLIENT } }),
    prisma.user.count({ where: { role: UserRole.ADMIN } }),
    prisma.user.count({ where: { createdAt: { gte: weekStart } } }),
    prisma.job.count(),
    prisma.job.count({ where: { status: 'OPEN' } }),
    prisma.job.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.report.count({ where: { status: { in: ['OPEN', 'REVIEWING'] } } }),
  ])
  return res.json({ totalMembers, workers, clients, administrators, newThisWeek, totalJobs, openJobs, pendingJobs, openReports })
})

const requireClient = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user || user.role !== UserRole.CLIENT) return res.status(403).json({ message: 'Client access required.' })
    req.user = user
    next()
  } catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }) }
}

const requireWorker = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user || user.role !== UserRole.WORKER) return res.status(403).json({ message: 'Worker access required.' })
    req.user = user
    next()
  } catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }) }
}

const requireMember = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, jwtSecret)
    const user = await prisma.user.findUnique({ where: { id: payload.sub } })
    if (!user || user.role === UserRole.ADMIN) return res.status(403).json({ message: 'Only workers and clients can use job conversations.' })
    req.user = user
    next()
  } catch { return res.status(401).json({ message: 'Your session has expired. Please log in again.' }) }
}

app.get('/api/notifications', requireMember, async (req, res) => {
  const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 30 })
  return res.json({ notifications })
})

app.patch('/api/notifications/read', requireMember, async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter(id => typeof id === 'string') : null
  await prisma.notification.updateMany({ where: { userId: req.user.id, readAt: null, ...(ids ? { id: { in: ids } } : {}) }, data: { readAt: new Date() } })
  return res.json({ ok: true })
})

app.post('/api/jobs', requireClient, async (req, res) => {
  const { title, description, category, arrangement, budget, deadline } = req.body ?? {}
  const normalizedTitle = typeof title === 'string' ? title.trim() : ''
  const normalizedDescription = typeof description === 'string' ? description.trim() : ''
  const normalizedCategory = typeof category === 'string' ? category.trim() : ''
  const normalizedArrangement = typeof arrangement === 'string' ? arrangement.trim() : ''
  const normalizedBudget = Number(budget)
  const parsedDeadline = deadline ? new Date(deadline) : null
  if (normalizedTitle.length < 4 || normalizedTitle.length > 120) return res.status(400).json({ message: 'Enter a job title between 4 and 120 characters.' })
  if (normalizedDescription.length < 20 || normalizedDescription.length > 3000) return res.status(400).json({ message: 'Describe the job in 20 to 3,000 characters.' })
  if (!normalizedCategory || !normalizedArrangement) return res.status(400).json({ message: 'Choose a skill category and work arrangement.' })
  if (!Number.isInteger(normalizedBudget) || normalizedBudget < 500 || normalizedBudget > 10000000) return res.status(400).json({ message: 'Enter a valid budget of at least KSh 500.' })
  if (parsedDeadline && Number.isNaN(parsedDeadline.valueOf())) return res.status(400).json({ message: 'Enter a valid deadline.' })
  const job = await prisma.job.create({ data: { title: normalizedTitle, description: normalizedDescription, category: normalizedCategory, arrangement: normalizedArrangement, budget: normalizedBudget, deadline: parsedDeadline, clientId: req.user.id } })
  return res.status(201).json({ job })
})

app.get('/api/jobs/mine', requireClient, async (req, res) => {
  const jobs = await prisma.job.findMany({ where: { clientId: req.user.id }, include: { _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' } })
  return res.json({ jobs })
})

app.get('/api/jobs', requireWorker, async (_req, res) => {
  const jobs = await prisma.job.findMany({
    where: { status: 'OPEN' },
    include: { client: { select: { name: true } }, _count: { select: { applications: true } } },
    orderBy: { createdAt: 'desc' },
  })
  return res.json({ jobs })
})

app.get('/api/worker/profile', requireWorker, async (req, res) => {
  const profile = await prisma.workerProfile.upsert({
    where: { userId: req.user.id },
    update: {},
    create: { userId: req.user.id },
  })
  return res.json({ user: safeUser(req.user), profile })
})

app.post('/api/worker/profile/image', requireWorker, async (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : ''
  const match = dataUrl.match(/^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)
  if (!match) return res.status(400).json({ message: 'Choose a PNG, JPEG, or WebP image.' })
  const image = Buffer.from(match[3], 'base64')
  if (!image.length || image.length > 4 * 1024 * 1024) return res.status(400).json({ message: 'Choose an image smaller than 4 MB.' })
  const imageUrl = await storeImage(dataUrl, req.user.id, 'profiles')
  const profile = await prisma.workerProfile.upsert({
    where: { userId: req.user.id },
    update: { imageUrl },
    create: { userId: req.user.id, imageUrl },
  })
  return res.status(201).json({ imageUrl: profile.imageUrl })
})

app.patch('/api/worker/profile', requireWorker, async (req, res) => {
  const { name, headline, location, bio, skills, available, availabilityHours, profileVisible, messageAlerts, applicationAlerts, payoutMethod, payoutPhone } = req.body ?? {}
  const updateUser = {}
  const updateProfile = {}
  if (typeof name === 'string') {
    const normalizedName = name.trim()
    if (normalizedName.length < 2 || normalizedName.length > 80) return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' })
    updateUser.name = normalizedName
  }
  for (const [key, value, limit] of [['headline', headline, 100], ['location', location, 100], ['bio', bio, 1200]]) {
    if (typeof value === 'string') updateProfile[key] = value.trim().slice(0, limit) || null
  }
  if (Array.isArray(skills)) updateProfile.skills = normaliseSkills(skills)
  if (typeof available === 'boolean') updateProfile.available = available
  if (typeof profileVisible === 'boolean') updateProfile.profileVisible = profileVisible
  if (typeof messageAlerts === 'boolean') updateProfile.messageAlerts = messageAlerts
  if (typeof applicationAlerts === 'boolean') updateProfile.applicationAlerts = applicationAlerts
  if (typeof payoutMethod === 'string') {
    const method = payoutMethod.trim()
    if (method && !['M-Pesa', 'Bank transfer'].includes(method)) return res.status(400).json({ message: 'Choose a valid payout method.' })
    updateProfile.payoutMethod = method || null
  }
  if (typeof payoutPhone === 'string') {
    const phone = payoutPhone.trim()
    if (phone && !/^\+?[0-9]{9,15}$/.test(phone.replace(/[\s-]/g, ''))) return res.status(400).json({ message: 'Enter a valid payout phone number.' })
    updateProfile.payoutPhone = phone || null
  }
  if (availabilityHours !== undefined) {
    const hours = Number(availabilityHours)
    if (!Number.isInteger(hours) || hours < 1 || hours > 80) return res.status(400).json({ message: 'Availability must be between 1 and 80 hours per week.' })
    updateProfile.availabilityHours = hours
  }
  const [user, profile] = await prisma.$transaction([
    prisma.user.update({ where: { id: req.user.id }, data: updateUser }),
    prisma.workerProfile.upsert({ where: { userId: req.user.id }, update: updateProfile, create: { userId: req.user.id, ...updateProfile } }),
  ])
  return res.json({ user: safeUser(user), profile })
})

app.get('/api/worker/skills', requireWorker, (_req, res) => res.json({ skills: skillLibrary }))

app.get('/api/worker/daily-challenge', requireWorker, async (req, res) => {
  const challengeDate = todayUtc()
  const existing = await prisma.dailyChallenge.findUnique({ where: { userId_challengeDate: { userId: req.user.id, challengeDate } } })
  const profile = await prisma.workerProfile.findUnique({ where: { userId: req.user.id }, select: { skills: true } })
  const isLegacyGeneric = existing?.source === 'fallback' && (existing.title.startsWith('Create a mini ') || existing.skillFocus.includes('a practical skill you want to develop'))
  if (existing && !isLegacyGeneric) return res.json({ challenge: existing })
  const challenge = await generateChallenge(profile?.skills ?? [])
  if (existing) {
    const refreshed = await prisma.dailyChallenge.update({ where: { id: existing.id }, data: challenge })
    return res.json({ challenge: refreshed })
  }
  const created = await prisma.dailyChallenge.create({ data: { userId: req.user.id, challengeDate, ...challenge } })
  return res.status(201).json({ challenge: created })
})

app.patch('/api/worker/daily-challenge/:challengeId', requireWorker, async (req, res) => {
  const status = req.body?.status
  if (!['ACTIVE', 'COMPLETED', 'SKIPPED'].includes(status)) return res.status(400).json({ message: 'Choose a valid challenge status.' })
  const challenge = await prisma.dailyChallenge.findFirst({ where: { id: req.params.challengeId, userId: req.user.id } })
  if (!challenge) return res.status(404).json({ message: 'Daily challenge not found.' })
  if (status === 'COMPLETED') {
    const evidence = await prisma.portfolioItem.findUnique({ where: { challengeId: challenge.id } })
    if (!evidence) return res.status(400).json({ message: 'Add portfolio evidence for this challenge before marking it complete.' })
  }
  const updated = await prisma.dailyChallenge.update({ where: { id: challenge.id }, data: { status } })
  return res.json({ challenge: updated })
})

app.get('/api/worker/portfolio', requireWorker, async (req, res) => {
  const items = await prisma.portfolioItem.findMany({ where: { ownerId: req.user.id }, orderBy: { createdAt: 'desc' }, include: { challenge: { select: { title: true } } } })
  return res.json({ items })
})

app.post('/api/worker/portfolio/image', requireWorker, async (req, res) => {
  const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : ''
  const match = dataUrl.match(/^data:(image\/(png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/)
  if (!match) return res.status(400).json({ message: 'Choose a PNG, JPEG, or WebP image.' })
  const image = Buffer.from(match[3], 'base64')
  if (!image.length || image.length > 4 * 1024 * 1024) return res.status(400).json({ message: 'Choose an image smaller than 4 MB.' })
  const imageUrl = await storeImage(dataUrl, req.user.id, 'portfolio')
  return res.status(201).json({ imageUrl })
})

app.post('/api/worker/portfolio', requireWorker, async (req, res) => {
  const { title, description, category, imageUrl, linkUrl, skills, challengeId } = req.body ?? {}
  const normalizedTitle = typeof title === 'string' ? title.trim() : ''
  const normalizedDescription = typeof description === 'string' ? description.trim() : ''
  if (normalizedTitle.length < 3 || normalizedTitle.length > 120) return res.status(400).json({ message: 'Enter a portfolio title between 3 and 120 characters.' })
  if (normalizedDescription.length < 20 || normalizedDescription.length > 1500) return res.status(400).json({ message: 'Describe the evidence in 20 to 1,500 characters.' })
  let challenge = null
  if (challengeId) {
    challenge = await prisma.dailyChallenge.findFirst({ where: { id: challengeId, userId: req.user.id, status: { in: ['ACTIVE', 'COMPLETED'] } } })
    if (!challenge) return res.status(400).json({ message: 'This challenge is not available for portfolio evidence.' })
  }
  const item = await prisma.portfolioItem.create({ data: { title: normalizedTitle, description: normalizedDescription, category: typeof category === 'string' ? category.trim().slice(0, 80) || null : null, imageUrl: typeof imageUrl === 'string' ? imageUrl.trim().slice(0, 1000) || null : null, linkUrl: typeof linkUrl === 'string' ? linkUrl.trim().slice(0, 1000) || null : null, skills: normaliseSkills(skills), challengeId: challenge?.id ?? null, published: true, ownerId: req.user.id }, include: { challenge: { select: { title: true } } } })
  const completedChallenge = challenge?.status === 'ACTIVE'
    ? await prisma.dailyChallenge.update({ where: { id: challenge.id }, data: { status: 'COMPLETED' } })
    : challenge
  return res.status(201).json({ item, challenge: completedChallenge })
})

app.post('/api/jobs/:jobId/applications', requireWorker, async (req, res) => {
  const job = await prisma.job.findUnique({ where: { id: req.params.jobId } })
  if (!job || job.status !== 'OPEN') return res.status(404).json({ message: 'This opportunity is no longer available.' })
  const coverNote = (typeof req.body?.coverNote === 'string' ? req.body.coverNote.trim().slice(0, 2000) : '') || `Hello, I am interested in ${job.title} and would be glad to discuss how I can help.`
  try {
    const application = await prisma.jobApplication.create({ data: { jobId: job.id, workerId: req.user.id, coverNote } })
    const conversation = await prisma.conversation.create({ data: { applicationId: application.id, clientId: job.clientId, workerId: req.user.id } })
    await prisma.message.create({ data: { conversationId: conversation.id, senderId: req.user.id, body: coverNote || `Hello, I am interested in “${job.title}” and would be glad to discuss how I can help.` } })
    await prisma.notification.create({ data: { userId: job.clientId, title: 'New application received', body: `${req.user.name} applied for “${job.title}”.` } })
    return res.status(201).json({ application, conversationId: conversation.id })
  } catch (error) {
    if (error?.code === 'P2002') return res.status(409).json({ message: 'You have already applied for this job. Open Messages to continue the conversation.' })
    throw error
  }
})

const conversationForMember = (conversationId, userId) => prisma.conversation.findFirst({
  where: { id: conversationId, OR: [{ clientId: userId }, { workerId: userId }] },
  include: { application: { include: { job: true } }, client: { select: { id: true, name: true, email: true } }, worker: { select: { id: true, name: true, email: true } }, messages: { orderBy: { createdAt: 'asc' } } },
})

app.get('/api/conversations', requireMember, async (req, res) => {
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ clientId: req.user.id }, { workerId: req.user.id }] },
    include: { application: { include: { job: { select: { title: true } } } }, client: { select: { id: true, name: true, email: true } }, worker: { select: { id: true, name: true, email: true } }, messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
    orderBy: { updatedAt: 'desc' },
  })
  return res.json({ conversations: conversations.map(conversation => ({ ...conversation, otherUser: conversation.clientId === req.user.id ? conversation.worker : conversation.client, latestMessage: conversation.messages[0] ?? null })) })
})

app.get('/api/conversations/:conversationId', requireMember, async (req, res) => {
  const conversation = await conversationForMember(req.params.conversationId, req.user.id)
  if (!conversation) return res.status(404).json({ message: 'Conversation not found.' })
  await prisma.message.updateMany({ where: { conversationId: conversation.id, senderId: { not: req.user.id }, readAt: null }, data: { readAt: new Date() } })
  return res.json({ conversation, otherUser: conversation.clientId === req.user.id ? conversation.worker : conversation.client })
})

app.post('/api/conversations/:conversationId/messages', requireMember, async (req, res) => {
  const conversation = await conversationForMember(req.params.conversationId, req.user.id)
  if (!conversation) return res.status(404).json({ message: 'Conversation not found.' })
  const body = typeof req.body?.body === 'string' ? req.body.body.trim() : ''
  if (!body || body.length > 2000) return res.status(400).json({ message: 'Write a message between 1 and 2,000 characters.' })
  const message = await prisma.message.create({ data: { conversationId: conversation.id, senderId: req.user.id, body } })
  await prisma.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } })
  const recipientId = conversation.clientId === req.user.id ? conversation.workerId : conversation.clientId
  const senderName = conversation.clientId === req.user.id ? conversation.client.name : conversation.worker.name
  const recipientProfile = recipientId === conversation.workerId
    ? await prisma.workerProfile.findUnique({ where: { userId: recipientId }, select: { messageAlerts: true } })
    : null
  if (recipientProfile?.messageAlerts !== false) {
    await prisma.notification.create({ data: { userId: recipientId, title: 'New message', body: `${senderName}: ${body.slice(0, 120)}` } })
  }
  return res.status(201).json({ message })
})

app.get('/api/admin/jobs', requireAdmin, async (_req, res) => {
  const jobs = await prisma.job.findMany({ include: { client: { select: { name: true, email: true } }, _count: { select: { applications: true } } }, orderBy: { createdAt: 'desc' } })
  return res.json({ jobs, total: jobs.length })
})

app.patch('/api/admin/jobs/:jobId/status', requireAdmin, async (req, res) => {
  const allowedStatuses = ['OPEN', 'CLOSED', 'CANCELLED', 'PENDING_REVIEW']
  const status = req.body?.status
  if (!allowedStatuses.includes(status)) return res.status(400).json({ message: 'Choose a valid job status.' })
  const job = await prisma.job.update({ where: { id: req.params.jobId }, data: { status } }).catch(() => null)
  if (!job) return res.status(404).json({ message: 'Job not found.' })
  return res.json({ job })
})

app.post('/api/reports', requireMember, async (req, res) => {
  const { jobId, reason, details } = req.body ?? {}
  const normalizedReason = typeof reason === 'string' ? reason.trim() : ''
  const normalizedDetails = typeof details === 'string' ? details.trim() : ''
  if (!jobId || typeof jobId !== 'string') return res.status(400).json({ message: 'Choose the job you want to report.' })
  if (normalizedReason.length < 3 || normalizedReason.length > 120) return res.status(400).json({ message: 'Give a short report reason between 3 and 120 characters.' })
  if (normalizedDetails.length > 1500) return res.status(400).json({ message: 'Report details must be 1,500 characters or fewer.' })
  const job = await prisma.job.findUnique({ where: { id: jobId } })
  if (!job) return res.status(404).json({ message: 'Job not found.' })
  const report = await prisma.report.create({ data: { jobId, reporterId: req.user.id, reason: normalizedReason, details: normalizedDetails || null } })
  return res.status(201).json({ report })
})

app.get('/api/admin/reports', requireAdmin, async (_req, res) => {
  const reports = await prisma.report.findMany({
    include: { reporter: { select: { name: true, email: true, role: true } }, job: { include: { client: { select: { name: true, email: true } } } } },
    orderBy: { createdAt: 'desc' },
  })
  return res.json({ reports })
})

app.patch('/api/admin/reports/:reportId', requireAdmin, async (req, res) => {
  const { status, jobAction } = req.body ?? {}
  if (!['REVIEWING', 'RESOLVED', 'DISMISSED'].includes(status)) return res.status(400).json({ message: 'Choose a valid report status.' })
  const report = await prisma.report.findUnique({ where: { id: req.params.reportId } })
  if (!report) return res.status(404).json({ message: 'Report not found.' })
  if (jobAction === 'CANCEL' && report.jobId) await prisma.job.update({ where: { id: report.jobId }, data: { status: 'CANCELLED' } })
  const updated = await prisma.report.update({ where: { id: report.id }, data: { status } })
  return res.json({ report: updated })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  return res.status(500).json({ message: error.message || 'The Workify server could not complete that request.' })
})

export {
  app,
  cleanChallenge,
  fallbackChallenge,
  generateChallenge,
  normaliseSkills,
  safeUser,
  skillLibrary,
}

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => console.log(`Workify auth API running on http://localhost:${port}`))
}
