import MovieCard from '../MovieCard/MovieCard.jsx'
import './MovieGrid.css'

function MovieGrid({ movies }) {
  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard
          id={movie.id}
          key={movie.media_type ? `${movie.media_type}-${movie.id}` : movie.id}
          title={movie.title}
          year={movie.year}
          rating={movie.rating}
          posterPath={movie.poster_path}
          mediaType={movie.media_type}
        />
      ))}
    </div>
  )
}

export default MovieGrid
