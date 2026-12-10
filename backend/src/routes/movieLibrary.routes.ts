import { MovieStatus, type Prisma } from '@prisma/client'
import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { getOrCreateProfile } from '../services/profile.service.js'
import { getMovieSummary, TmdbRequestError } from '../services/tmdb.service.js'

const router = Router()
const libraryFields = {
  movieId: true,
  title: true,
  posterPath: true,
  status: true,
  statusUpdatedAt: true,
  favoritedAt: true,
  review: true,
  reviewUpdatedAt: true,
} as const

router.param('movieId', (_req, res, next, value) => {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2_147_483_647) {
    res.status(400).json({ message: 'Invalid movie ID.' })
    return
  }

  next()
})

router.get('/', async (req, res) => {
  try {
    const movies = await prisma.movieLibraryEntry.findMany({
      where: {
        profile: { firebaseUid: req.firebaseUser!.uid },
        OR: [{ status: { not: null } }, { review: { not: null } }, { favoritedAt: { not: null } }],
      },
      select: libraryFields,
    })
    res.json(movies)
  } catch (error) {
    console.error('Movie library could not be loaded:', error)
    res.status(500).json({ message: 'Could not load your movie library.' })
  }
})

router.get('/:movieId', async (req, res) => {
  try {
    const movie = await prisma.movieLibraryEntry.findFirst({
      where: { movieId: Number(req.params.movieId), profile: { firebaseUid: req.firebaseUser!.uid } },
      select: libraryFields,
    })
    res.json(movie)
  } catch (error) {
    console.error('Movie activity could not be loaded:', error)
    res.status(500).json({ message: 'Could not load your movie activity.' })
  }
})

router.patch('/:movieId', async (req, res) => {
  const { status, review, favorite } = req.body ?? {}
  const movieId = Number(req.params.movieId)
  const firebaseUser = req.firebaseUser!
  const changes: Pick<Prisma.MovieLibraryEntryUncheckedCreateInput,
    'status' | 'statusUpdatedAt' | 'review' | 'reviewUpdatedAt' | 'favoritedAt'
  > = {}
  const now = new Date()

  if (status !== undefined) {
    if (status !== null && status !== MovieStatus.WATCHED && status !== MovieStatus.WATCHLIST) {
      res.status(400).json({ message: 'Choose Watched or Watchlist.' })
      return
    }

    changes.status = status
    changes.statusUpdatedAt = status === null ? null : now
  }

  if (review === null) {
    changes.review = null
    changes.reviewUpdatedAt = null
  } else if (review !== undefined) {
    const text = typeof review === 'string' ? review.trim() : ''
    if (!text || text.length > 5000 || text.includes('\u0000')) {
      res.status(400).json({ message: 'Write a review with 1 to 5,000 characters.' })
      return
    }

    changes.review = text
    changes.reviewUpdatedAt = now
  }

  if (favorite !== undefined) {
    if (typeof favorite !== 'boolean') {
      res.status(400).json({ message: 'Favorite must be true or false.' })
      return
    }

    changes.favoritedAt = favorite ? now : null
  }

  if (status === undefined && review === undefined && favorite === undefined) {
    res.status(400).json({ message: 'Choose a movie status, write a review or update your favorites.' })
    return
  }

  try {
    const existing = await prisma.movieLibraryEntry.findFirst({
      where: { movieId, profile: { firebaseUid: firebaseUser.uid } },
      select: { title: true, posterPath: true },
    })

    if (!existing && status == null && review == null && !favorite) {
      res.json(null)
      return
    }

    const movie = existing ?? await getMovieSummary(movieId)
    const { id: profileId } = await getOrCreateProfile(firebaseUser)
    const entry = await prisma.movieLibraryEntry.upsert({
      where: { profileId_movieId: { profileId, movieId } },
      create: { profileId, movieId, ...movie, ...changes },
      update: changes,
      select: libraryFields,
    })
    res.json(entry)
  } catch (error) {
    if (error instanceof TmdbRequestError && error.status === 404) {
      res.status(404).json({ message: 'Movie not found.' })
      return
    }

    console.error('Movie activity could not be saved:', error)
    res.status(500).json({ message: 'Could not save your movie activity.' })
  }
})

export default router
