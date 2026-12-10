const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export class TmdbRequestError extends Error {
  constructor(readonly status: number, body: string) {
    super(`TMDB request failed (${status}): ${body}`);
  }
}

async function fetchTmdb(endpoint: string, params: Record<string, string>) {
  const token = process.env.TMDB_ACCESS_TOKEN;

  if (!token) {
    throw new Error("TMDB_ACCESS_TOKEN is not configured.");
  }

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

  url.searchParams.set("language", "pt-PT");
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }

  const response = await fetch(url, {
    method: "GET",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: `Bearer ${token}`,
      accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new TmdbRequestError(response.status, await response.text());
  }

  return response.json();
}

export function getPopularMovies() {
  return fetchTmdb("/movie/popular", { page: "1" });
}

export async function getMovieSummary(id: number) {
  const movie: { title: string; poster_path: string | null } = await fetchTmdb(`/movie/${id}`, {});
  return { title: movie.title, posterPath: movie.poster_path };
}

type SearchType = "all" | "movie" | "tv";

export async function getTitleDetails(type: "movie" | "tv", id: number) {
  const endpoint = `/${type}/${id}`;
  const title = await fetchTmdb(endpoint, { append_to_response: "credits,external_ids" });

  if (!title.overview) {
    const english = await fetchTmdb(endpoint, { language: "en-US" }).catch(() => null);
    title.overview = english?.overview || "";
  }

  return title;
}

type SearchResult = {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  poster_path?: string | null;
};

export async function searchMoviesAndTv(query: string, type: SearchType, page: number) {
  const endpoint = type === "all" ? "multi" : type;
  const data: { results: SearchResult[]; total_pages: number } = await fetchTmdb(
    `/search/${endpoint}`,
    { query, page: String(page), include_adult: "false" },
  );

  return {
    results: data.results
      .map((result) => ({ ...result, media_type: type === "all" ? result.media_type : type }))
      .filter(({ media_type }) => media_type === "movie" || media_type === "tv"),
    total_pages: Math.min(data.total_pages, 500),
  };
}
