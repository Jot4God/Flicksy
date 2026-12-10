import "./Navbar.css";

import {
  IconHome,
  IconMovie,
  IconDeviceDesktop,
  IconPin,
  IconList,
  IconUsers,
  IconQuestionMark,
  IconBookmark,
  IconPlayerPlayFilled,
  IconMessage,
  IconStarFilled,
  IconSettings,
  IconUserPlus,
  IconChevronRight,
} from "@tabler/icons-react";

import { useLocation, useNavigate } from "react-router-dom";
import { useMovieLibrary } from "../../library/MovieLibraryProvider.jsx";

function Navbar({ compactOnMobile = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { library, ratings } = useMovieLibrary();
  const movies = library?.movies;
  const watchlistCount = movies?.filter(movie => movie.status === "WATCHLIST").length;
  const watchedCount = movies?.filter(movie => movie.status === "WATCHED").length;
  const favoritesCount = movies?.filter(movie => movie.favoritedAt).length;
  const ratedCount = ratings?.movies?.length;
  const profileTab = location.pathname === "/profile"
    ? new URLSearchParams(location.search).get("tab")
    : null;

  return (
    <nav className={compactOnMobile ? "navbar navbar--compact" : "navbar"} aria-label="Main navigation">
      <button className="navbar-logo-container" onClick={() => navigate("/")}>
        <img
          src="/flicksy-favicon.png"
          alt="Flicksy logo"
          className="navbar-logo-image"
        />

        <h2 className="navbar-logo">Flicksy</h2>
      </button>

      <div className="navbar-main-menu">
        <button
          className={`navbar-item ${location.pathname === "/" ? "active" : ""}`}
          onClick={() => navigate("/")}
        >
          <IconHome size={20} stroke={2} />
          <span>Home</span>
        </button>

        <button
          className={`navbar-item ${location.pathname === "/movies" ? "active" : ""}`}
          onClick={() => navigate("/movies")}
        >
          <IconMovie size={20} stroke={2} />
          <span>Movies</span>
        </button>

        <button
          className={`navbar-item ${location.pathname === "/tv-shows" ? "active" : ""}`}
          onClick={() => navigate("/tv-shows")}
        >
          <IconDeviceDesktop size={20} stroke={2} />
          <span>TV Shows</span>
        </button>

        <button
          className={`navbar-item ${profileTab === "reviews" ? "active" : ""}`}
          onClick={() => navigate("/profile?tab=reviews")}
        >
          <IconPin size={20} stroke={2} />
          <span>Reviews</span>
        </button>

        <button
          className={`navbar-item ${location.pathname === "/lists" ? "active" : ""}`}
          onClick={() => navigate("/lists")}
        >
          <IconList size={20} stroke={2} />
          <span>Lists</span>
        </button>

        <button
          className={`navbar-item ${location.pathname === "/friends" ? "active" : ""}`}
          onClick={() => navigate("/friends")}
        >
          <IconUsers size={20} stroke={2} />
          <span>Friends</span>
        </button>

        <button
          className={`navbar-item ${location.pathname === "/quiz" ? "active" : ""}`}
          onClick={() => navigate("/quiz")}
        >
          <IconQuestionMark size={20} stroke={2} />
          <span>Quiz</span>
        </button>
      </div>

      <div className="navbar-divider" />

      <div className="navbar-library">
        <p className="navbar-section-title">YOUR LIBRARY</p>

        <button
          className={`navbar-item ${profileTab === "watchlist" ? "active" : ""}`}
          onClick={() => navigate("/profile?tab=watchlist")}
        >
          <IconBookmark size={20} stroke={2} />

          <span>Watchlist</span>
          {watchlistCount !== undefined && <span className="navbar-count">{watchlistCount}</span>}
        </button>

        <button
          className={`navbar-item ${profileTab === "watched" ? "active" : ""}`}
          onClick={() => navigate("/profile?tab=watched")}
        >
          <IconPlayerPlayFilled size={20} />

          <span>Watched</span>
          {watchedCount !== undefined && <span className="navbar-count">{watchedCount}</span>}
        </button>

        <button
          className={`navbar-item ${profileTab === "ratings" ? "active" : ""}`}
          onClick={() => navigate("/profile?tab=ratings")}
        >
          <IconMessage size={20} stroke={2} />

          <span>Rated</span>
          {ratedCount !== undefined && <span className="navbar-count">{ratedCount}</span>}
        </button>

        <button
          className={`navbar-item ${profileTab === "favorites" ? "active" : ""}`}
          onClick={() => navigate("/profile?tab=favorites")}
        >
          <IconStarFilled size={20} />

          <span>Favorites</span>
          {favoritesCount !== undefined && <span className="navbar-count">{favoritesCount}</span>}
        </button>
      </div>

      <div className="navbar-bottom">
        <div className="invite-card">
          <div className="invite-card-top">
            <div className="invite-icon">
              <IconUserPlus size={20} stroke={2} />
            </div>

            <IconChevronRight size={20} className="invite-arrow" />
          </div>

          <h3>Invite friends</h3>

          <p>See what your friends are watching and rated.</p>
        </div>

        <button
          className={`navbar-item settings-item ${location.pathname === "/settings" ? "active" : ""}`}
          onClick={() => navigate("/settings")}
        >
          <IconSettings size={20} stroke={2} />
          <span>Settings</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
