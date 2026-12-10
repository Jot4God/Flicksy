import { useEffect, useState } from 'react'
import { IconBookmark, IconCheck, IconStar } from '@tabler/icons-react'
import { onAuthStateChanged } from 'firebase/auth'
import { Link } from 'react-router-dom'

import { auth } from '../../firebase/firebase'
import { useMovieLibrary } from '../../library/MovieLibraryProvider.jsx'
import { getMovieActivity, saveMovieActivity } from '../../services/profileService'
import MovieRating from './MovieRating.jsx'

const reviewLimit = 5000

function LibraryForm({ movieId }) {
  const { refreshLibrary } = useMovieLibrary()
  const [entry, setEntry] = useState(undefined)
  const [draft, setDraft] = useState('')
  const [feedback, setFeedback] = useState({})
  const [pending, setPending] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getMovieActivity(movieId, { signal: controller.signal }).then((activity) => {
      if (controller.signal.aborted) return
      setEntry(activity)
      setDraft(activity?.review ?? '')
    }).catch((error) => {
      if (!controller.signal.aborted) setFeedback({ error: error.message })
    })

    return () => controller.abort()
  }, [movieId, attempt])

  async function save(changes, message) {
    if (pending) return
    setPending(true)
    setFeedback({})

    try {
      const updated = await saveMovieActivity(movieId, changes)
      setEntry(updated)
      refreshLibrary()
      if (changes.review !== undefined) setDraft(updated?.review ?? '')
      setFeedback({ message })
    } catch (error) {
      setFeedback({ error: error.message })
    } finally {
      setPending(false)
    }
  }

  const savedStatus = entry?.status
  const isFavorite = Boolean(entry?.favoritedAt)
  const savedReview = entry?.review ?? ''
  const review = draft.trim()

  function toggleStatus(status) {
    const next = savedStatus === status ? null : status
    const message = next === 'WATCHED' ? 'Marked as watched.' : next === 'WATCHLIST'
      ? 'Added to your watchlist.'
      : 'Removed from your list.'

    save({ status: next }, message)
  }

  if (entry === undefined) {
    return feedback.error ? (
      <div className="title-activity-feedback">
        <p role="alert">{feedback.error}</p>
        <button className="title-external" type="button" onClick={() => {
          setFeedback({})
          setAttempt(attempt + 1)
        }}>Try again</button>
      </div>
    ) : <p role="status">Loading your movie activity…</p>
  }

  return (
    <>
      <div className="title-library-actions" aria-label="Movie library" role="group">
        <button
          className="title-external"
          type="button"
          aria-pressed={savedStatus === 'WATCHLIST'}
          disabled={pending}
          onClick={() => toggleStatus('WATCHLIST')}
        >
          <IconBookmark size={18} aria-hidden="true" />
          Watchlist
        </button>
        <button
          className="title-external"
          type="button"
          aria-pressed={savedStatus === 'WATCHED'}
          disabled={pending}
          onClick={() => toggleStatus('WATCHED')}
        >
          <IconCheck size={18} aria-hidden="true" />
          Watched
        </button>
        <button
          className="title-external"
          type="button"
          aria-pressed={isFavorite}
          disabled={pending}
          onClick={() => save({ favorite: !isFavorite }, isFavorite
            ? 'Removed from your favorites.'
            : 'Added to your favorites.')}
        >
          <IconStar size={18} aria-hidden="true" />
          Favorites
        </button>
      </div>
      <form className="title-review-form" onSubmit={(event) => {
        event.preventDefault()
        if (review !== savedReview) {
          save({ review: review || null }, review ? 'Review saved.' : 'Review removed.')
        }
      }}>
        <label htmlFor="movie-review">Your review</label>
        <textarea
          id="movie-review"
          rows={4}
          maxLength={reviewLimit}
          value={draft}
          disabled={pending}
          placeholder="What did you think of this movie?"
          onChange={(event) => {
            setDraft(event.target.value)
            setFeedback({})
          }}
        />
        <div className="title-review-actions">
          <button type="submit" className="title-external" disabled={pending || review === savedReview}>
            {savedReview && !review ? 'Delete review' : 'Save review'}
          </button>
          <span>{draft.length.toLocaleString('en-GB')} / 5,000</span>
        </div>
      </form>
      {feedback.error && <p role="alert">{feedback.error}</p>}
      {feedback.message && <p role="status">{feedback.message}</p>}
    </>
  )
}

export default function MovieActivity({ movieId }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => onAuthStateChanged(auth, setUser), [])

  return (
    <section className="title-user-rating" aria-labelledby="movie-activity-heading">
      <h2 id="movie-activity-heading">Your movie activity</h2>
      {user === undefined && <p role="status">Checking your sign-in…</p>}
      {user === null && <Link to="/login" state={{ returnMovieId: movieId }}>Sign in to track, rate or review this movie</Link>}
      {user && (
        <div className="title-activity-grid" key={`${user.uid}/${movieId}`}>
          <div className="title-library-panel">
            <LibraryForm movieId={movieId} />
          </div>
          <MovieRating movieId={movieId} />
        </div>
      )}
    </section>
  )
}
