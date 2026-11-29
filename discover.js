const API_URL = "https://tmdb-movie-api-220914907216.us-east1.run.app";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const WATCHLIST_KEY = "tmdb-watchlist";
const movieGrid = document.getElementById("discover-movie-grid");
const statusText = document.getElementById("discover-status");
const searchForm = document.getElementById("movie-search-form");
const searchInput = document.getElementById("movie-search");
const genreFilter = document.getElementById("genre-filter");
const yearFilter = document.getElementById("year-filter");
const sortFilter = document.getElementById("sort-filter");
const pagination = document.getElementById("discover-pagination");
const detailsSection = document.getElementById("discover-details");
const detailsContent = document.getElementById("discover-details-content");
const resultsSection = document.querySelector(".discover-results");
const searchSection = document.getElementById("discover-search-section");
let currentPage = 1;
let currentMovies = [];
let filteredMovies = [];
let searchVersion = 0;
const MOVIES_PER_PAGE = 20;
const MAX_SEARCH_PAGES = 10;
async function getMovies(endpoint, params = {}) {
  const url = new URL(API_URL);
  url.searchParams.set("endpoint", endpoint);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== "" && value != null) {
      url.searchParams.set(key, String(value));
    }
  });
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to load movies.");
  }
  return response.json();
}
function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(WATCHLIST_KEY)) || [];
  } catch {
    return [];
  }
}
function isSaved(id) {
  return getWatchlist().some(movie => movie.id === id);
}
function toggleWatchlist(movie) {
  let list = getWatchlist();
  if (isSaved(movie.id)) {
    list = list.filter(item => item.id !== movie.id);
  } else {
    list.push(movie);
  }
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
}
function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "discover-movie-card";
  const poster = document.createElement("img");
  poster.src = movie.poster_path
    ? IMAGE_URL + movie.poster_path
    : "";
  poster.alt = movie.title || "Movie poster";
  const title = document.createElement("h3");
  title.textContent = movie.title || "Untitled Movie";
  const rating = document.createElement("div");
  rating.className = "rating";
  rating.textContent = `⭐ ${(movie.vote_average || 0).toFixed(1)}`;
  const actions = document.createElement("div");
  actions.className = "discover-card-actions";
  const detailsButton = document.createElement("button");
  detailsButton.className = "details-button";
  detailsButton.textContent = "View Details";
  detailsButton.addEventListener("click", () => showDetails(movie.id));
  const heartButton = document.createElement("button");
  heartButton.className = "heart-button";
  heartButton.textContent = isSaved(movie.id) ? "♥" : "♡";
  heartButton.classList.toggle("saved", isSaved(movie.id));
  heartButton.setAttribute("aria-label", "Toggle watchlist");
  heartButton.addEventListener("click", () => {
    toggleWatchlist(movie);
    const saved = isSaved(movie.id);
    heartButton.textContent = saved ? "♥" : "♡";
    heartButton.classList.toggle("saved", saved);
  });
  actions.append(detailsButton, heartButton);
  card.append(poster, title, rating, actions);
  return card;
}
function renderMovies(movies) {
  currentMovies = movies;
  movieGrid.replaceChildren();
  if (!movies.length) {
    statusText.textContent = "No movies found.";
    return;
  }
  statusText.textContent = "";
  movies.forEach(movie => {
    movieGrid.appendChild(createMovieCard(movie));
  });
}
async function loadMovies(page = 1) {
  const version = ++searchVersion;
  currentPage = page;
  
  statusText.textContent = "Loading movies...";
  detailsSection.hidden = true;
  document.querySelector(".additional-info")?.remove();
  resultsSection.hidden = false;
  searchSection.hidden = false;
  
  const query = searchInput.value.trim();
  const selectedGenre = genreFilter.value;
  const selectedYear = yearFilter.value;
  const selectedSort = sortFilter.value;
  
  try {
    if (page === 1) {
      const endpoint = query ? "search/movie" : "discover/movie";
      const allMovies = [];
      
      const firstParams = { page: 1 };
    
      if (query) {
        firstParams.query = query;
      } else if (selectedGenre) {
        firstParams.with_genres = selectedGenre;
      }

      const firstData = await getMovies(endpoint, firstParams);
      allMovies.push(...(firstData.results || []));

      const totalPages = Math.min(
        firstData.total_pages || 1,
        MAX_SEARCH_PAGES
      );

      for (let i = 2; i <= totalPages; i++) {
        const params = { ...firstParams, page: i };
        const data = await getMovies(endpoint, params);
        allMovies.push(...(data.results || []));
      }

      filteredMovies = allMovies.filter(movie => {
        const matchesYear =
          !selectedYear ||
          (movie.release_date || "").startsWith(selectedYear);

        const matchesGenre =
          !selectedGenre ||
          (movie.genre_ids || []).includes(Number(selectedGenre));

        return matchesYear && matchesGenre;
      });

      if (selectedSort === "vote_average.desc") {
        filteredMovies.sort(
          (a, b) => b.vote_average - a.vote_average
        );
      } else if (selectedSort === "release_date.desc") {
        filteredMovies.sort((a, b) =>
          (b.release_date || "").localeCompare(
            a.release_date || ""
          )
        );
      } else if (selectedSort === "title.asc") {
        filteredMovies.sort((a, b) =>
          (a.title || "").localeCompare(b.title || "")
        );
      }
    }
    if (version !== searchVersion) return;

    const start = (page - 1) * MOVIES_PER_PAGE;
    const pageMovies = filteredMovies.slice(
      start,
      start + MOVIES_PER_PAGE
    );

    renderMovies(pageMovies);
    pagination.replaceChildren();

    if (page > 1) {
      const previous = document.createElement("button");
      previous.textContent = "Previous";
      previous.onclick = () => loadMovies(page - 1);
      pagination.appendChild(previous);
    }

    if (page * MOVIES_PER_PAGE < filteredMovies.length) {
      const next = document.createElement("button");
      next.textContent = "Next";
      next.onclick = () => loadMovies(page + 1);
      pagination.appendChild(next);
    }
  } catch (error) {
    if (version !== searchVersion) return;
    statusText.textContent = error.message;
    pagination.replaceChildren();
  }
}

async function loadGenres() {
  try {
    const data = await getMovies("genre/movie/list");
    (data.genres || []).forEach(genre => {
      const option = document.createElement("option");
      option.value = genre.id;
      option.textContent = genre.name;
      genreFilter.appendChild(option);
    });
  } catch (error) {
    console.error("Unable to load genres:", error);
  }
}
function loadYears() {
  const currentYear = new Date().getFullYear();
  for (let year = currentYear; year >= 1950; year--) {
    const option = document.createElement("option");
    option.value = year;
    option.textContent = year;
    yearFilter.appendChild(option);
  }
}

async function showDetails(id) {
  try {
    statusText.textContent = "Loading details...";
    resultsSection.hidden = true;
    searchSection.hidden = true;

    const movie = await getMovies(`movie/${id}`);

    let director = "Unavailable";
    let certification = "Not Rated";

    try {
      const credits = await getMovies(`movie/${id}/credits`);
      const directorInfo = (credits.crew || []).find(
        person => person.job === "Director"
      );

      if (directorInfo) {
        director = directorInfo.name;
      }
    } catch (error) {
      console.error("Could not load director:", error);
    }

    try {
      const releases = await getMovies(`movie/${id}/release_dates`);
      const usRelease = (releases.results || []).find(
        country => country.iso_3166_1 === "US"
      );

      const ratedRelease = (usRelease?.release_dates || []).find(
        release => release.certification
      );

      if (ratedRelease) {
        certification = ratedRelease.certification;
      }
    } catch (error) {
      console.error("Could no load certification:", error);
    }

    detailsSection.hidden = false;
    detailsContent.replaceChildren();
    document.querySelector(".additional-info")?.remove();

    const poster = document.createElement("img");
    poster.src = movie.poster_path
      ? IMAGE_URL + movie.poster_path
      : "";
    poster.alt = movie.title || "Movie poster";

    const info = document.createElement("div");
    info.className = "details-info";

    const title = document.createElement("h2");
    title.textContent = movie.title;

    const rating = document.createElement("p");
    rating.className = "details-rating";
    rating.textContent = `⭐ ${(movie.vote_average || 0).toFixed(1)}/10`;

    const releaseYear = movie.release_date
      ? movie.release_date.substring(0, 4)
      : "Unknown Year";

    const runtime = movie.runtime
      ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
      : "Runtime unavailable";

    const movieInfo = document.createElement("p");
    movieInfo.textContent = `${releaseYear}  •  ${runtime}`;

    const genres = document.createElement("div");
    genres.className = "details-genres";

    (movie.genres || []).forEach(genre => {
      const pill = document.createElement("span");
      pill.textContent = genre.name;
      genres.appendChild(pill);
    });

    const overview = document.createElement("p");
    overview.textContent = movie.overview || "No description available.";

    const buttons = document.createElement("div");
    buttons.className = "details-buttons";

    const watchButton = document.createElement("button");
    watchButton.className = "details-watch-button";
    watchButton.textContent = isSaved(movie.id)
      ? "♥ Remove from Watchlist"
      : "♡ Add to Watchlist";

    watchButton.onclick = () => {
      toggleWatchlist(movie);
      watchButton.textContent = isSaved(movie.id)
        ? "♥ Remove from Watchlist"
        : "♡ Add to Watchlist";
    };

    const backButton = document.createElement("button");
    backButton.id = "back-to-results";
    backButton.textContent = "Back to Results";

    backButton.onclick = () => {
      detailsSection.hidden = true;
      document.querySelector(".additional-info")?.remove();
      resultsSection.hidden = false;
      searchSection.hidden = false;
      window.history.replaceState({}, "", "discover.html");
      loadMovies(1);
    };

    buttons.append(watchButton, backButton);
    info.append(title, rating, movieInfo, genres, overview, buttons);
    detailsContent.append(poster, info);

    const additionalInfo = document.createElement("div");
    additionalInfo.className = "additional-info";

    const additionalTitle = document.createElement("h3");
    additionalTitle.textContent = "Additional Information";

    const infoGrid = document.createElement("div");
    infoGrid.className = "additional-info-grid";

    const releaseDate = movie.release_date
      ? new Date(`${movie.release_date}T12:00:00`).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric"
        })
      : "Unavailable";

    const languageNames = new Intl.DisplayNames(["en"], {
      type: "language"
    });

    let language = movie.original_language || "Unavailable";

    try {
      if (movie.original_language) {
        language = languageNames.of(movie.original_language);
      }
    } catch (error) {
      console.error("Could not format language:", error);
    }

    [
      ["Director", director],
      ["Release Date", releaseDate],
      ["Rating", certification],
      ["Language", language]
    ].forEach(([label, value]) => {
      const item = document.createElement("div");

      const heading = document.createElement("h4");
      heading.textContent = label;

      const text = document.createElement("p");
      text.textContent = value;

      item.append(heading, text);
      infoGrid.appendChild(item);
    });

    additionalInfo.append(additionalTitle, infoGrid);
    detailsSection.insertAdjacentElement("afterend", additionalInfo);

    detailsSection.scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    detailsSection.hidden = true;
    document.querySelector(".additional_info")?.remove();
    resultsSection.hidden = false;
    searchSection.hidden = false;
    statusText.textContent = error.message;
  }
}

searchForm.addEventListener("submit", event => {
  event.preventDefault();
  loadMovies(1);
});
genreFilter.addEventListener("change", () => loadMovies(1));
yearFilter.addEventListener("change", () => loadMovies(1));
sortFilter.addEventListener("change", () => loadMovies(1));
loadGenres();
loadYears();
const movieId = new URLSearchParams(window.location.search).get("movie");
if (movieId && /^\d+$/.test(movieId)) {
  showDetails(Number(movieId));
} else {
  loadMovies();
}
