import Image from "next/image";
import { tmdbImageUrl, TMDBMovie } from "@/lib/tmdb";

interface Props {
  movie: TMDBMovie;
  selected?: boolean;
  onSelect?: (movie: TMDBMovie) => void;
  onRemove?: (id: number) => void;
  compact?: boolean;
}

export default function MovieCard({ movie, selected, onSelect, onRemove, compact }: Props) {
  const posterUrl = tmdbImageUrl(movie.poster_path, compact ? "w185" : "w342");
  const rating = movie.vote_average?.toFixed(1) ?? "N/A";

  if (compact) {
    return (
      <div className="relative flex items-center gap-2 bg-card rounded-lg p-2 border border-border">
        <Image
          src={posterUrl}
          alt={movie.title}
          width={40}
          height={60}
          className="rounded object-cover flex-shrink-0"
          unoptimized
        />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{movie.title}</p>
          <p className="text-xs text-muted">⭐ {rating}</p>
        </div>
        {onRemove && (
          <button
            onClick={() => onRemove(movie.id)}
            className="flex-shrink-0 text-muted hover:text-red-500 transition-colors p-1"
            aria-label="제거"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect?.(movie)}
      className={`group relative w-full rounded-xl overflow-hidden border-2 transition-all duration-200 ${
        selected
          ? "border-accent shadow-lg shadow-accent/20"
          : "border-transparent hover:border-accent/50"
      }`}
    >
      <div className="aspect-[2/3] relative bg-card">
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          className="object-cover"
          unoptimized
        />
        {selected && (
          <div className="absolute inset-0 bg-accent/20 flex items-center justify-center">
            <span className="bg-accent text-white rounded-full p-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </span>
          </div>
        )}
      </div>
      <div className="p-2 text-left">
        <p className="text-xs font-medium line-clamp-2 leading-tight">{movie.title}</p>
        <p className="text-xs text-muted mt-0.5">⭐ {rating}</p>
      </div>
    </button>
  );
}
