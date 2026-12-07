const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')
export const API_ORIGIN = new URL(API_BASE_URL, window.location.origin).origin

async function request(path, options = {}) {
  let response
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      cache: 'no-store',
      headers: {
        ...(options.body && !isFormData ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Could not connect to the portfolio server. Please try again.')
  }

  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message || 'The request could not be completed.')
  }
  return data
}

export const getProfile = () => request('/profile')
export const getProjects = () => request('/projects')
export const getEducation = () => request('/education')
export const getExperience = () => request('/experience')
export const getSkills = () => request('/skills')
export const getServices = () => request('/services')
export const getExploring = () => request('/exploring')
export async function sendContactMessage(message) {
  const result = await request('/contacts', {
    method: 'POST',
    body: JSON.stringify(message),
  })
  if (!result?.contact?._id || !result.contact.createdAt) {
    throw new Error('The server did not confirm that your message was saved. Please try again.')
  }
  return result
}

export function mediaUrl(path) {
  if (!path) return ''
  if (/^(?:https?:)?\/\//i.test(path) || path.startsWith('data:')) return path
  return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

export function publicFileUrl(path) {
  if (!path) return ''
  return path.startsWith('/media/') ? mediaUrl(path) : path
}

export function formatDate(date) {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' }).format(parsed)
}

export async function adminLogin(email, password) {
  return request('/users/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function adminApi(path, options = {}) {
  const token = sessionStorage.getItem('portfolio-admin-token')
  const isFormData = options.body instanceof FormData
  return request(path, {
    ...options,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData && options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  })
}

export async function uploadAdminFile(file) {
  const body = new FormData()
  body.append('file', file)
  return adminApi('/uploads', { method: 'POST', body })
}
