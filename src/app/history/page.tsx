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
      if (!user) { setLoading(false); return; }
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <svg className="animate-spin text-white/20" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
        </svg>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 animate-slide-up">
        <p className="mono text-white/20" style={{ fontSize: "10px", letterSpacing: "0.4em" }}>
          LOGIN REQUIRED
        </p>
        <h2 className="serif silver-text text-5xl">Access denied</h2>
        <Link href="/login" className="silver-btn px-6 py-3 rounded-xl text-xs">
          SIGN IN
        </Link>
      </div>
    );
  }

  return (
    <div className="w-[92vw] mx-auto pb-20 animate-slide-up">
      <div className="flex items-end justify-between mb-12">
        <div>
          <p className="mono text-white/20 mb-3" style={{ fontSize: "9px", letterSpacing: "0.5em" }}>
            ARCHIVE
          </p>
          <h1 className="serif silver-text" style={{ fontSize: "clamp(32px, 5vw, 72px)" }}>
            My History
          </h1>
        </div>
        <Link href="/" className="mono text-white/30 hover:text-white/60 transition-colors" style={{ fontSize: "10px", letterSpacing: "0.3em" }}>
          + NEW
        </Link>
      </div>

      {history.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center">
          <p className="mono text-white/20 mb-4" style={{ fontSize: "10px" }}>NO RECORDS YET</p>
          <button onClick={() => router.push("/")} className="mono text-white/30 hover:text-white/60 transition-colors" style={{ fontSize: "10px", letterSpacing: "0.3em" }}>
            GET YOUR FIRST RECOMMENDATION →
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {history.map((item, i) => (
            <Link
              key={item.id}
              href={`/recommendations/${item.id}`}
              className="glass flex items-center gap-5 rounded-2xl p-5 hover:bg-white/[0.04] hover:border-white/20 transition-all group"
            >
              <p className="mono text-white/15 flex-shrink-0 w-6" style={{ fontSize: "10px" }}>
                {String(i + 1).padStart(2, "0")}
              </p>

              <div className="flex -space-x-2 flex-shrink-0">
                {item.input_movies.slice(0, 3).map((m, idx) => (
                  <div
                    key={m.tmdb_id}
                    className="w-9 h-12 relative rounded-lg overflow-hidden border border-white/10"
                    style={{ zIndex: 3 - idx }}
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

              <div className="flex-1 min-w-0">
                <p className="text-white/60 text-sm font-light truncate group-hover:text-white/80 transition-colors" style={{ fontFamily: "var(--font-inter)" }}>
                  {item.input_movies.map((m) => m.title).join(" · ")}
                </p>
                {item.taste_summary && (
                  <p className="mono text-white/20 mt-1 truncate" style={{ fontSize: "9px" }}>
                    {item.taste_summary}
                  </p>
                )}
              </div>

              <p className="mono text-white/20 flex-shrink-0" style={{ fontSize: "9px" }}>
                {new Date(item.created_at).toLocaleDateString("ko-KR")}
              </p>

              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-white/20 flex-shrink-0 group-hover:text-white/40 transition-colors">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
