import { createBlogSeed, createSeoSeed } from './seed'

/**
 * Tiny localStorage-backed store for the development mock service.
 * Bump DB_VERSION to reset everyone's local mock data after seed changes.
 */
const DB_KEY = 'jg_admin_mock_db'
const DB_VERSION = 1

function seed() {
  return { version: DB_VERSION, blogs: createBlogSeed(), seo: createSeoSeed() }
}

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed?.version === DB_VERSION) return parsed
    }
  } catch {
    // fall through to a fresh seed
  }
  const fresh = seed()
  persist(fresh)
  return fresh
}

function persist(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch (error) {
    if (error?.name === 'QuotaExceededError') {
      throw mockError(413, 'Browser storage is full. Use a smaller image or reset the mock data.')
    }
    throw error
  }
}

export const mockDb = {
  read(table) {
    return structuredClone(load()[table])
  },
  write(table, rows) {
    const db = load()
    db[table] = rows
    persist(db)
  },
  reset() {
    persist(seed())
  },
}

/** Simulated network latency. */
export const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms + Math.random() * 200))

/** Error shaped like an Axios error carrying a Laravel JSON body. */
export function mockError(status, message, errors) {
  const error = new Error(message)
  error.response = { status, data: { message, ...(errors ? { errors } : {}) } }
  return error
}

export const nowIso = () => new Date().toISOString()
