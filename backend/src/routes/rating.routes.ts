import { Router } from 'express'
import { prisma } from '../lib/prisma.js'
import { getOrCreateProfile } from '../services/profile.service.js'
import { getMovieSummary, TmdbRequestError } from '../services/tmdb.service.js'

const router = Router()
const ratingFields = { movieId: true, title: true, posterPath: true, score: true, updatedAt: true } as const

router.param('movieId', (_req, res, next, value) => {
  if (!/^[1-9]\d*$/.test(value) || Number(value) > 2_147_483_647) {
    res.status(400).json({ message: 'Invalid movie ID.' })
    return
  }

  next()
})

router.get('/', async (req, res) => {
  try {
    const ratings = await prisma.movieRating.findMany({
      where: { profile: { firebaseUid: req.firebaseUser!.uid } },
      select: ratingFields,
      orderBy: [{ updatedAt: 'desc' }, { movieId: 'asc' }],
    })
    res.json(ratings)
  } catch (error) {
    console.error('Movie ratings could not be loaded:', error)
    res.status(500).json({ message: 'Could not load your ratings.' })
  }
})

router.get('/:movieId', async (req, res) => {
  try {
    const rating = await prisma.movieRating.findFirst({
      where: {
        movieId: Number(req.params.movieId),
        profile: { firebaseUid: req.firebaseUser!.uid },
      },
      select: ratingFields,
    })
    res.json(rating)
  } catch (error) {
    console.error('Movie rating could not be loaded:', error)
    res.status(500).json({ message: 'Could not load your rating.' })
  }
})

router.delete('/:movieId', async (req, res) => {
  try {
    await prisma.movieRating.deleteMany({
      where: {
        movieId: Number(req.params.movieId),
        profile: { firebaseUid: req.firebaseUser!.uid },
      },
    })
    res.sendStatus(204)
  } catch (error) {
    console.error('Movie rating could not be removed:', error)
    res.status(500).json({ message: 'Could not remove your rating.' })
  }
})

router.put('/:movieId', async (req, res) => {
  const score = req.body?.score
  if (typeof score !== 'number' || !Number.isInteger(score) || score < 1 || score > 10) {
    res.status(400).json({ message: 'Choose a whole number from 1 to 10.' })
    return
  }

  const movieId = Number(req.params.movieId)
  const firebaseUser = req.firebaseUser!

  try {
    const existing = await prisma.movieRating.findFirst({
      where: { movieId, profile: { firebaseUid: firebaseUser.uid } },
      select: { title: true, posterPath: true },
    })
    const movie = existing ?? await getMovieSummary(movieId)
    const { id: profileId } = await getOrCreateProfile(firebaseUser)
    const rating = await prisma.movieRating.upsert({
      where: { profileId_movieId: { profileId, movieId } },
      create: { profileId, movieId, score, ...movie },
      update: { score },
      select: ratingFields,
    })
    res.json(rating)
  } catch (error) {
    if (error instanceof TmdbRequestError && error.status === 404) {
      res.status(404).json({ message: 'Movie not found.' })
      return
    }

    console.error('Movie rating could not be saved:', error)
    res.status(500).json({ message: 'Could not save your rating.' })
  }
})

export default router
