const baseUrl = import.meta.env.VITE_API_URL

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    'X-Project-Key': String(import.meta.env.VITE_PROJECT_KEY || '').trim(),
  }
  const token = localStorage.getItem('token')
  if (token) {
    headers['X-Auth-Token'] = token
  }
  return headers
}

function readApiError(body, res) {
  if (!body || typeof body !== 'object') return 'Une erreur est survenue'
  if (body.message) return String(body.message)
  if (body.error) return String(body.error)
  if (Array.isArray(body.errors)) return body.errors.join(', ')
  if (body.errors && typeof body.errors === 'object') {
    return Object.values(body.errors).flat().join(', ')
  }
  if (!res.ok) return `Erreur serveur (${res.status})`
  return 'Une erreur est survenue'
}

export async function apiRequest(path, options = {}) {
  if (!import.meta.env.VITE_PROJECT_KEY) {
    throw new Error('VITE_PROJECT_KEY absent : crée un fichier .env à la racine du projet')
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  })

  let body = null
  try {
    body = await res.json()
  } catch {
    body = {}
  }

  if (!res.ok || body.success === false || body.status === 'error') {
    throw new Error(readApiError(body, res))
  }

  return body
}