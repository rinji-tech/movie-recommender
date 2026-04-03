import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb";
import StreamingProviders from "./StreamingProviders";

interface Provider {
  name: string;
  logo_url: string;
  link: string | null;
}

interface ResultMovie {
  tmdb_id: number | null;
  title: string;
  poster_path: string | null;
  reason: string;
  keywords: string[];
  rating: number;
  genres: string[];
  providers: Provider[];
}

interface Props {
  movie: ResultMovie;
  index: number;
}

export default function RecommendationCard({ movie, index }: Props) {
  const posterUrl = tmdbImageUrl(movie.poster_path, "w342");

  return (
    <div className="flex gap-4 bg-card rounded-2xl p-4 border border-border">
      {/* Poster */}
      <div className="flex-shrink-0 w-24 h-36 relative rounded-xl overflow-hidden bg-card-hover">
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          className="object-cover"
          unoptimized
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <span className="text-2xl font-bold text-accent/30 leading-none mt-0.5 flex-shrink-0">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0">
            <h3 className="font-bold text-base leading-tight">{movie.title}</h3>
            <div className="flex flex-wrap items-center gap-2 mt-0.5">
              {movie.rating > 0 && (
                <span className="text-xs text-muted">⭐ {movie.rating.toFixed(1)}</span>
              )}
              {movie.genres.slice(0, 3).map((g) => (
                <span key={g} className="text-xs bg-accent/10 text-accent px-1.5 py-0.5 rounded-full">
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Reason */}
        <p className="text-sm text-muted leading-relaxed">{movie.reason}</p>

        {/* Keywords */}
        {movie.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {movie.keywords.map((kw) => (
              <span key={kw} className="text-xs border border-border rounded-full px-2 py-0.5 text-muted">
                #{kw}
              </span>
            ))}
          </div>
        )}

        {/* Streaming */}
        <div>
          <p className="text-xs text-muted mb-1">볼 수 있는 곳</p>
          <StreamingProviders providers={movie.providers} />
        </div>
      </div>
    </div>
  );
}
