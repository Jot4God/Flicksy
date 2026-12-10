import { IconPhotoOff } from '@tabler/icons-react'
import { Link, useLocation } from 'react-router-dom'
import './MovieCard.css'

function MovieCard({ id, title, year, rating, posterPath, mediaType }) {
  const { search } = useLocation()
  const posterUrl = posterPath
    ? `https://image.tmdb.org/t/p/w500${posterPath}`
    : null

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {posterUrl ? (
          <img src={posterUrl} alt="" loading="lazy" />
        ) : (
          <IconPhotoOff size={28} stroke={1.5} role="img" aria-label="No poster available" />
        )}
      </div>

      <div className="movie-info">
        <h3>
          <Link
            to={`/title/${mediaType === 'tv' ? 'tv' : 'movie'}/${id}`}
            state={{ search }}
            className="movie-card-link"
          >
            {title}
          </Link>
        </h3>

        <p>
          {mediaType && <>{mediaType === 'tv' ? 'TV Show' : 'Movie'} <span aria-hidden="true">·</span> </>}
          {year}
        </p>

        {rating && <span className="movie-rating" aria-label={`Rating ${rating} out of 10`}>⭐ {rating}</span>}
      </div>
    </article>
  )
}

export default MovieCard
