import { delay, mockError } from './mockDb'

/**
 * DEVELOPMENT ONLY. There are no stored credentials: any well-formed email
 * with a password of 8+ characters signs in to the local mock session.
 * This module is never used in production builds (see services/authService.js).
 */
const SESSION_KEY = 'jg_admin_mock_user'
const TOKEN_PREFIX = 'mock-dev.'

function userFromEmail(email) {
  const local = email.split('@')[0].replace(/[._-]+/g, ' ')
  const name = local.replace(/\b\w/g, (c) => c.toUpperCase()) || 'Admin'
  return { id: 1, name, email, role: 'Administrator' }
}

export const authMock = {
  async login({ email, password }) {
    await delay(600)
    const errors = {}
    if (!/^\S+@\S+\.\S+$/.test(email || '')) errors.email = ['Enter a valid email address.']
    if (!password || password.length < 8) errors.password = ['Password must be at least 8 characters.']
    if (Object.keys(errors).length) throw mockError(422, 'The given data was invalid.', errors)

    const user = userFromEmail(email)
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
    return { token: `${TOKEN_PREFIX}${crypto.randomUUID()}`, user }
  },

  async me(token) {
    await delay(150)
    const raw = sessionStorage.getItem(SESSION_KEY)
    if (!token?.startsWith(TOKEN_PREFIX) || !raw) throw mockError(401, 'Unauthenticated.')
    return JSON.parse(raw)
  },

  async logout() {
    await delay(150)
    sessionStorage.removeItem(SESSION_KEY)
  },
}
