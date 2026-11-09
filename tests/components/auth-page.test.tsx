// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { request } = vi.hoisted(() => ({ request: vi.fn() }))

vi.mock('../../src/lib/auth', () => ({ auth: { request } }))

import { AuthPage } from '../../src/pages/AuthPage'

describe('authentication screens', () => {
  beforeEach(() => {
    request.mockReset()
    vi.stubGlobal('confirm', vi.fn(() => true))
  })

  it('renders login fields and asks for login confirmation before an API request', async () => {
    const user = userEvent.setup()
    render(<AuthPage initialMode="login" />)
    await user.type(screen.getByLabelText(/email address/i), 'amina@example.test')
    await user.type(screen.getByLabelText(/^password/i), 'secure-pass-123')
    vi.stubGlobal('confirm', vi.fn(() => false))
    await user.click(screen.getByRole('button', { name: /^log in/i }))
    expect(window.confirm).toHaveBeenCalledWith('Log in to Workify as amina@example.test?')
    expect(request).not.toHaveBeenCalled()
  })

  it('displays an API login failure to the user', async () => {
    const user = userEvent.setup()
    request.mockRejectedValue(new Error('Incorrect email or password.'))
    render(<AuthPage initialMode="login" />)
    await user.type(screen.getByLabelText(/email address/i), 'amina@example.test')
    await user.type(screen.getByLabelText(/^password/i), 'secure-pass-123')
    await user.click(screen.getByRole('button', { name: /^log in/i }))
    expect(await screen.findByText('Incorrect email or password.')).toBeInTheDocument()
  })

  it('guides worker sign-up through persona selection and required skills', async () => {
    const user = userEvent.setup()
    render(<AuthPage initialMode="signup" />)
    await user.type(screen.getByLabelText(/full name/i), 'Amina Worker')
    await user.type(screen.getByLabelText(/email address/i), 'amina@example.test')
    await user.type(screen.getByLabelText(/^password/i), 'secure-pass-123')
    await user.click(screen.getByRole('button', { name: /^continue$/i }))
    expect(screen.getByText(/what best describes you/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /continue to skills/i })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /university student/i }))
    await user.click(screen.getByRole('button', { name: /continue to skills/i }))
    expect(screen.getByText(/what skills do you want to build/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create my account/i })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Welding' }))
    expect(screen.getByRole('button', { name: /create my account/i })).toBeEnabled()
  })

  it('filters the skill library and lets a user add an allowed custom skill', async () => {
    const user = userEvent.setup()
    render(<AuthPage initialMode="signup" />)
    await user.type(screen.getByLabelText(/full name/i), 'Amina Worker')
    await user.type(screen.getByLabelText(/email address/i), 'amina@example.test')
    await user.type(screen.getByLabelText(/^password/i), 'secure-pass-123')
    fireEvent.submit(screen.getByRole('button', { name: /^continue$/i }).closest('form')!)
    await user.click(screen.getByRole('button', { name: /university student/i }))
    await user.click(screen.getByRole('button', { name: /continue to skills/i }))
    const search = screen.getByPlaceholderText(/search 39/i)
    await user.type(search, 'weld')
    expect(screen.getByRole('button', { name: 'Welding' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'React' })).not.toBeInTheDocument()
    await user.clear(search)
    await user.type(screen.getByPlaceholderText(/add a skill/i), 'Drone repair')
    await user.click(screen.getByRole('button', { name: /add/i }))
    expect(screen.getByText('Drone repair')).toBeInTheDocument()
  })
})
