import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { IconChevronLeft, IconChevronRight, IconDeviceDesktop, IconMovie, IconSearch } from '@tabler/icons-react'

import MovieGrid from '../../components/MovieGrid/MovieGrid.jsx'

import { getPopularMovies, searchMoviesAndTv } from '../../services/movieService.js'

import './SearchResults.css'

const filters = [
  { type: 'all', label: 'All titles', Icon: IconSearch },
  { type: 'movie', label: 'Movies', Icon: IconMovie },
  { type: 'tv', label: 'TV Shows', Icon: IconDeviceDesktop },
]

function searchUrl(query, type, page = 1) {
  const params = new URLSearchParams({ q: query })
  if (type !== 'all') params.set('type', type)
  if (page > 1) params.set('page', page)
  return `/?${params}`
}

function TitleGrid({ query, type, page }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    const request = query
      ? searchMoviesAndTv(query, { type, page, signal: controller.signal })
      : getPopularMovies({ signal: controller.signal })

    request.then((results) => {
      if (!controller.signal.aborted) setData(results)
    }).catch(() => {
      if (!controller.signal.aborted) setError(true)
    })

    return () => controller.abort()
  }, [query, type, page, attempt])

  if (error) {
    return (
      <div className="search-state">
        <p role="alert">{query ? 'Could not load search results.' : 'Could not load popular movies.'}</p>
        <button type="button" className="search-control" onClick={() => {
          setError(false)
          setAttempt(attempt + 1)
        }}>
          Try again
        </button>
      </div>
    )
  }

  if (!data) {
    return (
      <>
        <p role="status" className="search-loading">Loading {query ? 'results' : 'popular movies'}…</p>
        <div className="movie-grid search-skeletons" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => <div key={index} />)}
        </div>
      </>
    )
  }

  const movies = data.results.map((title) => ({
    id: title.id,
    title: title.title || title.name,
    year: (title.release_date || title.first_air_date)?.slice(0, 4) || 'Year unknown',
    rating: title.vote_average ? title.vote_average.toFixed(1) : null,
    poster_path: title.poster_path,
    media_type: title.media_type,
  }))
  const hasNext = query && page < data.total_pages

  return (
    <>
      {movies.length ? <MovieGrid movies={movies} /> : (
        <div className="search-state" role="status">
          <IconSearch size={30} stroke={1.5} aria-hidden="true" />
          <p>{page > 1 || hasNext ? 'There are no titles on this page.' : 'No titles found.'}</p>
          {query && page === 1 && !hasNext && <span>Check the spelling or try a different title.</span>}
        </div>
      )}

      {query && (page > 1 || hasNext) && (
        <nav className="search-pagination" aria-label="Result pages">
          {page > 1 ? (
            <Link className="search-control" to={searchUrl(query, type, page - 1)}>
              <IconChevronLeft size={17} aria-hidden="true" /> Previous
            </Link>
          ) : <span />}
          <span>Page {page}</span>
          {hasNext ? (
            <Link className="search-control" to={searchUrl(query, type, page + 1)}>
              Next <IconChevronRight size={17} aria-hidden="true" />
            </Link>
          ) : <span />}
        </nav>
      )}
    </>
  )
}

export function readSearchParams(searchParams) {
  const query = (searchParams.get('q') || '').trim().slice(0, 200)
  const requestedType = searchParams.get('type')
  const type = query && filters.some((filter) => filter.type === requestedType) ? requestedType : 'all'
  const requestedPage = searchParams.get('page') || '1'
  const pageNumber = Number(requestedPage)
  const page = query && /^\d+$/.test(requestedPage) && pageNumber >= 1 && pageNumber <= 500 ? pageNumber : 1

  return { query, type, page }
}

export default function SearchResults({ query, type, page }) {
  const headingRef = useRef(null)
  const previous = useRef({ query, page })

  useEffect(() => {
    if (previous.current.query !== query || previous.current.page !== page) {
      headingRef.current?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    previous.current = { query, page }
  }, [query, page])

  return (
    <section
      className={query ? 'search-results-section' : 'movies-section'}
      id={query ? undefined : 'popular'}
      aria-labelledby="home-results-heading"
    >
      <div className="search-results-header">
        <h2 id="home-results-heading" ref={headingRef} tabIndex={-1}>
          {query ? <>Results for <span>“{query}”</span></> : 'Popular Movies'}
        </h2>
        {query && <Link className="search-reset" to="/">Clear search</Link>}
      </div>

      {query && (
        <nav className="search-filters" aria-label="Filter by title type">
          {filters.map(({ type: filter, label, Icon }) => (
            <Link
              key={filter}
              to={searchUrl(query, filter)}
              className="search-control"
              aria-current={type === filter ? 'true' : undefined}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      )}

      <TitleGrid key={JSON.stringify([query, type, page])} query={query} type={type} page={page} />
    </section>
  )
}
