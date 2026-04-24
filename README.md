# Movie Catalog TS

Каталог фильмов с поиском по OMDb API, фильтрами и детальной карточкой фильма. Проект переписан на TypeScript и собран через Vite.

## Стек

- Vite
- TypeScript
- OMDb API
- HTML, CSS (vanilla)

## Возможности

- Поиск фильмов по названию
- Фильтрация по типу (movie, series, episode)
- Фильтрация по году
- Просмотр детальной информации о выбранном фильме:
  - год
  - жанр
  - рейтинг IMDb
  - описание

## Структура

- `src/main.ts` — основная логика приложения:
  - работа с DOM,
  - запросы к OMDb API,
  - рендер списка фильмов и деталей.
- `src/types.ts` — типы для фильмов и ответов OMDb API.
- `src/style.css` — стили приложения.
- `index.html` — разметка страницы.

## Запуск локально

```bash
npm install
npm run dev
```

Приложение будет доступно по адресу:

http://localhost:5173/

## Сборка

```bash
npm run build
```

Готовая сборка окажется в папке `dist`.

## Демо

Ссылка на GitHub Pages: 

https://zorin21.github.io/movie-catalog-ts/