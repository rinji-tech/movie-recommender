"use client";

import { useEffect, useRef, useState } from "react";
import { TMDBMovie } from "@/lib/tmdb";
import { tmdbImageUrl } from "@/lib/tmdb";
import Image from "next/image";

interface Props {
  onSelect: (movie: TMDBMovie) => void;
  selectedIds: Set<number>;
}

export default function MovieSearch({ onSelect, selectedIds }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/movies/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results ?? []);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 300);
  }, [query]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleSelect(movie: TMDBMovie) {
    onSelect(movie);
    setQuery("");
    setOpen(false);
    setResults([]);
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-lg">
      <div className="flex items-center gap-2 bg-card border border-border rounded-xl px-4 h-12 focus-within:border-accent transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted flex-shrink-0"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input
          type="text"
          placeholder="영화 제목으로 검색..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
        />
        {loading && (
          <svg className="animate-spin text-muted" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50">
          {results.map((movie) => {
            const alreadySelected = selectedIds.has(movie.id);
            return (
              <button
                key={movie.id}
                onClick={() => !alreadySelected && handleSelect(movie)}
                disabled={alreadySelected}
                className={`flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors ${
                  alreadySelected
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-card-hover"
                }`}
              >
                <Image
                  src={tmdbImageUrl(movie.poster_path, "w92")}
                  alt={movie.title}
                  width={32}
                  height={48}
                  className="rounded object-cover flex-shrink-0"
                  unoptimized
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{movie.title}</p>
                  <p className="text-xs text-muted">
                    {movie.release_date?.slice(0, 4)} · ⭐ {movie.vote_average?.toFixed(1)}
                  </p>
                </div>
                {alreadySelected && (
                  <span className="text-xs text-accent flex-shrink-0">선택됨</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
