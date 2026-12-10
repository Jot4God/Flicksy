import { Router } from "express";

import {
  getPopularMovies,
  getTitleDetails,
  searchMoviesAndTv,
  TmdbRequestError,
} from "../services/tmdb.service.js";
import { getImdbTitle } from "../services/imdb.service.js";

const router = Router();

router.get("/search", async (req, res) => {
  const { q, type = "all", page = "1" } = req.query;
  const query = typeof q === "string" ? q.trim() : "";
  const pageNumber =
    typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 0;

  if (!query || query.length > 200) {
    res
      .status(400)
      .json({ message: "Enter a search term of 1 to 200 characters." });
    return;
  }

  if (
    (type !== "all" && type !== "movie" && type !== "tv") ||
    pageNumber < 1 ||
    pageNumber > 500
  ) {
    res.status(400).json({ message: "Invalid search type or page." });
    return;
  }

  try {
    res.json(await searchMoviesAndTv(query, type, pageNumber));
  } catch (error) {
    console.error("TMDB search error:", error);
    res.status(502).json({ message: "Failed to fetch search results." });
  }
});

router.get("/popular", async (_req, res) => {
  try {
    const movies = await getPopularMovies();

    res.json(movies);
  } catch (error) {
    console.error("TMDB error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch popular movies.";

    res.status(500).json({
      message,
    });
  }
});

router.get("/:type/:id", async (req, res) => {
  const { type, id } = req.params;
  const titleId = Number(id);

  if (
    (type !== "movie" && type !== "tv") ||
    !/^[1-9]\d*$/.test(id) ||
    !Number.isSafeInteger(titleId)
  ) {
    res.status(404).json({ message: "Title not found." });
    return;
  }

  try {
    const title = await getTitleDetails(type, titleId);
    const imdbId = title.external_ids?.imdb_id || title.imdb_id;
    const imdb = await getImdbTitle(imdbId).catch((error: unknown) => {
      console.warn(
        "IMDb details unavailable:",
        error instanceof Error ? error.name : "Unknown error",
      );
      return null;
    });

    res.json({ ...title, imdbId, imdb });
  } catch (error) {
    if (error instanceof TmdbRequestError && error.status === 404) {
      res.status(404).json({ message: "Title not found." });
      return;
    }

    console.error("Title details error:", error);
    res.status(502).json({ message: "Failed to fetch title details." });
  }
});

export default router;
