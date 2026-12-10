const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export async function getPopularMovies({ signal } = {}) {
  const response = await fetch(`${API_URL}/movies/popular`, { signal })

  if (!response.ok) {
    throw new Error('Failed to fetch popular movies')
  }

  return response.json()
}

export async function searchMoviesAndTv(query, { type, page, signal }) {
  const params = new URLSearchParams({ q: query, type, page })
  const response = await fetch(`${API_URL}/movies/search?${params}`, { signal })

  if (!response.ok) {
    throw new Error('Failed to search movies and TV shows')
  }

  return response.json()
}

export async function getTitleDetails(type, id, { signal }) {
  const response = await fetch(`${API_URL}/movies/${encodeURIComponent(type)}/${encodeURIComponent(id)}`, { signal })

  if (response.status === 404) return null
  if (!response.ok) throw new Error('Failed to fetch title details')

  return response.json()
}
