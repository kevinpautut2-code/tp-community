const baseUrl = import.meta.env.VITE_API_URL

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
    'X-Project-Key': import.meta.env.VITE_PROJECT_KEY,
  }
  const token = localStorage.getItem('token')
  if (token) {
    headers['X-Auth-Token'] = token
  }
  return headers
}

export async function apiRequest(path, options = {}) {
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

  if (!res.ok) {
    const msg = body.message || body.error || 'Une erreur est survenue'
    throw new Error(msg)
  }

  return body
}