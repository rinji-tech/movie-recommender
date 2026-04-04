import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb";
import StreamingProviders from "./StreamingProviders";

interface Provider {
  name: string;
  logo_url: string;
  link: string | null;
  type: "streaming" | "rent" | "buy";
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
    <div className="glass rounded-2xl p-5 flex gap-5 transition-all duration-300 hover:bg-white/[0.04] hover:border-white/20 group">
      {/* Index */}
      <div className="flex-shrink-0 w-8 pt-1">
        <p className="mono text-white/15" style={{ fontSize: "10px" }}>
          {String(index + 1).padStart(2, "0")}
        </p>
      </div>

      {/* Poster */}
      <div className="flex-shrink-0 w-28 relative rounded-xl overflow-hidden" style={{ height: "168px" }}>
        <Image
          src={posterUrl}
          alt={movie.title}
          fill
          className="object-cover transition-all duration-500 group-hover:scale-105"
          unoptimized
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col gap-3">
        <div>
          <h3 className="serif text-white text-2xl leading-tight">{movie.title}</h3>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {movie.rating > 0 && (
              <span className="mono text-white/30" style={{ fontSize: "9px" }}>★ {movie.rating.toFixed(1)}</span>
            )}
            {movie.genres.slice(0, 3).map((g) => (
              <span key={g} className="mono text-white/30" style={{ fontSize: "9px" }}>
                {g.toUpperCase()}
              </span>
            ))}
          </div>
        </div>

        {/* Reason */}
        <p className="text-white/50 text-sm font-light leading-relaxed" style={{ fontFamily: "var(--font-inter)" }}>
          {movie.reason}
        </p>

        {/* Keywords */}
        {movie.keywords?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {movie.keywords.map((kw) => (
              <span key={kw} className="mono text-white/25 border border-white/10 rounded-full px-2.5 py-1" style={{ fontSize: "9px" }}>
                #{kw}
              </span>
            ))}
          </div>
        )}

        {/* Streaming */}
        <div>
          <p className="mono text-white/20 mb-2" style={{ fontSize: "9px", letterSpacing: "0.3em" }}>WHERE TO WATCH</p>
          <StreamingProviders providers={movie.providers} title={movie.title} />
        </div>
      </div>
    </div>
  );
}
