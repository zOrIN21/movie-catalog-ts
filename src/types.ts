
export interface Movie {
  title: string;
  year: string;
  poster: string | null;
  imdbID?: string;
}

export interface OmdbSearchItem {
  imdbID: string;
  Title: string;
  Year: string;
  Poster: string;
  Type?: string;
}

export interface OmdbSearchResponse {
  Search?: OmdbSearchItem[];
  totalResults?: string;
  Response: 'True' | 'False';
  Error?: string;
}

export interface OmdbMovieDetails {
  Title?: string;
  Year?: string;
  Genre?: string;
  imdbRating?: string;
  Plot?: string;
  Response: 'True' | 'False';
  Error?: string;
}