"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TMDBMovie } from "@/lib/tmdb";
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
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ movieIds: selected.map((m) => m.id) }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "추천 생성에 실패했습니다");
      }
      const data = await res.json();
      // Store result in sessionStorage for non-logged-in users
      sessionStorage.setItem(`rec_${data.id}`, JSON.stringify(data));
      router.push(`/recommendations/${data.id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold mb-2">🎬 내 취향 영화 추천</h1>
        <p className="text-muted">좋아하는 영화를 골라주세요. AI가 취향을 분석해서 추천해드려요.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left panel: search + trending */}
        <div className="flex-1 min-w-0">
          <div className="mb-6">
            <MovieSearch onSelect={handleSelect} selectedIds={selectedIds} />
          </div>

          <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
            지금 인기 영화
          </h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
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

        {/* Right panel: selected + button */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="lg:sticky lg:top-20 flex flex-col gap-4">
            <SelectedMovies movies={selected} onRemove={handleRemove} />

            {selected.length === 0 && (
              <p className="text-sm text-muted text-center py-8 border border-dashed border-border rounded-xl">
                영화를 1~5편 선택하면<br />추천을 받을 수 있어요
              </p>
            )}

            {error && (
              <div className="text-sm text-red-500 bg-red-500/10 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <button
              onClick={handleRecommend}
              disabled={selected.length === 0 || loading}
              className="w-full h-12 bg-accent text-white font-semibold rounded-xl hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/></svg>
                  AI 분석 중...
                </>
              ) : (
                "✨ 추천 받기"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
