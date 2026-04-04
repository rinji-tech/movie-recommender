"use client";

import { useEffect, useState, useCallback } from "react";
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
  providers: { name: string; logo_url: string; link: string | null; type: "streaming" | "rent" | "buy" }[];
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
  const [copied, setCopied] = useState(false);

  const handleShare = useCallback(async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, []);

  useEffect(() => {
    async function load() {
      const { data: row } = await supabase
        .from("recommendations")
        .select("*")
        .eq("id", id)
        .single();

      if (row) {
        setData(row as RecommendationData);
      } else {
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <svg className="animate-spin text-white/20" xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
        </svg>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <p className="mono text-white/20" style={{ fontSize: "11px" }}>{error ?? "결과를 불러올 수 없습니다"}</p>
        <button onClick={() => router.push("/")} className="mono text-white/40 hover:text-white/70 transition-colors" style={{ fontSize: "10px", letterSpacing: "0.3em" }}>
          ← BACK TO HOME
        </button>
      </div>
    );
  }

  return (
    <div className="w-[92vw] mx-auto pb-20 animate-slide-up">
      {/* Top bar: Back + Share */}
      <div className="flex items-center justify-between mb-10">
        <Link href="/" className="mono text-white/60 hover:text-white transition-colors border border-white/20 hover:border-white/50 rounded-xl px-5 py-2.5" style={{ fontSize: "10px", letterSpacing: "0.3em" }}>
          ← NEW SEARCH
        </Link>
        <button
          onClick={handleShare}
          className="silver-btn px-6 py-3 rounded-xl text-xs flex items-center gap-2"
        >
          {copied ? (
            "COPIED!"
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
              SHARE
            </>
          )}
        </button>
      </div>

      {/* Input movies */}
      <div className="mb-10">
        <p className="mono text-white/20 mb-4" style={{ fontSize: "9px", letterSpacing: "0.4em" }}>— BASED ON</p>
        <div className="flex flex-wrap gap-2">
          {data.input_movies.map((m) => (
            <div key={m.tmdb_id} className="flex items-center gap-2 glass rounded-xl px-3 py-2">
              {m.poster_path && (
                <Image
                  src={tmdbImageUrl(m.poster_path, "w92")}
                  alt={m.title}
                  width={18}
                  height={27}
                  className="rounded object-cover"
                  unoptimized
                />
              )}
              <span className="text-white/60 text-xs font-light" style={{ fontFamily: "var(--font-inter)" }}>
                {m.title}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Taste summary hero */}
      <div className="glass rounded-[2rem] px-8 py-10 mb-12 text-center">
        <p className="mono text-white/20 mb-4" style={{ fontSize: "9px", letterSpacing: "0.5em" }}>
          AI TASTE ANALYSIS
        </p>
        <p className="text-white text-lg sm:text-xl leading-relaxed font-light" style={{ fontFamily: "var(--font-inter)" }}>
          {data.taste_summary}
        </p>
      </div>

      {/* Best deal summary */}
      {(() => {
        const streaming: string[] = [];
        const rentOnly: string[] = [];
        const buyOnly: string[] = [];
        const noInfo: string[] = [];
        for (const m of data.result_movies) {
          if (m.providers.some((p) => p.type === "streaming")) streaming.push(m.title);
          else if (m.providers.some((p) => p.type === "rent")) rentOnly.push(m.title);
          else if (m.providers.some((p) => p.type === "buy")) buyOnly.push(m.title);
          else noInfo.push(m.title);
        }
        return (
          <div className="glass rounded-2xl px-6 py-5 mb-10">
            <p className="mono text-white/20 mb-4" style={{ fontSize: "9px", letterSpacing: "0.4em" }}>— 가장 저렴하게 보는 법</p>
            <div className="flex flex-col gap-3">
              {streaming.length > 0 && (
                <div className="flex gap-3 items-start">
                  <span className="mono text-emerald-400/70 flex-shrink-0 mt-0.5" style={{ fontSize: "9px", letterSpacing: "0.2em" }}>구독 포함</span>
                  <span className="text-white/50 text-xs font-light" style={{ fontFamily: "var(--font-inter)" }}>{streaming.join(", ")}</span>
                </div>
              )}
              {rentOnly.length > 0 && (
                <div className="flex gap-3 items-start">
                  <span className="mono text-yellow-400/70 flex-shrink-0 mt-0.5" style={{ fontSize: "9px", letterSpacing: "0.2em" }}>대여 가능</span>
                  <span className="text-white/50 text-xs font-light" style={{ fontFamily: "var(--font-inter)" }}>{rentOnly.join(", ")}</span>
                </div>
              )}
              {buyOnly.length > 0 && (
                <div className="flex gap-3 items-start">
                  <span className="mono text-orange-400/70 flex-shrink-0 mt-0.5" style={{ fontSize: "9px", letterSpacing: "0.2em" }}>구매만 가능</span>
                  <span className="text-white/50 text-xs font-light" style={{ fontFamily: "var(--font-inter)" }}>{buyOnly.join(", ")}</span>
                </div>
              )}
              {noInfo.length > 0 && (
                <div className="flex gap-3 items-start">
                  <span className="mono text-white/20 flex-shrink-0 mt-0.5" style={{ fontSize: "9px", letterSpacing: "0.2em" }}>정보 없음</span>
                  <span className="text-white/30 text-xs font-light" style={{ fontFamily: "var(--font-inter)" }}>{noInfo.join(", ")}</span>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Results */}
      <div className="mb-8">
        <p className="mono text-white/20 mb-6" style={{ fontSize: "9px", letterSpacing: "0.4em" }}>— RECOMMENDATIONS</p>
        <div className="flex flex-col gap-4">
          {data.result_movies.map((movie, i) => (
            <RecommendationCard key={movie.tmdb_id ?? movie.title} movie={movie} index={i} />
          ))}
        </div>
      </div>

    </div>
  );
}
