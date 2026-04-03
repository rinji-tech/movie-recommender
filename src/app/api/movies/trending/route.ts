import { NextResponse } from "next/server";
import { tmdbFetch, TMDBSearchResult } from "@/lib/tmdb";

export async function GET() {
  try {
    const data = await tmdbFetch<TMDBSearchResult>("/trending/movie/week");
    return NextResponse.json({ results: data.results.slice(0, 20) });
  } catch (e) {
    console.error("Trending API error:", e);
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
