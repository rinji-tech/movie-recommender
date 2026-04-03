import { NextRequest, NextResponse } from "next/server";
import { tmdbFetch, TMDBMovieDetail, TMDBSearchResult, TMDBWatchProviders, tmdbImageUrl } from "@/lib/tmdb";
import { getRecommendations } from "@/lib/gemini";
import { supabase } from "@/lib/supabase";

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

  // 2. Get AI recommendations (retry once on parse failure)
  let geminiResult;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      geminiResult = await getRecommendations(moviesForGemini);
      break;
    } catch (e) {
      if (attempt === 1) {
        console.error("Gemini failed:", e);
        return NextResponse.json({ error: "AI 추천 생성에 실패했습니다. 다시 시도해주세요." }, { status: 500 });
      }
    }
  }

  if (!geminiResult) {
    return NextResponse.json({ error: "AI 추천 생성에 실패했습니다" }, { status: 500 });
  }

  // 3. Search TMDB for recommended movies + get streaming providers
  const resultMovies = await Promise.all(
    geminiResult.recommendations.map(async (rec) => {
      let tmdbId: number | null = null;
      let posterPath: string | null = null;
      let rating = 0;
      let genres: string[] = [];

      try {
        const search = await tmdbFetch<TMDBSearchResult>("/search/movie", { query: rec.title });
        const top = search.results[0];
        if (top) {
          tmdbId = top.id;
          posterPath = top.poster_path;
          rating = top.vote_average;

          // Get streaming providers
          const providerData = await tmdbFetch<TMDBWatchProviders>(`/movie/${top.id}/watch/providers`);
          const kr = providerData.results?.KR;
          const flatrate = kr?.flatrate ?? [];
          const providers = flatrate.map((p) => ({
            name: p.provider_name,
            logo_url: tmdbImageUrl(p.logo_path, "w45"),
            link: kr?.link ?? null,
          }));

          // Get genres
          const detail = await tmdbFetch<TMDBMovieDetail>(`/movie/${top.id}`);
          genres = detail.genres?.map((g) => g.name) ?? [];

          return {
            tmdb_id: tmdbId,
            title: rec.title,
            poster_path: posterPath,
            reason: rec.reason,
            keywords: rec.keywords,
            rating,
            genres,
            providers,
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

  // 4. Save to Supabase if user is logged in
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.replace("Bearer ", "");
  let savedId = crypto.randomUUID();

  if (token) {
    const { data: { user } } = await supabase.auth.getUser(token);
    if (user) {
      const { data, error } = await supabase
        .from("recommendations")
        .insert({
          user_id: user.id,
          input_movies: inputMovies,
          result_movies: resultMovies,
          taste_summary: geminiResult.taste_summary,
        })
        .select("id")
        .single();

      if (!error && data) {
        savedId = data.id;
      }
    }
  }

  return NextResponse.json({
    id: savedId,
    taste_summary: geminiResult.taste_summary,
    input_movies: inputMovies,
    result_movies: resultMovies,
  });
}
