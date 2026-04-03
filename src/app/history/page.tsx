"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { tmdbImageUrl } from "@/lib/tmdb";
import Image from "next/image";
import Link from "next/link";

interface HistoryItem {
  id: string;
  taste_summary: string;
  input_movies: { tmdb_id: number; title: string; poster_path: string | null }[];
  created_at: string;
}

export default function HistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }
      setLoggedIn(true);

      const { data } = await supabase
        .from("recommendations")
        .select("id, input_movies, taste_summary, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);

      setHistory((data as HistoryItem[]) ?? []);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <svg className="animate-spin text-accent" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
        </svg>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
        <p className="text-muted">로그인하면 추천 기록을 볼 수 있어요</p>
        <Link
          href="/login"
          className="bg-accent text-white px-5 py-2 rounded-full text-sm hover:bg-accent-hover transition-colors"
        >
          로그인하기
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">내 추천 기록</h1>
        <Link href="/" className="text-sm text-accent hover:underline">
          + 새 추천
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="text-center py-16 text-muted">
          <p className="mb-4">아직 추천 기록이 없어요</p>
          <button
            onClick={() => router.push("/")}
            className="text-accent hover:underline text-sm"
          >
            첫 추천 받으러 가기
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {history.map((item) => (
            <Link
              key={item.id}
              href={`/recommendations/${item.id}`}
              className="flex items-center gap-4 bg-card hover:bg-card-hover border border-border rounded-2xl p-4 transition-colors"
            >
              {/* Poster thumbnails */}
              <div className="flex -space-x-2 flex-shrink-0">
                {item.input_movies.slice(0, 3).map((m, i) => (
                  <div
                    key={m.tmdb_id}
                    className="w-10 h-14 relative rounded-lg overflow-hidden border-2 border-background"
                    style={{ zIndex: 3 - i }}
                  >
                    <Image
                      src={tmdbImageUrl(m.poster_path, "w92")}
                      alt={m.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                ))}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {item.input_movies.map((m) => m.title).join(", ")}
                </p>
                {item.taste_summary && (
                  <p className="text-xs text-muted line-clamp-1 mt-0.5">{item.taste_summary}</p>
                )}
                <p className="text-xs text-muted mt-1">
                  {new Date(item.created_at).toLocaleDateString("ko-KR")}
                </p>
              </div>

              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted flex-shrink-0"><polyline points="9 18 15 12 9 6"/></svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
