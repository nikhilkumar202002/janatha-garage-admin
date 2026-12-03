
const STORAGE_KEY = 'jg_admin_session'

let cache // undefined = not read yet; null = no session

function read() {
  if (cache !== undefined) return cache
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    cache = parsed && typeof parsed.token === 'string' ? parsed : null
  } catch {
    cache = null
  }
  return cache
}

const isExpired = (session) => Boolean(session?.expiresAt) && Date.parse(session.expiresAt) <= Date.now()

export const tokenStorage = {
  get() {
    const session = read()
    if (!session) return null
    if (isExpired(session)) {
      tokenStorage.clear()
      return null
    }
    return session.token
  },

  set(token, expiresAt = null) {
    cache = token ? { token, expiresAt: expiresAt || null } : null
    try {
      if (cache) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache))
      else window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage unavailable (private mode, quota): the session stays in memory.
    }
  },

  clear() {
    tokenStorage.set(null)
  },

  /** Notify when another tab signs in or out. Returns an unsubscribe function. */
  subscribe(listener) {
    const handler = (event) => {
      if (event.key !== STORAGE_KEY) return
      cache = undefined
      listener(tokenStorage.get())
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  },
}
