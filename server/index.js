import 'dotenv/config'
import bcrypt from 'bcryptjs'
import cors from 'cors'
import express from 'express'
import jwt from 'jsonwebtoken'
import { PrismaClient, UserRole } from '@prisma/client'

const app = express()
const prisma = new PrismaClient()
const port = process.env.API_PORT || 3001
const jwtSecret = process.env.JWT_SECRET

if (!jwtSecret) throw new Error('JWT_SECRET is required. Add it to .env before starting the API.')

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const safeUser = ({ id, name, email, role, persona }) => ({ id, name, email, role: role.toLowerCase(), persona })
const createToken = (user) => jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '7d' })

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, persona } = req.body ?? {}
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : ''
  const normalizedName = typeof name === 'string' ? name.trim() : ''
  const allowedPersonas = ['student', 'graduate', 'trainee', 'client']
  if (normalizedName.length < 2 || normalizedName.length > 80) return res.status(400).json({ message: 'Enter a name between 2 and 80 characters.' })
  if (!emailPattern.test(normalizedEmail) || normalizedEmail.length > 254) return res.status(400).json({ message: 'Enter a valid email address.' })
  if (typeof password !== 'string' || password.length < 8 || password.length > 128) return res.status(400).json({ message: 'Password must be 8 to 128 characters.' })
  if (!allowedPersonas.includes(persona)) return res.status(400).json({ message: 'Choose an account type to continue.' })
  const exists = await prisma.user.findUnique({ where: { email: normalizedEmail } })
  if (exists) return res.status(409).json({ message: 'An account already exists for this email.' })
  const role = persona === 'client' ? UserRole.CLIENT : UserRole.WORKER
  const passwordHash = await bcrypt.hash(password, 12)
  const user = await prisma.user.create({ data: { name: normalizedName, email: normalizedEmail, passwordHash, role, persona } })
  return res.status(201).json({ token: createToken(user), user: safeUser(user) })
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

app.listen(port, () => console.log(`Workify auth API running on http://localhost:${port}`))
