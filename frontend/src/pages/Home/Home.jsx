import { useSearchParams } from 'react-router-dom'

import Navbar from '../../components/Navbar/Navbar.jsx'
import Searchbar from '../../components/Searchbar/Searchbar.jsx'
import Footer from '../../components/Footer/Footer.jsx'
import LoginButton from '../../components/Buttons/LoginButton.jsx'
import SearchResults, { readSearchParams } from './SearchResults.jsx'

import './Home.css'

function Home() {
  const [searchParams] = useSearchParams()
  const { query, type, page } = readSearchParams(searchParams)

  return (
    <>
      <Navbar compactOnMobile />
      <LoginButton />
      <Searchbar query={query} type={type} />

      <div className="home-layout">
        <main className={query ? 'home home--searching' : 'home'}>
          {!query && (
            <section className="hero">
              <p className="hero-eyebrow">Movie discovery, ratings and reviews</p>

              <h1>Flicksy</h1>

              <p className="hero-subtitle">Discover, rate and review movies.</p>
            </section>
          )}

          <SearchResults query={query} type={type} page={page} />
        </main>

        <Footer />
      </div>
    </>
  )
}

export default Home
