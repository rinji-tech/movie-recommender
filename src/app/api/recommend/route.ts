import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch, TMDBMovieDetail, TMDBSearchResult, TMDBWatchProviders, tmdbImageUrl } from "@/lib/tmdb";
import { getRecommendations } from "@/lib/gemini";
import { createClient } from "@supabase/supabase-js";

// Server-side Supabase client with service role for public writes
function getServerSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

export async function POST(req: NextRequest) {
  const { movieIds } = await req.json();

  if (!Array.isArray(movieIds) || movieIds.length === 0) {
    return NextResponse.json({ error: "영화를 선택해주세요" }, { status: 400 });
  }

  // 1. Fetch movie details from TMDB
  const movieDetails = await Promise.all(
    movieIds.map((id: number) =>
      tmdbFetch<TMDBMovieDetail>(`/movie/${id}`, { append_to_response: "credits,keywords" })
    )
  );

  const inputMovies = movieDetails.map((m) => ({
    tmdb_id: m.id,
    title: m.title,
    poster_path: m.poster_path,
  }));

  const moviesForGemini = movieDetails.map((m) => ({
    title: m.title,
    genres: m.genres?.map((g) => g.name).join(", ") ?? "",
    director: m.credits?.crew.find((c) => c.job === "Director")?.name ?? "알 수 없음",
    overview: m.overview?.slice(0, 200) ?? "",
  }));

  // 2. Get AI recommendations (retry with delay on failure)
  let geminiResult;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      geminiResult = await getRecommendations(moviesForGemini);
      break;
    } catch (e) {
      if (attempt === 1) {
        console.error("Gemini failed:", e);
        return NextResponse.json({ error: "AI 추천 생성에 실패했습니다. 잠시 후 다시 시도해주세요. (API 요청 한도 초과일 수 있습니다)" }, { status: 500 });
      }
      await new Promise((r) => setTimeout(r, 3000));
    }
  }

  if (!geminiResult) {
    return NextResponse.json({ error: "AI 추천 생성에 실패했습니다" }, { status: 500 });
  }

  // 3. Search TMDB for recommended movies + get providers (flatrate + rent + buy)
  const resultMovies = await Promise.all(
    geminiResult.recommendations.map(async (rec) => {
      try {
        const search = await tmdbFetch<TMDBSearchResult>("/search/movie", { query: rec.title });
        const top = search.results[0];
        if (top) {
          const [providerData, detail] = await Promise.all([
            tmdbFetch<TMDBWatchProviders>(`/movie/${top.id}/watch/providers`),
            tmdbFetch<TMDBMovieDetail>(`/movie/${top.id}`),
          ]);

          const kr = providerData.results?.KR;
          const link = kr?.link ?? null;

          // Combine flatrate + rent + buy
          const flatrate = (kr?.flatrate ?? []).map((p) => ({
            name: p.provider_name,
            logo_url: tmdbImageUrl(p.logo_path, "w45"),
            link,
            type: "streaming" as const,
          }));
          const rent = (kr?.rent ?? []).map((p) => ({
            name: p.provider_name,
            logo_url: tmdbImageUrl(p.logo_path, "w45"),
            link,
            type: "rent" as const,
          }));
          const buy = (kr?.buy ?? []).map((p) => ({
            name: p.provider_name,
            logo_url: tmdbImageUrl(p.logo_path, "w45"),
            link,
            type: "buy" as const,
          }));

          return {
            tmdb_id: top.id,
            title: top.title || rec.title,
            poster_path: top.poster_path,
            reason: rec.reason,
            keywords: rec.keywords,
            rating: top.vote_average,
            genres: detail.genres?.map((g) => g.name) ?? [],
            providers: [...flatrate, ...rent, ...buy],
          };
        }
      } catch (e) {
        console.error("TMDB search error for:", rec.title, e);
      }

      return {
        tmdb_id: null,
        title: rec.title,
        poster_path: null,
        reason: rec.reason,
        keywords: rec.keywords,
        rating: 0,
        genres: [],
        providers: [],
      };
    })
  );

  // 4. Save to Supabase (no login required)
  const sb = getServerSupabase();
  let savedId = crypto.randomUUID();

  const { data, error } = await sb
    .from("recommendations")
    .insert({
      input_movies: inputMovies,
      result_movies: resultMovies,
      taste_summary: geminiResult.taste_summary,
    })
    .select("id")
    .single();

  if (!error && data) {
    savedId = data.id;
  } else {
    console.error("Supabase save error:", error);
  }

  return NextResponse.json({
    id: savedId,
    taste_summary: geminiResult.taste_summary,
    input_movies: inputMovies,
    result_movies: resultMovies,
  });
}
