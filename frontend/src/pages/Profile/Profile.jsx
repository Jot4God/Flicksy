import Navbar from '../../components/Navbar/Navbar.jsx'
import LoginButton from '../../components/Buttons/LoginButton.jsx'
import EditProfileModal from '../../components/Modals/EditProfileModal.jsx'
import './Profile.css'

import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { auth } from '../../firebase/firebase'
import { getProfile } from '../../services/profileService'
import { useMovieLibrary } from '../../library/MovieLibraryProvider.jsx'
import ProfileMovies from './ProfileMovies.jsx'

const profileTabs = ['Overview', 'Activity', 'Watched', 'Watchlist', 'Favorites', 'Ratings', 'Reviews']

function newestFirst(left, right) {
  return new Date(right.updatedAt) - new Date(left.updatedAt)
}

function LibrarySection({ heading, state, movies, empty, compact }) {
  return (
    <section className="profile-section">
      <h2>{heading}</h2>
      {!state && <p className="profile-rating-note" role="status">Loading {heading.toLowerCase()}…</p>}
      {state?.error && <p className="profile-rating-note" role="alert">{state.error}</p>}
      {state?.movies && <ProfileMovies movies={movies} empty={empty} compact={compact} />}
    </section>
  )
}

function Profile() {
  const [user, setUser] = useState(null)
  const [editOpen, setEditOpen] = useState(false)
  const [profile, setProfile] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = profileTabs.find((tab) => tab.toLowerCase() === searchParams.get('tab')) || 'Overview'
  const { library, ratings } = useMovieLibrary()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser)

        try {
          const profileData = await getProfile()
          setProfile(profileData)
        } catch (error) {
          console.error('Error loading profile:', error)
        } finally {
          setProfileLoading(false)
        }
      } else {
        setUser(null)
        setProfile(null)
        setProfileLoading(false)
        navigate('/login')
      }
    })

    return () => unsubscribe()
  }, [navigate])

  const username = profile?.username ||
    user?.displayName?.toLowerCase().replace(/\s+/g, '') ||
    'user'

  const libraryMovies = library?.movies ?? []
  const rated = ratings?.movies ?? []
  const watched = []
  const watchlist = []
  const favorites = []
  const reviews = []

  for (const { review, status, statusUpdatedAt, favoritedAt, reviewUpdatedAt, ...movie } of libraryMovies) {
    if (status === 'WATCHED') watched.push({ ...movie, kind: 'Watched', updatedAt: statusUpdatedAt })
    if (status === 'WATCHLIST') watchlist.push({ ...movie, kind: 'Watchlist', updatedAt: statusUpdatedAt })
    if (favoritedAt) favorites.push({ ...movie, kind: 'Favorite', updatedAt: favoritedAt })
    if (review) reviews.push({ ...movie, kind: 'Review', review, updatedAt: reviewUpdatedAt })
  }

  const sections = {
    Watched: { state: library, movies: watched.sort(newestFirst), empty: 'No watched movies yet.' },
    Watchlist: { state: library, movies: watchlist.sort(newestFirst), empty: 'Your watchlist is empty.' },
    Favorites: { state: library, movies: favorites.sort(newestFirst), empty: 'No favorites yet.' },
    Ratings: { state: ratings, movies: rated, empty: 'No ratings yet.' },
    Reviews: { state: library, movies: reviews.sort(newestFirst), empty: 'No reviews yet.' },
  }
  const activityError = library?.error || ratings?.error
  const activityState = activityError ? { error: activityError }
    : library?.movies && ratings?.movies ? { movies: true } : null
  const activity = {
    state: activityState,
    movies: [...watched, ...watchlist, ...favorites, ...rated, ...reviews].sort(newestFirst),
    empty: 'No movie activity yet.',
  }

  return (
    <>
      <Navbar compactOnMobile />
      <LoginButton />
      <EditProfileModal
        user={user}
        profile={profile}
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={setProfile}
      />

      <main className="profile">
        {/* PROFILE HEADER */}
        <section className="profile-header">
          <div className="profile-user">
            <div className="profile-avatar">
              <img
                src={profile?.photoURL || user?.photoURL || '/default-avatar.svg'}
                alt="Profile"
              />
            </div>

            <div className="profile-info">
              <h1>{profile?.displayName || user?.displayName || 'User'}</h1>

              <span className="profile-username">@{username}</span>

              <p className="profile-bio">
                {profileLoading
                  ? 'Loading profile...'
                  : profile?.bio || 'Add a bio to tell people about yourself.'}
              </p>
            </div>
          </div>

          <button
            className="edit-profile-button"
            onClick={() => setEditOpen(true)}
          >
            Edit Profile
          </button>
        </section>

        {/* STATS */}
        <section className="profile-stats">
          {Object.entries(sections).map(([label, section]) => (
            <div className="profile-stat" key={label}>
              <strong>{section.state?.movies ? section.movies.length : '—'}</strong>
              <span>{label === 'Watched' ? 'Films Watched' : label}</span>
            </div>
          ))}
        </section>

        {/* TABS */}
        <section className="profile-tabs">
          {profileTabs.map((tab) => (
            <button
              key={tab}
              className={
                activeTab === tab ? 'profile-tab active' : 'profile-tab'
              }
              aria-pressed={activeTab === tab}
              onClick={() => setSearchParams(tab === 'Overview' ? {} : { tab: tab.toLowerCase() }, { replace: true })}
            >
              {tab}
            </button>
          ))}
        </section>

        {/* OVERVIEW */}
        {activeTab === 'Overview' && (
          <div className="profile-overview">
            <LibrarySection {...sections.Ratings} heading="Recent Ratings" movies={rated.slice(0, 4)} compact />
          </div>
        )}

        {/* OUTRAS TABS */}
        {activeTab === 'Activity' && <LibrarySection heading="Activity" {...activity} compact />}
        {sections[activeTab] && <LibrarySection heading={activeTab} {...sections[activeTab]} />}
      </main>
    </>
  )
}

export default Profile
