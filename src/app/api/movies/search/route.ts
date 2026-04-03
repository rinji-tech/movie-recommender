import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch, TMDBSearchResult } from "@/lib/tmdb";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q");
  if (!q || q.trim().length === 0) {
    return NextResponse.json({ results: [] });
  }
  try {
    const data = await tmdbFetch<TMDBSearchResult>("/search/movie", { query: q });
    return NextResponse.json({ results: data.results.slice(0, 8) });
  } catch {
    return NextResponse.json({ error: "영화 검색에 실패했습니다" }, { status: 500 });
  }
}
