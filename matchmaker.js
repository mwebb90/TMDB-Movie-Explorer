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
    window.location.href = `discover.html?movie=${movie.id}`;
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
