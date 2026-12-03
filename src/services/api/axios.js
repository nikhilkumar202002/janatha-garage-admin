import axios from 'axios'
import { env } from '@/config/env'
import { tokenStorage } from './tokenStorage'

export const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20000,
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

/** Subscribe to 401 responses (used by AuthContext to sign the user out). */
export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      tokenStorage.clear()
      unauthorizedListeners.forEach((listener) => listener())
    }
    return Promise.reject(error)
  },
)
