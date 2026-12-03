import { api } from './axios'

/**
 * Expected Laravel endpoints (e.g. Sanctum personal access tokens):
 *   POST /auth/login   { email, password }  -> { token, user }
 *   GET  /auth/me                           -> { data: user } | user
 *   POST /auth/logout
 */
export const authApi = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials)
    return { token: data.token ?? data.access_token, user: data.user ?? data.data }
  },
  async me() {
    const { data } = await api.get('/auth/me')
    return data.data ?? data
  },
  async logout() {
    await api.post('/auth/logout')
  },
}
