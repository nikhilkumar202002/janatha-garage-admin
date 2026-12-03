/** Normalise Axios / Laravel / mock errors into a message and field errors. */
export function parseApiError(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data ?? error?.data
  const fieldErrors = {}
  if (data?.errors && typeof data.errors === 'object') {
    for (const [field, messages] of Object.entries(data.errors)) {
      fieldErrors[field] = Array.isArray(messages) ? messages[0] : String(messages)
    }
  }
  const message =
    data?.message ||
    (error?.code === 'ERR_NETWORK' ? 'Unable to reach the server. Check your connection.' : null) ||
    error?.message ||
    fallback
  return { message, fieldErrors, status: error?.response?.status ?? error?.status }
}

/** Push Laravel 422 field errors into a react-hook-form instance. */
export function applyFieldErrors(fieldErrors, setError) {
  Object.entries(fieldErrors).forEach(([field, message]) => {
    setError(field, { type: 'server', message })
  })
}
