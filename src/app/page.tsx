"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TMDBMovie } from "@/lib/tmdb";
import { supabase } from "@/lib/supabase";
import MovieCard from "@/components/MovieCard";
import MovieSearch from "@/components/MovieSearch";
import SelectedMovies from "@/components/SelectedMovies";

export default function HomePage() {
  const router = useRouter();
  const [trending, setTrending] = useState<TMDBMovie[]>([]);
  const [selected, setSelected] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/movies/trending")
      .then((r) => r.json())
      .then((d) => setTrending(d.results ?? []));
  }, []);

  const selectedIds = new Set(selected.map((m) => m.id));

  function handleSelect(movie: TMDBMovie) {
    if (selected.length >= 5 || selectedIds.has(movie.id)) return;
    setSelected((prev) => [...prev, movie]);
  }

  function handleRemove(id: number) {
    setSelected((prev) => prev.filter((m) => m.id !== id));
  }

  async function handleRecommend() {
    if (selected.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      // Get auth token if logged in
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        headers["Authorization"] = `Bearer ${session.access_token}`;
      }

      const res = await fetch("/api/recommend", {
        method: "POST",
        headers,
        body: JSON.stringify({ movieIds: selected.map((m) => m.id) }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "추천 생성에 실패했습니다");
      }
      const data = await res.json();
      sessionStorage.setItem(`rec_${data.id}`, JSON.stringify(data));
      router.push(`/recommendations/${data.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-[92vw] mx-auto pb-20">
      {/* Hero */}
      <div className="text-center py-16 animate-slide-up">
        <p className="mono text-white/30 mb-6 tracking-[0.5em]">AI FILM CURATOR</p>
        <h1 className="serif text-white mb-4" style={{ fontSize: "clamp(42px, 8vw, 120px)" }}>
          <span className="silver-text">Discover</span> your<br />
          next obsession
        </h1>
        <p className="text-white/40 text-sm font-light mt-6" style={{ fontFamily: "var(--font-inter)" }}>
          좋아하는 영화를 선택하면 AI가 취향을 분석해 추천해드려요
        </p>
      </div>

      {/* Metadata bar */}
      <div className="flex justify-center gap-8 mb-12 animate-slide-up-delay-1">
        {[
          { label: "POWERED BY", value: "GEMINI AI" },
          { label: "DATA SOURCE", value: "TMDB" },
          { label: "MAX SELECT", value: "5 FILMS" },
        ].map((item) => (
          <div key={item.label} className="text-center">
            <p className="mono text-white/20" style={{ fontSize: "9px" }}>{item.label}</p>
            <p className="mono text-white/60 mt-1" style={{ fontSize: "11px" }}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="flex justify-center mb-12 animate-slide-up-delay-2 relative" style={{ zIndex: 100 }}>
        <MovieSearch onSelect={handleSelect} selectedIds={selectedIds} />
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Movie grid */}
        <div className="flex-1 min-w-0 animate-slide-up-delay-3">
          <p className="mono text-white/30 mb-6" style={{ fontSize: "10px", letterSpacing: "0.4em" }}>
            — TRENDING NOW
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {trending.slice(0, 20).map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                selected={selectedIds.has(movie.id)}
                onSelect={selected.length < 5 ? handleSelect : undefined}
              />
            ))}
          </div>
        </div>

        {/* Side panel */}
        <div className="lg:w-72 flex-shrink-0">
          <div className="lg:sticky lg:top-20 flex flex-col gap-4">

            {selected.length === 0 ? (
              <div className="glass rounded-2xl p-6 text-center">
                <p className="mono text-white/20 mb-2" style={{ fontSize: "9px", letterSpacing: "0.4em" }}>
                  SELECTION
                </p>
                <p className="text-white/30 text-sm font-light mt-3" style={{ fontFamily: "var(--font-inter)" }}>
                  영화를 1~5편 선택하면<br />추천을 받을 수 있어요
                </p>
              </div>
            ) : (
              <div className="glass rounded-2xl p-4">
                <p className="mono text-white/30 mb-3" style={{ fontSize: "9px", letterSpacing: "0.4em" }}>
                  SELECTED — {selected.length}/5
                </p>
                <SelectedMovies movies={selected} onRemove={handleRemove} />
              </div>
            )}

            {error && (
              <div className="glass rounded-xl px-4 py-3">
                <p className="mono text-white/50" style={{ fontSize: "10px" }}>{error}</p>
              </div>
            )}

            <button
              onClick={handleRecommend}
              disabled={selected.length === 0 || loading}
              className="silver-btn w-full py-4 rounded-xl disabled:opacity-20 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                  </svg>
                  ANALYSING...
                </>
              ) : (
                "GET RECOMMENDATIONS"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
