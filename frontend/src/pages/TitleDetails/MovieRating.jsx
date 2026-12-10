import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMovieLibrary } from '../../library/MovieLibraryProvider.jsx'
import { deleteMovieRating, getMovieRating, saveMovieRating } from '../../services/profileService'

const scores = Array.from({ length: 10 }, (_, index) => index + 1)

function RatingForm({ movieId }) {
  const { refreshRatings } = useMovieLibrary()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedScore, setSavedScore] = useState('')
  const [score, setScore] = useState('')
  const [error, setError] = useState('')
  const [removed, setRemoved] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    getMovieRating(movieId, { signal: controller.signal }).then((rating) => {
      if (controller.signal.aborted) return
      const value = rating ? String(rating.score) : ''
      setSavedScore(value)
      setScore(value)
    }).catch(() => {
      if (!controller.signal.aborted) setError('Could not load your previous rating.')
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })

    return () => controller.abort()
  }, [movieId])

  async function handleSubmit(event) {
    event.preventDefault()
    if (loading || saving || score === savedScore) return

    setSaving(true)
    setError('')

    try {
      if (score) {
        const rating = await saveMovieRating(movieId, Number(score))
        setSavedScore(String(rating.score))
      } else {
        await deleteMovieRating(movieId)
        setSavedScore('')
        setRemoved(true)
      }
      refreshRatings()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <form className="movie-rating-form" onSubmit={handleSubmit}>
        <select
          aria-labelledby="movie-rating-heading"
          value={score}
          onChange={(event) => {
            setScore(event.target.value)
            setError('')
            setRemoved(false)
          }}
          disabled={loading || saving}
        >
          <option value="">{savedScore ? 'No rating' : 'Select a score'}</option>
          {scores.map((value) => <option key={value} value={value}>{value} / 10</option>)}
        </select>
        <button type="submit" className="title-external" disabled={loading || saving || score === savedScore}>
          {saving ? 'Saving…' : savedScore && !score ? 'Delete rating' : 'Save rating'}
        </button>
      </form>
      {loading && <p role="status">Loading your rating…</p>}
      {error && <p role="alert">{error}</p>}
      {removed && <p role="status">Rating removed.</p>}
      {savedScore && (
        <p role="status">
          Saved rating {savedScore}/10. <Link to="/profile?tab=ratings">View your ratings</Link>
        </p>
      )}
    </>
  )
}

export default function MovieRating({ movieId }) {
  return (
    <section className="title-rating-panel" aria-labelledby="movie-rating-heading">
      <h2 id="movie-rating-heading">Your rating</h2>
      <RatingForm movieId={movieId} />
    </section>
  )
}
