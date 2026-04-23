import "./style.css"
import type { Movie, OmdbMovieDetails, OmdbSearchResponse } from "./types";



const form = document.querySelector('.search-form') as HTMLFormElement | null;
const input = document.querySelector('.search-input') as HTMLInputElement | null;
const statusEl = document.getElementById('status') as HTMLElement | null;
const moviesEl = document.getElementById('movies') as HTMLElement | null;
const errorEl = document.getElementById('error') as HTMLElement | null;
const typeFilterEl = document.getElementById('type-filter') as HTMLSelectElement | null;
const yearFilterEl = document.getElementById('year-filter') as HTMLInputElement | null;
const detailsEl = document.getElementById('details') as HTMLElement | null;

const API_KEY = 'b14ecdd6';
const API_URL = 'https://www.omdbapi.com/';

let lastQuery = '';
// временные "фильмы" для отладки, пока нет API
/*const fakeMovies = [
  { id: 1, title: 'Inception', year: '2010', poster: '', type: 'movie' },
  { id: 2, title: 'Interstellar', year: '2014', poster: '', type: 'movie' },
  { id: 3, title: 'The Dark Knight', year: '2008', poster: '', type: 'movie' },
];*/

function renderMovies(movies: Movie[]): void{
  if (!moviesEl) return;

  moviesEl.innerHTML = '';

  if (!movies || movies.length === 0) {
    moviesEl.innerHTML = '<p>Ничего не найдено</p>';
    return;
  }

  movies.forEach((movie: Movie) => {
    const card = document.createElement('article');
    card.className = 'movie-card';

    const img = document.createElement('img');
    img.className = 'movie-card__poster';
    img.src =
      movie.poster ||
      'https://via.placeholder.com/300x450/111827/6b7280?text=No+Poster';
    img.alt = movie.title;

    const body = document.createElement('div');
    body.className = 'movie-card__body';

    const title = document.createElement('h2');
    title.className = 'movie-card__title';
    title.textContent = movie.title;

    const year = document.createElement('p');
    year.className = 'movie-card__year';
    year.textContent = movie.year;

    body.appendChild(title);
    body.appendChild(year);

    card.appendChild(img);
    card.appendChild(body);

    card.addEventListener('click', () => {
      if (!movie.imdbID) return;
      loadMovieDetails(movie.imdbID);
      
    });

    moviesEl.appendChild(card);
  });
}

async function searchMovies(query: string): Promise<void> {

  if (!statusEl || !moviesEl || !errorEl || !typeFilterEl || !yearFilterEl) {
    return; 
  }

  try {
    statusEl.textContent = 'Загружаем...';
    moviesEl.innerHTML = '';
    errorEl.textContent = '';

    const type = typeFilterEl.value;           // '' | 'movie' | 'series' | 'episode'
    const year = yearFilterEl.value.trim();   // '' или '2020'

    let url = `${API_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}`;

    if (type) {
      url += `&type=${type}`;
    }
    if (year) {
      url += `&y=${encodeURIComponent(year)}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ошибка: ${response.status}`);
    }

    const data: OmdbSearchResponse = await response.json();

    if (data.Response === 'False' || !data.Search) {
      statusEl.textContent = '';
      moviesEl.innerHTML = '<p>Ничего не найдено</p>';
      return;
    }

    // доп. фильтр по году на клиенте, чтобы подстраховаться
    const movies: Movie[] = data.Search
      .filter((item) => {
        if (!year) return true;
        return item.Year === year || item.Year.startsWith(`${year}-`);
      })
      .map((item) => ({
        imdbID: item.imdbID,
        title: item.Title,
        year: item.Year,
        poster: item.Poster !== 'N/A' ? item.Poster : '',
      }));

    if (movies.length === 0) {
      statusEl.textContent = '';
      moviesEl.innerHTML = '<p>Ничего не найдено</p>';
      return;
    }

    statusEl.textContent = `Найдено фильмов: ${movies.length}`;
    renderMovies(movies);
  } catch (error) {
    console.error('Ошибка при запросе к OMDb:', error);
    statusEl.textContent = '';
    errorEl.textContent = 'Ошибка при загрузке фильмов. Попробуйте позже.';
  }
}

async function loadMovieDetails(imdbID: string): Promise<void> {

  if (!detailsEl) return; 

  try {
    detailsEl.classList.remove('details--hidden');
    detailsEl.textContent = 'Загружаем детали фильма...';

    const url = `${API_URL}?apikey=${API_KEY}&i=${encodeURIComponent(
      imdbID
    )}&plot=full`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP ошибка: ${response.status}`);
    }

    const data: OmdbMovieDetails = await response.json();

    if (data.Response === 'False') {
      detailsEl.textContent = 'Не удалось загрузить детали фильма.';
      return;
    }

    // здесь уже один объект, не массив
    const title = data.Title ?? 'Без названия';
    const year = data.Year ?? '—';
    const genre = data.Genre ?? 'Без жанра';
    const rating = data.imdbRating ?? '—';
    const plot = data.Plot && data.Plot !== 'N/A' ? data.Plot : 'Описание отсутствует.';

    detailsEl.innerHTML = `
      <h2 class="details__title">${title}</h2>
      <p class="details__meta">
        Год: ${year} • Жанр: ${genre} • IMDb: ${rating}
      </p>
      <p class="details__plot">${plot}</p>
    `;

    detailsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    console.error('Ошибка при загрузке деталей фильма:', error);
    detailsEl.textContent = 'Ошибка при загрузке деталей фильма.';
  }
}

if (form && input && statusEl && moviesEl && errorEl && typeFilterEl && yearFilterEl && detailsEl){
  form.addEventListener('submit', (e: SubmitEvent) => {
    e.preventDefault();
    const query = input.value.trim();

    if (!query) {
      statusEl.textContent = 'Введите название фильма';
      return;
    }

    lastQuery = query;
    searchMovies(query);
  });

  typeFilterEl.addEventListener('change', () => {
  if (!lastQuery) return;       // если ещё не искали — нечего обновлять
  searchMovies(lastQuery);
});

  yearFilterEl.addEventListener('change', () => {
  if (!lastQuery) return;
  searchMovies(lastQuery);
});
}



