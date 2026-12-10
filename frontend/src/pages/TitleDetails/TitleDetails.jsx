import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { IconArrowLeft, IconArrowUpRight, IconPhotoOff, IconStarFilled, IconUser } from '@tabler/icons-react'

import Navbar from '../../components/Navbar/Navbar.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import { getTitleDetails } from '../../services/movieService.js'
import MovieActivity from './MovieActivity.jsx'

import './TitleDetails.css'

const imageBase = 'https://image.tmdb.org/t/p'
const numberFormat = new Intl.NumberFormat('en-GB')
const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' })
const currencyFormat = new Intl.NumberFormat('en-GB', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 0,
})

function formatDate(value) {
  const date = new Date(value)
  return value && !Number.isNaN(date.getTime()) ? dateFormat.format(date) : null
}

function People({ people }) {
  return (
    <ul className="title-cast-grid">
      {people.map((person, index) => (
        <li key={person.credit_id || `${person.name}-${index}`}>
          <div className="title-cast-photo">
            {person.profile_path ? (
              <img src={`${imageBase}/w185${person.profile_path}`} alt="" loading="lazy" />
            ) : <IconUser size={28} stroke={1.4} aria-hidden="true" />}
          </div>
          <div className="title-cast-name">
            <strong>{person.name}</strong>
            {person.character && <p>{person.character}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

function TitleContent({ data, type }) {
  const isMovie = type === 'movie'
  const title = data.title || data.name
  const originalTitle = data.original_title || data.original_name
  const release = data.release_date || data.first_air_date
  const runtime = data.runtime || data.episode_run_time?.[0]
  const imdb = data.imdb
  const genres = imdb?.genres?.length ? imdb.genres : data.genres?.map(({ name }) => name)
  const rating = imdb?.rating || data.vote_average
  const votes = imdb?.rating ? imdb.votes : data.vote_count
  const overview = imdb?.overview || data.overview
  const tmdbCast = data.credits?.cast || []
  const crew = data.credits?.crew || []
  const directors = imdb?.directors?.length ? imdb.directors : crew.filter(({ job }) => job === 'Director').map(({ name }) => name)
  const writers = imdb?.writers?.length ? imdb.writers : crew.filter(({ department }) => department === 'Writing').map(({ name }) => name)
  const castByName = new Map(tmdbCast.map((person) => [person.name.toLowerCase(), person]))
  const cast = imdb?.cast?.length
    ? imdb.cast.map((name) => castByName.get(name.toLowerCase()) || { name })
    : tmdbCast

  const facts = [
    ['Original title', originalTitle !== title && originalTitle],
    [isMovie ? 'Release date' : 'First aired', formatDate(release)],
    ['Runtime', runtime > 0 && `${runtime} min`],
    ['Certification', imdb?.certificate],
    ['Directed by', [...new Set(directors)].join(', ')],
    ['Written by', [...new Set(writers)].join(', ')],
    ['Created by', data.created_by?.map(({ name }) => name).join(', ')],
    ['Status', data.status],
    ['Seasons', data.number_of_seasons],
    ['Episodes', data.number_of_episodes],
    ['Last aired', formatDate(data.last_air_date)],
    ['Languages', data.spoken_languages?.map(({ english_name, name }) => english_name || name).join(', ')],
    ['Countries', data.production_countries?.map(({ name }) => name).join(', ')],
    ['Production', data.production_companies?.map(({ name }) => name).join(', ')],
    ['Budget', data.budget > 0 && currencyFormat.format(data.budget)],
    ['Box office', data.revenue > 0 && currencyFormat.format(data.revenue)],
  ].filter(([, value]) => value)

  return (
    <>
      <header className="title-hero">
        {data.backdrop_path && (
          <img className="title-backdrop" src={`${imageBase}/w1280${data.backdrop_path}`} alt="" />
        )}
        <div className="title-poster">
          {data.poster_path
            ? <img src={`${imageBase}/w500${data.poster_path}`} alt="" />
            : <IconPhotoOff size={34} stroke={1.5} role="img" aria-label="No poster available" />}
        </div>
        <div className="title-intro">
          <p className="title-meta">{[isMovie ? 'Movie' : 'TV Show', release?.slice(0, 4), runtime > 0 && `${runtime} min`].filter(Boolean).join(' · ')}</p>
          <h1>{title}</h1>
          {genres?.length > 0 && (
            <ul className="title-genres" aria-label="Genres">
              {genres.map((genre) => <li key={genre}>{genre}</li>)}
            </ul>
          )}
          <div className="title-actions">
            {rating > 0 && (
              <p className="title-rating">
                <IconStarFilled size={18} aria-hidden="true" />
                <strong>{rating.toFixed(1)}<span> / 10</span></strong>
                <span>{imdb?.rating ? 'IMDb' : 'TMDB'}{votes > 0 && ` · ${numberFormat.format(votes)} votes`}</span>
              </p>
            )}
            {/^tt\d+$/.test(data.imdbId) && (
              <a className="title-external" href={`https://www.imdb.com/title/${data.imdbId}/`} target="_blank" rel="noreferrer">
                View on IMDb <IconArrowUpRight size={17} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </header>

      {isMovie && <MovieActivity movieId={data.id} />}

      <div className="title-information">
        <div className="title-story">
          <section aria-labelledby="title-overview">
            <h2 id="title-overview">Overview</h2>
            <p className="title-overview">{overview || 'No overview is available for this title.'}</p>
          </section>

          <section aria-labelledby="title-cast">
            <div className="title-section-heading">
              <h2 id="title-cast">Cast</h2>
              {cast.length > 0 && <span>{cast.length} listed</span>}
            </div>
            {cast.length ? <People people={cast.slice(0, 8)} /> : <p className="title-overview">No cast information is available.</p>}
            {cast.length > 8 && (
              <details className="title-more-cast">
                <summary>Show {cast.length - 8} more</summary>
                <People people={cast.slice(8)} />
              </details>
            )}
          </section>
        </div>

        <section className="title-facts" aria-labelledby="title-facts">
          <h2 id="title-facts">Details</h2>
          {facts.length > 0 ? (
            <dl>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          ) : <p>No additional details are available.</p>}
        </section>
      </div>
    </>
  )
}

function TitleRequest({ type, id }) {
  const [result, setResult] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    getTitleDetails(type, id, { signal: controller.signal }).then((data) => {
      if (!controller.signal.aborted) setResult({ status: data ? 'ready' : 'missing', data })
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ status: 'error' })
    })

    return () => controller.abort()
  }, [type, id, attempt])

  if (result.status === 'ready') return <TitleContent data={result.data} type={type} />

  if (result.status === 'loading') {
    return <p className="title-status" role="status">Loading title details…</p>
  }

  return (
    <div className="title-status">
      <h1 role={result.status === 'error' ? 'alert' : undefined}>
        {result.status === 'missing' ? 'Title not found' : 'Could not load title details'}
      </h1>
      {result.status === 'error' && (
        <button type="button" className="title-external" onClick={() => {
          setResult({ status: 'loading' })
          setAttempt(attempt + 1)
        }}>
          Try again
        </button>
      )}
    </div>
  )
}

export default function TitleDetails() {
  const { type, id } = useParams()
  const { state } = useLocation()
  const search = typeof state?.search === 'string' ? state.search : ''

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [type, id])

  return (
    <>
      <Navbar compactOnMobile />
      <div className="title-layout">
        <main className="title-page">
          <Link to={{ pathname: '/', search }} className="title-back">
            <IconArrowLeft size={18} aria-hidden="true" />
            {search ? 'Back to search' : 'Back to Home'}
          </Link>
          <TitleRequest key={`${type}/${id}`} type={type} id={id} />
        </main>
        <Footer />
      </div>
    </>
  )
}
