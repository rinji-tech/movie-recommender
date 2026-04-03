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
      <div className="flex items-center gap-3 glass rounded-xl p-2.5">
        <Image
          src={posterUrl}
          alt={movie.title}
          width={36}
          height={54}
          className="rounded-lg object-cover flex-shrink-0"
          unoptimized
        />
        <div className="flex-1 min-w-0">
          <p className="text-white/80 text-xs font-light truncate" style={{ fontFamily: "var(--font-inter)" }}>
            {movie.title}
          </p>
          <p className="mono text-white/30 mt-0.5" style={{ fontSize: "9px" }}>★ {rating}</p>
        </div>
        {onRemove && (
          <button
            onClick={() => onRemove(movie.id)}
            className="mono text-white/20 hover:text-white/60 transition-colors text-xs flex-shrink-0 px-1"
          >
            ✕
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect?.(movie)}
      className={`group relative w-full rounded-xl overflow-hidden transition-all duration-300 ${
        selected ? "ring-1 ring-white/40" : "hover:ring-1 hover:ring-white/20"
      }`}
      style={{ background: "rgba(255,255,255,0.03)" }}
    >
      <div className="aspect-[2/3] relative">
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          className={`object-cover transition-all duration-500 ${selected ? "brightness-50" : "group-hover:brightness-75"}`}
          unoptimized
        />
        {selected && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="glass rounded-full p-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            </div>
          </div>
        )}
      </div>
      <div className="p-2">
        <p className="text-white/60 text-xs font-light line-clamp-1" style={{ fontFamily: "var(--font-inter)" }}>
          {movie.title}
        </p>
        <p className="mono text-white/25 mt-0.5" style={{ fontSize: "9px" }}>★ {rating}</p>
      </div>
    </button>
  );
}
