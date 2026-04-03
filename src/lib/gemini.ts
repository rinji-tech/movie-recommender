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
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const movieList = movies
    .map((m, i) => `${i + 1}. ${m.title} - 장르: ${m.genres}, 감독: ${m.director}, 줄거리: ${m.overview}`)
    .join("\n");

  const prompt = `당신은 영화 추천 전문가입니다. 사용자가 좋아하는 영화들을 분석해서 취향을 파악하고 비슷한 영화를 추천해주세요.

내가 좋아하는 영화:
${movieList}

이 영화들을 분석해서 내 취향에 맞는 영화 7편을 추천해줘.
각 추천마다 왜 내 취향에 맞는지 이유를 구체적으로 설명해줘.

반드시 아래 JSON 형식으로만 응답하세요. 다른 텍스트 없이 JSON만 출력하세요:
{
  "taste_summary": "사용자 취향 요약 (한 문장)",
  "recommendations": [
    {
      "title": "영화 제목 (한국어)",
      "reason": "추천 이유 (2-3문장)",
      "keywords": ["키워드1", "키워드2", "키워드3"]
    }
  ]
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // Extract JSON from response (handle markdown code blocks)
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse Gemini response as JSON");
  }

  return JSON.parse(jsonMatch[0]) as GeminiResponse;
}
