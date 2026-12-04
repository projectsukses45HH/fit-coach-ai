<script setup lang="ts">
import { ref } from "vue";
import { analyzeFoodPhoto } from "../services/geminiVision";
import type {
  AnalyzeFoodPhoto,
  MealAnalysis,
  MealLog,
} from "../shared/types/fitness";

const props = defineProps<{
  apiKey: string;
}>();

const emit = defineEmits<{
  (e: "save-meal", meal: MealLog): void;
}>();

const selectedImagePreview = ref<string | null>(null);
const imageBase64 = ref<string>("");
const imageMime = ref<string>("image/jpeg");
const mealNote = ref("");
const isAnalyzing = ref(false);
const analysisResult = ref<MealAnalysis | null>(null);
const errorMsg = ref("");

async function compressImageToBase64(
  file: File,
  maxWidth = 640,
  quality = 0.7,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          // Fallback ke base64 asli jika canvas gagal
          const raw = (event.target?.result as string)?.split(",")[1] || "";
          return resolve(raw);
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        const base64Part = compressedDataUrl.split(",")[1];

        if (!base64Part) {
          const raw = (event.target?.result as string)?.split(",")[1] || "";
          return resolve(raw);
        }

        resolve(base64Part);
      };
      img.onerror = () => reject(new Error("Gagal memuat gambar"));
      img.src = event.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Gagal membaca file"));
    reader.readAsDataURL(file);
  });
}

async function handleFileSelect(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (!file) return;
  const compressedBase64 = await compressImageToBase64(file);
  imageMime.value = file.type || "image/jpeg";
  imageBase64.value = compressedBase64;
  selectedImagePreview.value = `data:image/jpeg;base64,${compressedBase64}`;
  analysisResult.value = null;
  errorMsg.value = "";
}

async function runAnalysis() {
  if (!props.apiKey.trim()) {
    errorMsg.value =
      "Masukkan Gemini API Key dulu di tab Pengingat/Pengaturan ya bro!";
    return;
  }
  if (!imageBase64.value) return;
  isAnalyzing.value = true;
  errorMsg.value = "";
  const config: AnalyzeFoodPhoto = {
    apiKey: props.apiKey.trim(),
    base64Image: imageBase64.value,
    mimeType: imageMime.value,
    useNote: mealNote.value,
  };
  try {
    analysisResult.value = await analyzeFoodPhoto(config);
  } catch (err: any) {
    errorMsg.value = err.message || "Terjadi kesalahan saat analisis gambar.";
  } finally {
    isAnalyzing.value = false;
  }
}

function logMeal() {
  if (!analysisResult.value) return;
  emit("save-meal", {
    ...analysisResult.value,
    id: crypto.randomUUID(),
    time: new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
  analysisResult.value = null;
  selectedImagePreview.value = null;
  mealNote.value = "";
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <h2 class="font-bold text-base">AI Meal & Burn Calculator</h2>

    <label
      class="block w-full border-2 border-dashed border-slate-700 rounded-2xl p-6 text-center cursor-pointer hover:border-emerald-500 transition bg-slate-800/40"
    >
      <input
        type="file"
        accept="image/*"
        capture="environment"
        class="hidden"
        @change="handleFileSelect"
      />
      <img
        v-if="selectedImagePreview"
        :src="selectedImagePreview"
        class="max-h-52 mx-auto rounded-xl object-cover mb-2"
      />
      <div v-else class="py-4">
        <p class="text-emerald-400 font-semibold text-sm">
          Ambil Foto / Pilih Gambar Makanan
        </p>
        <p class="text-xs text-slate-400 mt-1">
          Otomatis hitung kalori, protein, & kebutuhan lari
        </p>
      </div>
    </label>

    <input
      v-model="mealNote"
      type="text"
      placeholder="Catatan porsi (opsional, misal: nasi 1 kepal, tanpa kulit)"
      class="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
    />

    <button
      @click="runAnalysis"
      :disabled="!imageBase64 || isAnalyzing"
      class="w-full py-3 rounded-xl font-bold text-sm bg-emerald-500 text-slate-950 disabled:opacity-40 transition"
    >
      {{
        isAnalyzing
          ? "Menganalisis Nutrisi & Pembakaran..."
          : "Hitung Kalori & Pembakaran"
      }}
    </button>

    <p
      v-if="errorMsg"
      class="text-xs text-rose-400 bg-rose-500/10 p-3 rounded-xl"
    >
      {{ errorMsg }}
    </p>

    <!-- Hasil Analisis -->
    <div
      v-if="analysisResult"
      class="bg-slate-800 rounded-2xl p-4 border border-emerald-500/40 space-y-3"
    >
      <div class="flex justify-between items-start">
        <h3 class="font-bold text-base text-white">
          {{ analysisResult.foodName }}
        </h3>
        <span
          class="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-sm"
        >
          {{ analysisResult.calories }} kkal
        </span>
      </div>

      <div
        class="grid grid-cols-3 gap-2 text-center bg-slate-900/80 p-2.5 rounded-xl text-xs"
      >
        <div>
          <p class="text-slate-400">Protein</p>
          <p class="font-bold text-sky-400 text-sm">
            {{ analysisResult.protein }}g
          </p>
        </div>
        <div>
          <p class="text-slate-400">Karbo</p>
          <p class="font-bold text-amber-400 text-sm">
            {{ analysisResult.carbs }}g
          </p>
        </div>
        <div>
          <p class="text-slate-400">Lemak</p>
          <p class="font-bold text-rose-400 text-sm">
            {{ analysisResult.fat }}g
          </p>
        </div>
      </div>

      <div
        class="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 space-y-1"
      >
        <p class="text-xs font-bold text-amber-400">
          Biaya Pembakaran (BB 82 kg):
        </p>
        <p class="text-xs text-slate-200">
          • Lari santai: <b>{{ analysisResult.burnRunKm }} km</b> (~{{
            analysisResult.burnRunMinutes
          }}
          menit)
        </p>
        <p class="text-xs text-slate-200">
          • Atau Knee Push-up: <b>{{ analysisResult.burnPushups }} repetisi</b>
        </p>
      </div>

      <p class="text-xs text-slate-300 italic">
        "{{ analysisResult.coachAdvice }}"
      </p>

      <button
        @click="logMeal"
        class="w-full py-2.5 rounded-xl bg-sky-500 text-slate-950 font-bold text-sm"
      >
        Simpan ke Catatan Makan Hari Ini
      </button>
    </div>
  </main>
</template>
