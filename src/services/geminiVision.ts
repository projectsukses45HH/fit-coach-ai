import type { AnalyzeFoodPhoto, MealAnalysis } from "../types/fitness"


export async function analyzeFoodPhoto(config: AnalyzeFoodPhoto): Promise<MealAnalysis> {
    const prompt = `Analisis foto makanan ini untuk pria tinggi 175 cm berat 82 kg yang sedang program fat loss (target 1850 kkal & 125g protein/hari).
        Catatan tambahan user: "${config.useNote || 'Tidak ada'}". Hitung estimasi kalori, proten(gram), karbohidrat (gram), lemak (gram), serta berapa KM lari santain(pace ~10-11 min/km untuk BB 82 kg, ~80 kkal/km), berapa menit lari tersebut, dan berapa repitisi knee push-up (~0.5 kkal/rep) yang dibutuhkan untuk membakar total makanan ini. Berikan saran singkatgaya personal trainer Indonesia yang suprtif dan praktis.
        Balas HANYA dalam JSON valid sesuai skema: 
        {
            "foodName": "string",
            "calories": number,
            "protein": number,
            "carbs": number,
            "fat": number,
            "burnRunKm": number,
            "burnRunMinutes": number,
            "burnPushups": number,
            "coachAdvice": "string"
        }`
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${config.apiKey}`, 
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json'},
                body: JSON.stringify({
                    contents:[
                        {
                            parts: [
                                {text: prompt},
                                {
                                    inline_data: {
                                        mime_type: config.mimeType,
                                        data: config.base64Image
                                    }
                                }
                            ]
                        }
                    ],
                    generationConfig:{
                        responseMimeType: 'application/json',
                        temperature: 0.2,
                        thinkingConfig: {
                            thinkingBudget: 0
                        }
                    }
                })
            }
        )


        if(!response.ok){
            const err = await response.json()
            throw new Error(err.error?.message || 'Gagal menghubungkan Gemini API')
        }

        const data = await response.json()
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text
        return JSON.parse(rawText) as MealAnalysis
}