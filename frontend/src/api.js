const RENDER_API_URL = 'https://repo-1-48ps.onrender.com'
const configuredApiUrl = import.meta.env.VITE_API_URL

export const API_BASE_URL = (
  configuredApiUrl || (import.meta.env.DEV ? '' : RENDER_API_URL)
).replace(/\/+$/, '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}
