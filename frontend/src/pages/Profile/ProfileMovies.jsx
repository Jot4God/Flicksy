import { IconPhotoOff } from '@tabler/icons-react'
import { Link } from 'react-router-dom'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

export default function ProfileMovies({ movies, empty, compact = false }) {
  if (!movies.length) {
    return <p className="profile-rating-note">{empty} <Link to="/">Find a movie</Link></p>
  }

  return (
    <div className={compact ? 'recent-activity recent-activity--compact' : 'recent-activity'}>
      {movies.map((movie) => (
        <article className="activity-card" key={`${movie.movieId}/${movie.kind || 'rating'}`}>
          <Link className="activity-link" to={`/title/movie/${movie.movieId}`}>
            {movie.posterPath ? (
              <img src={`https://image.tmdb.org/t/p/w342${movie.posterPath}`} alt="" loading="lazy" />
            ) : (
              <div className="activity-poster-placeholder"><IconPhotoOff size={26} aria-hidden="true" /></div>
            )}
            <div className="activity-info">
              <h3>{movie.title}</h3>
              <span>{movie.score ? `★ ${movie.score}/10` : movie.kind}</span>
            </div>
          </Link>
          {movie.review && <p className="activity-review">{movie.review}</p>}
          {movie.updatedAt && (
            <time className="activity-date" dateTime={movie.updatedAt}>
              {dateFormat.format(new Date(movie.updatedAt))}
            </time>
          )}
        </article>
      ))}
    </div>
  )
}
