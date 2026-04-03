import { NextResponse } from "next/server";
import { tmdbFetch, TMDBSearchResult } from "@/lib/tmdb";

export async function GET() {
  try {
    const data = await tmdbFetch<TMDBSearchResult>("/trending/movie/week");
    return NextResponse.json({ results: data.results.slice(0, 20) });
  } catch {
    return NextResponse.json({ error: "트렌딩 영화 조회에 실패했습니다" }, { status: 500 });
  }
}
