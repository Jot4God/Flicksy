import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import { getMovieLibrary, getMovieRatings } from '../services/profileService'

const MovieLibraryContext = createContext(null)

function useProfileCollection(uid, load) {
  const [state, setState] = useState(null)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    if (!uid) {
      setState(null)
      return
    }

    const controller = new AbortController()

    load({ signal: controller.signal }).then((movies) => {
      if (!controller.signal.aborted) setState({ uid, movies })
    }).catch((error) => {
      if (!controller.signal.aborted) setState({ uid, error: error.message })
    })

    return () => controller.abort()
  }, [uid, load, revision])

  return [state?.uid === uid ? state : null, () => setRevision((value) => value + 1)]
}

export function MovieLibraryProvider({ children }) {
  const [uid, setUid] = useState(null)

  useEffect(() => onAuthStateChanged(auth, (user) => setUid(user?.uid ?? null)), [])

  const [library, refreshLibrary] = useProfileCollection(uid, getMovieLibrary)
  const [ratings, refreshRatings] = useProfileCollection(uid, getMovieRatings)

  return (
    <MovieLibraryContext.Provider value={{ library, ratings, refreshLibrary, refreshRatings }}>
      {children}
    </MovieLibraryContext.Provider>
  )
}

export function useMovieLibrary() {
  return useContext(MovieLibraryContext)
}
