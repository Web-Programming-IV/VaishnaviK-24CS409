/**
 * Convert API, validation, and network errors into readable user-facing messages.
 */
export function getFriendlyErrorMessage(error, fallback = 'An unexpected error occurred.') {
  if (!error) return fallback

  if (error.name === 'TypeError' && /fetch|network/i.test(error.message || '')) {
    return 'Network error: Unable to connect to the GearShare server. Please verify the backend is running.'
  }

  if (Array.isArray(error.errors) && error.errors.length > 0) {
    return error.errors.join(' ')
  }

  return error.message || fallback
}
