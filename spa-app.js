"use strict";
let detailsSource = "discover";
const now_showingModule = (() => {
"use strict";
const CLOUD_API = "https://tmdb-movie-api-220914907216.us-east1.run.app";
const POSTER_BASE = "https://image.tmdb.org/t/p/w500";
const movieGrid = document.getElementById("movie-grid");
const movieStatus = document.getElementById("movie-status");
async function loadNowShowing() {
  movieStatus.textContent = "Loading movies...";
  movieGrid.replaceChildren();
  try {
    const url = new URL(CLOUD_API);
    url.searchParams.set("endpoint", "movie/now_playing");
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Movie request failed (${response.status})`);
    }
    const data = await response.json();
    if (!Array.isArray(data.results) || data.results.length === 0) {
      movieStatus.textContent = "No movies are available right now.";
      return;
    }
    movieStatus.textContent = "";
    data.results.slice(0, 20).forEach(movie => {
      const card = document.createElement("article");
      card.className = "movie-card";
      const poster = document.createElement("img");
      poster.className = "movie-poster";
      poster.alt = `${movie.title} movie poster`;
      poster.loading = "lazy";
      poster.src = movie.poster_path
        ? `${POSTER_BASE}${movie.poster_path}`
        : "data:image/svg+xml," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="100%" height="100%" fill="#30242a"/><text x="50%" y="50%" fill="white" font-size="22" text-anchor="middle">No Poster</text></svg>'
          );
      const title = document.createElement("h2");
      title.textContent = movie.title;
      const rating = document.createElement("div");
      rating.className = "movie-rating";
      const star = document.createElement("span");
      star.className = "star";
      star.textContent = "★ ";
      const score = document.createElement("span");
      score.textContent = Number.isFinite(movie.vote_average)
        ? movie.vote_average.toFixed(1)
        : "N/A";
      rating.append(star, score);
      const details = document.createElement("a");
      details.className = "details-button";
      details.textContent = "View Details";
      details.href = `https://www.themoviedb.org/movie/${movie.id}`;
      details.target = "_blank";
      details.rel = "noopener noreferrer";
      card.append(poster, title, rating, details);
      movieGrid.appendChild(card);
    });
  } catch (error) {
    console.error("Unable to load movies:", error);
    movieStatus.textContent =
      "Unable to load movies. Please try again later.";
  }
}
loadNowShowing();

return {  };
})();

const matchmakerModule = (() => {
const API_URL = "https://tmdb-movie-api-220914907216.us-east1.run.app";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const WATCHLIST_KEY = "tmdb-watchlist";

const welcome = document.getElementById("quiz-welcome");
const quiz = document.getElementById("quiz-section");
const results = document.getElementById("match-results");
const questionText = document.getElementById("question-text");
const answerOptions = document.getElementById("answer-options");
const questionNumber = document.getElementById("question-number");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");
const backButton = document.getElementById("back-button");
const nextButton = document.getElementById("next-button");
const movieGrid = document.getElementById("match-movie-grid");
const statusText = document.getElementById("match-status");

const questions = [
  {
    text: "What kind of movie are you in the mood for?",
    options: [
      { label: "Something Funny", genre: 35 },
      { label: "Something Magical", genre: 14 },
      { label: "Something Romantic", genre: 10749 },
      { label: "Something Thrilling", genre: 53 }
    ]
  },
  {
    text: "What kind of story sounds best?",
    options: [
      { label: "An Adventure", genre: 12 },
      { label: "A Mystery", genre: 9648 },
      { label: "Something Dramatic", genre: 18 },
      { label: "Something Action-Packed", genre: 28 }
    ]
  },
  {
    text: "When should your movie be from?",
    options: [
      { label: "2020 or Newer", year: 2020 },
      { label: "2010s", year: 2010 },
      { label: "Before 2010", year: 2000 },
      { label: "Any Year", year: 0 }
    ]
  },
  {
    text: "How highly rated should it be?",
    options: [
      { label: "8/10 or Higher", rating: 8 },
      { label: "7/10 or Higher", rating: 7 },
      { label: "6/10 or Higher", rating: 6 },
      { label: "Surprise Me!", rating: 0 }
    ]
  }
];

let currentQuestion = 0;
let answers = [];

document.getElementById("start-quiz").onclick = () => {
  welcome.hidden = true;
  quiz.hidden = false;
  showQuestion();
};

function showQuestion() {
  const question = questions[currentQuestion];

  questionText.textContent = question.text;
  questionNumber.textContent =
    `Question ${currentQuestion + 1} of ${questions.length}`;
  const progress = Math.round(
    (currentQuestion / questions.length) * 100
  );

  progressPercent.textContent = `${progress}% complete`;
  progressFill.style.width = `${progress}%`;

  answerOptions.replaceChildren();

  question.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "answer-button";
    button.textContent = option.label;

    if (answers[currentQuestion] === index) {
      button.classList.add("selected");
    }

    button.onclick = () => {
      answers[currentQuestion] = index;
      showQuestion();
    };

    answerOptions.appendChild(button);
  });

  backButton.disabled = currentQuestion === 0;
  nextButton.textContent =
    currentQuestion === questions.length - 1
      ? "Find My Matches"
      : "Next";
}

backButton.onclick = () => {
  if (currentQuestion > 0) {
    currentQuestion--;
    showQuestion();
  }
};

nextButton.onclick = () => {
  if (answers[currentQuestion] === undefined) {
    alert("Please choose an answer first.");
    return;
  }

  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    showQuestion();
  } else {
    findMatches();
  }
};

async function getMovies(params) {
  const url = new URL(API_URL);
  url.searchParams.set("endpoint", "discover/movie");

  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.set(key, String(value));
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("unable to load movie matches.");
  }

  return response.json();
}

async function findMatches() {
  quiz.hidden = true;
  results.hidden = false;
  movieGrid.replaceChildren();
  statusText.textContent = "Finding your movie matches...";

  const mood = questions[0].options[answers[0]].genre;
  const story = questions[1].options[answers[1]].genre;
  const year = questions[2].options[answers[2]].year;
  const rating = questions[3].options[answers[3]].rating;

  const params = {
    with_genres: `${mood},${story}`,
    sort_by: "popularity.desc",
    "vote_count.gte": 100
  };

  if (year === 2020) {
    params["primary_release_date.gte"] = "2020-01-01";
  } else if (year === 2010) {
    params["primary_release_date.gte"] = "2010-01-01";
    params["primary_release_date.lte"] = "2019-12-31";
  } else if (year === 2000) {
    params["primary_release_date.lte"] = "2009-12-31";
  }

  if (rating > 0) {
    params["vote_average.gte"] = rating;
  }

try {
  let data = await getMovies(params);
  let movies = data.results || [];

  if (!movies.length) {
    params.with_genres = String(mood);
    data = await getMovies(params);
    movies = data.results || [];
  }

    statusText.textContent = movies.length
      ? "Movies selected based on your answers:"
      : "No matches found. Try different answers.";

    movies.slice(0, 8).forEach(movie => {
      movieGrid.appendChild(createMovieCard(movie));
    });
  } catch (error) {
    statusText.textContent = error.message;
  }
}

function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem(WATCHLIST_KEY)) || [];
  } catch {
    return [];
  }
}

function createMovieCard(movie) {
  const card = document.createElement("article");
  card.className = "match-movie-card";

  const poster = document.createElement("img");
  poster.src = movie.poster_path
    ? IMAGE_URL + movie.poster_path
    : "";
  poster.alt = movie.title || "Movie poster";

  const title = document.createElement("h3");
  title.textContent = movie.title || "Untitled Movie";

  const rating = document.createElement("p");
  rating.textContent =
    `⭐ ${(movie.vote_average || 0).toFixed(1)}/10`;

  const detailsButton = document.createElement("button");
  detailsButton.textContent = "View Details";
  detailsButton.onclick = () => {
    detailsSource = "matchmaker";
    window.location.href = `#discover?movie=${movie.id}`;
  };

  const saveButton = document.createElement("button");

  function updateSaveButton() {
    const saved = getWatchlist().some(item => item.id === movie.id);
    saveButton.textContent = saved
      ? "♥ Saved"
      : "♡ Watchlist";
  }

  saveButton.onclick = () => {
    let list = getWatchlist();

    if (list.some(item => item.id === movie.id)) {
      list = list.filter(item => item.id !== movie.id);
    } else {
      list.push(movie);
    }

    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(list));
    updateSaveButton();
  };

  updateSaveButton();

  card.append(poster, title, rating, detailsButton, saveButton);
  return card;
}

document.getElementById("restart-quiz").onclick = () => {
  currentQuestion = 0;
  answers = [];
  results.hidden = true;
  welcome.hidden = false;
  statusText.textContent = "";
};

return {  };
})();

const discoverModule = (() => {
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
  const title = document.createElement("h2");
  title.textContent = movie.title || "Untitled Movie";
  const rating = document.createElement("div");
  rating.className = "rating";
  rating.textContent = `⭐ ${(movie.vote_average || 0).toFixed(1)}`;
  const actions = document.createElement("div");
  actions.className = "discover-card-actions";
  const detailsButton = document.createElement("button");
  detailsButton.className = "details-button";
  detailsButton.textContent = "View Details";
  detailsButton.addEventListener("click", () => {
    detailsSource = "discover";
    showDetails(movie.id);
  });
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

    const movie = await getMovies(`movie/${id}`, {
      append_to_response: "credits,release_dates"
    });

    let director = "Unavailable";
    let certification = "Not Rated";

    const directorInfo = (movie.credits?.crew || []).find(
      person => person.job === "Director"
    );

    if (directorInfo) {
      director = directorInfo.name;
    }

    const usRelease = (movie.release_dates?.results || []).find(
      country => country.iso_3166_1 === "US"
    );

    const ratedRelease = (usRelease?.release_dates || []).find(
      release => release.certification
    );

    if (ratedRelease) {
      certification = ratedRelease.certification;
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

      if (detailsSource === "matchmaker") {
        window.location.hash = "matchmaker";
      } else {
        window.location.hash = "discover";
        loadMovies(1);
      }

      detailsSource = "discover";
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
const movieId = new URLSearchParams(window.location.hash.split("?")[1] || "").get("movie");
if (movieId && /^\d+$/.test(movieId)) {
  showDetails(Number(movieId));
} else {
  loadMovies();
}

return { showDetails: showDetails };
})();

const watchlistModule = (() => {
const WATCHLIST_KEY = "tmdb-watchlist";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";
const API_URL = "https://tmdb-movie-api-220914907216.us-east1.run.app";
const watchlistGrid = document.getElementById("watchlist-grid");
const emptyMessage = document.getElementById("watchlist-empty");
function getWatchlist() {
  try {
    const saved = JSON.parse(localStorage.getItem(WATCHLIST_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function removeFromWatchlist(movieId) {
  const updated = getWatchlist().filter(
    movie => movie.id !== movieId
  );
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
  renderWatchlist();
}
async function getMovieDetails(movieId) {
  const url = new URL(API_URL);
  url.searchParams.set("endpoint", `movie/${movieId}`);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not load movie details.");
  }
  return response.json();
}
function createMovieTicket(movie) {
  const ticket = document.createElement("article");
  ticket.className = "watchlist-ticket";
  const poster = document.createElement("img");
  poster.className = "watchlist-ticket-poster";
  poster.src = movie.poster_path
    ? IMAGE_URL + movie.poster_path
    : "";
  poster.alt = `${movie.title || "Movie"} poster`;
  const info = document.createElement("div");
  info.className = "watchlist-ticket-info";
  const title = document.createElement("h3");
  title.textContent = movie.title || "Untitled Movie";
  const meta = document.createElement("div");
  meta.className = "watchlist-ticket-meta";
  const year = movie.release_date
    ? movie.release_date.substring(0, 4)
    : "Unknown year";
  const runtime = movie.runtime
    ? `${movie.runtime} min`
    : "Runtime unavailable";
  meta.textContent = `${year}  ●  ${runtime}`;
  const rating = document.createElement("div");
  rating.className = "watchlist-ticket-rating";
  const star = document.createElement("span");
  star.className = "star";
  star.textContent = "★";
  const score = document.createElement("span");
  score.textContent = ` ${(movie.vote_average || 0).toFixed(1)}`;
  rating.append(star, score);
  const genres = document.createElement("div");
  genres.className = "watchlist-ticket-genres";
  const genreNames = Array.isArray(movie.genres)
    ? movie.genres.map(genre => genre.name)
    : [];
  genreNames.forEach(name => {
    const genre = document.createElement("span");
    genre.className = "watchlist-genre";
    genre.textContent = name;
    genres.appendChild(genre);
  });
  const detailsLink = document.createElement("a");
  detailsLink.className = "watchlist-view-details";
  detailsLink.href = `#discover?movie=${movie.id}`;
  detailsLink.textContent = "View Details";
  const removeButton = document.createElement("button");
  removeButton.className = "watchlist-remove";
  removeButton.textContent = "×";
  removeButton.setAttribute(
    "aria-label",
    `Remove ${movie.title || "movie"} from watchlist`
  );
  removeButton.addEventListener("click", () => {
    const updated = getWatchlist().filter(
      item => item.id !== movie.id
    );

    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updated));
    ticket.remove();

    if (updated.length === 0) {
      emptyMessage.hidden = false;
    }
  });
  
  info.append(title, meta, rating, genres, detailsLink);
  ticket.append(poster, info, removeButton);
  return ticket;
}
async function renderWatchlist() {
  const movies = getWatchlist();
  watchlistGrid.replaceChildren();
  if (movies.length === 0) {
    emptyMessage.hidden = false;
    return;
  }
  emptyMessage.hidden = true;
  for (const savedMovie of movies) {
    let movie = savedMovie;
    try {
      movie = await getMovieDetails(savedMovie.id);
    } catch (error) {
      console.error("Could not refresh movie:", error);
    }
    if (!getWatchlist().some(item => item.id === savedMovie.id)) {
      continue;
    }
    watchlistGrid.appendChild(createMovieTicket(movie));
  }
}
renderWatchlist();

return { refresh: renderWatchlist };
})();

function spaNavigate() {
  const route = location.hash.slice(1).split("?")[0];
  const page = ["home","now-showing","matchmaker","discover","watchlist"].includes(route) ? route : "home";
  $(".app-view").attr("hidden", true);
  $("#view-" + page).removeAttr("hidden");
  $(".main-nav a").removeClass("active").removeAttr("aria-current");
  $(".main-nav a[data-page='" + page + "']").addClass("active").attr("aria-current", "page");
  if (page === "watchlist") watchlistModule.refresh();
  if (page === "discover") {
    const movie = new URLSearchParams(location.hash.split("?")[1] || "").get("movie");
    
    if (movie && /^\d+$/.test(movie)) 
      discoverModule.showDetails(Number(movie));
  }
  window.scrollTo(0,0);
}
$(window).on("hashchange", spaNavigate);
$(spaNavigate);
