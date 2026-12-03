import axios from 'axios'
import { env } from '@/config/env'
import { tokenStorage } from './tokenStorage'

export const REQUEST_TIMEOUT_MS = 20000
/** Image uploads (up to 5 MB) get longer on slow connections. */
export const UPLOAD_TIMEOUT_MS = 120000

/**
 * The single HTTP client for the Laravel API. Every service module in
 * src/services uses it; pages never call Axios directly.
 *
 * FormData bodies: Axios drops the JSON Content-Type and the browser sets
 * `multipart/form-data` with its boundary. Never set that header by hand.
 *
 * Nothing here logs requests or responses, so passwords and tokens never
 * reach the console.
 *
 * Per-request option: `skipAuthHandling: true` stops a 401 from ending the
 * session (used by login, logout and the session check, where a 401 is an
 * expected answer rather than an expired session).
 */
export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: REQUEST_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const unauthorizedListeners = new Set()

/** Subscribe to unexpected 401 responses (AuthContext uses this to end the session). */
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    // 401: token missing, expired or revoked. 419: Laravel session/CSRF expiry.
    if ((status === 401 || status === 419) && !error.config?.skipAuthHandling) {
      tokenStorage.clear()
      unauthorizedListeners.forEach((listener) => listener())
    }
    // User-facing messages for 403, 404, 422, 429, 5xx, timeouts and network
    // failures are produced by parseApiError (src/utils/errors.js).
    return Promise.reject(error)
  },
)
