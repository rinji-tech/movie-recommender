import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch, TMDBWatchProviders } from "@/lib/tmdb";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const data = await tmdbFetch<TMDBWatchProviders>(`/movie/${id}/watch/providers`);
    const kr = data.results?.KR ?? null;
    return NextResponse.json({ providers: kr });
  } catch {
    return NextResponse.json({ providers: null }, { status: 500 });
  }
}
