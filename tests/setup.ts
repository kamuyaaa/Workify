import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-only-jwt-secret-that-is-long-enough'
process.env.ADMIN_SETUP_SECRET = process.env.ADMIN_SETUP_SECRET || 'test-only-admin-setup-secret'
process.env.CLIENT_ORIGIN = 'http://localhost:5173'
