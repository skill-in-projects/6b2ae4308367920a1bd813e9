/* global CONFIG */
const API_URL = typeof CONFIG !== 'undefined' ? CONFIG.API_URL : ''

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}/api/stock${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(body.error || 'Something went wrong. Please try again.')
    error.code = body.code
    throw error
  }
  return body
}
