import { toast } from 'sonner'

const STATUS_MESSAGES = {
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'The requested record could not be found.',
  413: 'The uploaded file is too large.',
  419: 'Your session has expired. Please sign in again.',
  422: 'Please correct the highlighted fields.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'The server ran into a problem. Please try again shortly.',
  503: 'The service is temporarily unavailable. Please try again shortly.',
}

/** Laravel's framework defaults for these statuses are terse or technical. */
const GENERIC_MESSAGE =
  /^(validation failed\.?|the given data was invalid\.?|resource not found\.?|server error|not found|too many (attempts|requests)\.?|unauthenticated\.?|unauthorized\.?|forbidden\.?|this action is unauthorized\.?|csrf token mismatch\.?|page expired|the route .* could not be found\.?|no query results for model.*)$/i

function retryAfterSeconds(error) {
  const value = Number(error?.response?.headers?.['retry-after'])
  return Number.isFinite(value) && value > 0 ? Math.ceil(value) : null
}

/**
 * Normalise an Axios / Laravel error into
 *   { message, fieldErrors: { field: firstMessage }, status, canceled }.
 * Server messages are only shown when they are meant for people: 5xx bodies
 * are never displayed because Laravel debug output can contain internals.
 */
export function parseApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
    return { message: 'The request was cancelled.', fieldErrors: {}, status: null, canceled: true }
  }

  const response = error?.response
  const status = response?.status ?? null
  const data = response?.data
  const serverMessage = typeof data?.message === 'string' ? data.message.trim() : ''

  const fieldErrors = {}
  if (status === 422 && data?.errors && typeof data.errors === 'object') {
    for (const [field, messages] of Object.entries(data.errors)) {
      fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages)
    }
  }

  let message
  if (!response) {
    if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') message = 'The server took too long to respond. Please try again.'
    else if (error?.code === 'ERR_NETWORK') message = 'Unable to reach the server. Check your connection and try again.'
    else message = error?.message || fallback
  } else if (status >= 500) {
    message = STATUS_MESSAGES[status] ?? STATUS_MESSAGES[500]
  } else if (status === 429) {
    const seconds = retryAfterSeconds(error)
    message = seconds ? `Too many requests. Please try again in ${seconds} second${seconds === 1 ? '' : 's'}.` : STATUS_MESSAGES[429]
  } else if (serverMessage && !GENERIC_MESSAGE.test(serverMessage)) {
    message = serverMessage
  } else {
    message = STATUS_MESSAGES[status] ?? fallback
  }

  return { message, fieldErrors, status, canceled: false }
}

/**
 * Push Laravel 422 field errors into a react-hook-form instance.
 * Nested Laravel keys (e.g. "featured_image.0") map to their top-level field.
 */
export function applyFieldErrors(fieldErrors, setError) {
  Object.entries(fieldErrors).forEach(([field, message]) => {
    setError(field.split('.')[0], { type: 'server', message })
  })
}

/**
 * Show an API error as a toast, once. The toast id is the message, so the same
 * failure reported twice (double click, parallel requests) replaces the
 * existing toast instead of stacking. 401s are skipped: the session-expired
 * toast from AuthContext already covers them. Returns the parsed error.
 */
export function notifyError(error, fallback, options) {
  const parsed = parseApiError(error, fallback)
  if (!parsed.canceled && parsed.status !== 401 && parsed.status !== 419) {
    toast.error(parsed.message, { id: `api-error:${parsed.message}`, ...options })
  }
  return parsed
}
