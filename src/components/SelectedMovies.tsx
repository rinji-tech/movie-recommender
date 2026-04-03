import { TMDBMovie } from "@/lib/tmdb";
import MovieCard from "./MovieCard";

interface Props {
  movies: TMDBMovie[];
  onRemove: (id: number) => void;
}

export default function SelectedMovies({ movies, onRemove }: Props) {
  if (movies.length === 0) return null;

  return (
    <div className="w-full">
      <p className="text-sm text-muted mb-2">선택한 영화 ({movies.length}/5)</p>
      <div className="flex flex-col gap-2">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onRemove={onRemove}
            compact
          />
        ))}
      </div>
    </div>
  );
}
