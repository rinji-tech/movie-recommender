import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface GeminiRecommendation {
  title: string;
  reason: string;
  keywords: string[];
}

export interface GeminiResponse {
  taste_summary: string;
  recommendations: GeminiRecommendation[];
}

export async function getRecommendations(
  movies: { title: string; genres: string; director: string; overview: string }[]
): Promise<GeminiResponse> {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

  const movieList = movies
    .map((m) => `${m.title}(${m.genres})`)
    .join(", ");

  const prompt = `영화 추천: ${movieList}를 좋아하는 사용자에게 비슷한 영화 5편 추천. 짧은 이유 포함. JSON만 출력:
{"taste_summary":"취향 한 줄","recommendations":[{"title":"영화명","reason":"이유 1문장","keywords":["키워드1","키워드2"]}]}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse Gemini response as JSON");
  }

  return JSON.parse(jsonMatch[0]) as GeminiResponse;
}
