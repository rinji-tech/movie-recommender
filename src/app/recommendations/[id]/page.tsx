"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { tmdbImageUrl } from "@/lib/tmdb";
import Image from "next/image";
import RecommendationCard from "@/components/RecommendationCard";
import Link from "next/link";

interface InputMovie {
  tmdb_id: number;
  title: string;
  poster_path: string | null;
}

interface ResultMovie {
  tmdb_id: number | null;
  title: string;
  poster_path: string | null;
  reason: string;
  keywords: string[];
  rating: number;
  genres: string[];
  providers: { name: string; logo_url: string; link: string | null }[];
}

interface RecommendationData {
  id: string;
  taste_summary: string;
  input_movies: InputMovie[];
  result_movies: ResultMovie[];
}

export default function RecommendationPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<RecommendationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      // Try Supabase first (for logged-in users with saved records)
      const { data: row } = await supabase
        .from("recommendations")
        .select("*")
        .eq("id", id)
        .single();

      if (row) {
        setData(row as RecommendationData);
      } else {
        // Fallback: check sessionStorage for non-logged-in users
        const cached = sessionStorage.getItem(`rec_${id}`);
        if (cached) {
          setData(JSON.parse(cached) as RecommendationData);
        } else {
          setError("추천 결과를 찾을 수 없습니다.");
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <svg className="animate-spin text-accent" xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
        </svg>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-muted">{error ?? "결과를 불러올 수 없습니다"}</p>
        <button onClick={() => router.push("/")} className="text-accent hover:underline text-sm">
          홈으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Input movies row */}
      <div className="mb-6">
        <p className="text-xs text-muted uppercase tracking-wider mb-3">선택한 영화</p>
        <div className="flex flex-wrap gap-2">
          {data.input_movies.map((m) => (
            <div key={m.tmdb_id} className="flex items-center gap-2 bg-card rounded-lg px-3 py-1.5 border border-border">
              {m.poster_path && (
                <Image
                  src={tmdbImageUrl(m.poster_path, "w92")}
                  alt={m.title}
                  width={20}
                  height={30}
                  className="rounded object-cover"
                  unoptimized
                />
              )}
              <span className="text-sm font-medium">{m.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Taste summary */}
      <div className="bg-accent/10 border border-accent/20 rounded-2xl px-5 py-4 mb-8">
        <p className="text-xs text-accent font-semibold uppercase tracking-wider mb-1">AI 취향 분석</p>
        <p className="text-sm leading-relaxed">{data.taste_summary}</p>
      </div>

      {/* Recommendation list */}
      <h2 className="text-lg font-bold mb-4">추천 영화</h2>
      <div className="flex flex-col gap-4">
        {data.result_movies.map((movie, i) => (
          <RecommendationCard key={movie.tmdb_id ?? movie.title} movie={movie} index={i} />
        ))}
      </div>

      {/* Back button */}
      <div className="mt-8 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-accent hover:underline"
        >
          ← 다시 추천받기
        </Link>
      </div>
    </div>
  );
}
