import { api } from './api/axios'
import { unwrap } from './api/normalize'

/**
 * Laravel endpoints:
 *   POST /auth/login            { email, password }
 *     -> { success, message, data: { user, token, token_type: 'Bearer', expires_at } }
 *   GET  /auth/me               -> { success, data: user }
 *   POST /auth/logout           revokes the current token
 *   PUT  /auth/profile          { name, email } -> { success, message, data: user }
 *   PUT  /auth/change-password  { current_password, password, password_confirmation }
 *     -> { success, message }   revokes every token of the user
 */
export const authService = {
  async login({ email, password }) {
    const body = unwrap(await api.post('/auth/login', { email, password }, { skipAuthHandling: true }))
    if (!body?.token) throw new Error('The server did not return an access token.')
    return { token: body.token, expiresAt: body.expires_at ?? null, user: body.user ?? null }
  },

  async me({ signal, skipAuthHandling = false } = {}) {
    return unwrap(await api.get('/auth/me', { signal, skipAuthHandling }))
  },

  async logout() {
    await api.post('/auth/logout', null, { skipAuthHandling: true })
  },

  async updateProfile({ name, email }) {
    return unwrap(await api.put('/auth/profile', { name, email }))
  },

  async changePassword({ current_password, password, password_confirmation }) {
    await api.put('/auth/change-password', { current_password, password, password_confirmation })
  },
}
