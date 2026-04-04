import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch, TMDBSearchResult, TMDBMovie } from "@/lib/tmdb";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.trim().length === 0) {
    return NextResponse.json({ results: [] });
  }
  try {
    const normalized = q.replace(/\s+/g, "");
    const queries = normalized !== q.trim() ? [q, normalized] : [q];

    const results = await Promise.all(
      queries.map((query) => tmdbFetch<TMDBSearchResult>("/search/movie", { query }))
    );

    const seen = new Set<number>();
    const merged: TMDBMovie[] = [];
    for (const r of results) {
      for (const movie of r.results) {
        if (!seen.has(movie.id)) {
          seen.add(movie.id);
          merged.push(movie);
        }
      }
    }

    return NextResponse.json({ results: merged.slice(0, 8) });
  } catch {
    return NextResponse.json({ error: "영화 검색에 실패했습니다" }, { status: 500 });
  }
}
