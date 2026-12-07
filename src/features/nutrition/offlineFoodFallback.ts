export interface FoodCatalogItem {
  name: string;
  keywords: string[];
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export const LOCAL_FOOD_CATALOG: FoodCatalogItem[] = [
  {
    name: "Nasi Putih (1 Centong / 100g)",
    keywords: ["nasi", "rice"],
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
  },
  {
    name: "Telur Rebus (1 Butir)",
    keywords: ["telur rebus", "telor rebus"],
    calories: 78,
    protein: 6.3,
    carbs: 0.6,
    fat: 5.3,
  },
  {
    name: "Telur Dadar / Ceplok (1 Butir)",
    keywords: ["telur dadar", "telur ceplok", "telor", "telur goreng"],
    calories: 110,
    protein: 6.5,
    carbs: 0.8,
    fat: 9.0,
  },
  {
    name: "Dada Ayam Kukus / Rebus (100g)",
    keywords: ["dada ayam", "ayam rebus", "ayam kukus"],
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
  },
  {
    name: "Ayam Goreng (1 Potong Sedang)",
    keywords: ["ayam goreng", "paha ayam"],
    calories: 260,
    protein: 22,
    carbs: 4,
    fat: 16,
  },
  {
    name: "Tempe Kukus / Bacem (2 Potong)",
    keywords: ["tempe"],
    calories: 150,
    protein: 14,
    carbs: 8,
    fat: 7,
  },
  {
    name: "Tahu Goreng / Kukus (2 Potong)",
    keywords: ["tahu"],
    calories: 115,
    protein: 9,
    carbs: 3,
    fat: 8,
  },
  {
    name: "Tumis Kangkung / Sayur Bening (1 Porsi)",
    keywords: ["kangkung", "sayur", "bayam", "capcay"],
    calories: 85,
    protein: 2.5,
    carbs: 7,
    fat: 5.5,
  },
  {
    name: "Soto Ayam (1 Mangkuk Tanpa Nasi)",
    keywords: ["soto"],
    calories: 310,
    protein: 22,
    carbs: 18,
    fat: 15,
  },
  {
    name: "Sambal Terasi / Bawang (1 Sdm)",
    keywords: ["sambal"],
    calories: 35,
    protein: 0.5,
    carbs: 3,
    fat: 2.5,
  },
  {
    name: "Pisang Cavendish / Lokal (1 Buah)",
    keywords: ["pisang"],
    calories: 105,
    protein: 1.3,
    carbs: 27,
    fat: 0.4,
  },
  {
    name: "Susu / Whey Protein (1 Scoop / Gelas)",
    keywords: ["whey", "susu", "protein"],
    calories: 130,
    protein: 24,
    carbs: 4,
    fat: 1.5,
  },
];

/**
 * Menghitung total makro otomatis dari teks ketikan bebas (misal: "nasi, telur dadar, kangkung")
 */
export function estimateFromLocalCatalog(query: string, portionMultiplier = 1) {
  const lower = query.toLowerCase();
  const matched = LOCAL_FOOD_CATALOG.filter((item) =>
    item.keywords.some((kw) => lower.includes(kw)),
  );

  if (matched.length === 0) return null;

  const totals = matched.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );

  return {
    matchedNames: matched.map((m) => m.name.split(" (")[0]).join(" + "),
    calories: Math.round(totals.calories * portionMultiplier),
    protein: Number((totals.protein * portionMultiplier).toFixed(1)),
    carbs: Number((totals.carbs * portionMultiplier).toFixed(1)),
    fat: Number((totals.fat * portionMultiplier).toFixed(1)),
  };
}

/**
 * Kompres foto ke maksimal 800px JPEG agar upload ke Gemini cepat & anti-timeout
 */
export function compressImageToBase64(
  file: File,
  maxWidth = 800,
  quality = 0.75,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);

      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas context tidak tersedia"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      resolve(dataUrl.split(",")[1]);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
