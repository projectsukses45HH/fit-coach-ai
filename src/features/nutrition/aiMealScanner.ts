export interface ScannedMealResult {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  coachAdvice: string;
}

const PROMPT = `Analisis makanan pada gambar ini dan kembalikan HANYA JSON valid tanpa markdown dengan format persis:
{"foodName":"nama makanan dalam bahasa Indonesia","calories":angka,"protein":angka,"carbs":angka,"fat":angka,"coachAdvice":"saran singkat max 1 kalimat"}`;

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs = 12000,
) {
  const controller = new AbortController();
  const id = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function analyzeFoodImageWithGemini(
  base64Jpeg: string,
  apiKey: string,
): Promise<ScannedMealResult> {
  if (!apiKey) {
    throw new Error("API Key Gemini belum diisi.");
  }

  const models = [
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
  ];

  for (const model of models) {
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: PROMPT },
                  {
                    inline_data: { mime_type: "image/jpeg", data: base64Jpeg },
                  },
                ],
              },
            ],
            generationConfig: { responseMimeType: "application/json" },
          }),
        },
      );

      if (!res.ok) continue;
      const json = await res.json();
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(rawText.replace(/```json|```/g, "").trim());

      if (parsed?.foodName) {
        return {
          foodName: parsed.foodName,
          calories: Number(parsed.calories || 0),
          protein: Number(parsed.protein || 0),
          carbs: Number(parsed.carbs || 0),
          fat: Number(parsed.fat || 0),
          coachAdvice: parsed.coachAdvice || "Tetap jaga porsi harianmu!",
        };
      }
    } catch {
      continue;
    }
  }

  throw new Error("Server Gemini sedang sibuk / limit tercapai.");
}
