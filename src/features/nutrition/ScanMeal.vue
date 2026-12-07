<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import { useAppStore } from "@/app/store/useAppStore";
import { useFitnessMutations } from "@/features/workout/useFitnessQueries";
import { compressImageToBase64 } from "./offlineFoodFallback";
import { analyzeFoodImageWithGemini } from "./aiMealScanner";
import type { MealLog } from "@/shared/types/fitness";

const router = useRouter();
const appStore = useAppStore();
const { saveMeal } = useFitnessMutations();

const foodName = ref("");
const calories = ref<number>(0);
const protein = ref<number>(0);
const carbs = ref<number>(0);
const fat = ref<number>(0);
const coachAdvice = ref("");

const analyzing = ref(false);
const errorMsg = ref("");
const previewUrl = ref("");
const compressedBase64 = ref("");

async function handleImageUpload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0];
  if (!file) return;

  previewUrl.value = URL.createObjectURL(file);
  errorMsg.value = "";
  analyzing.value = true;

  try {
    // Selalu kompres foto dulu agar siap disimpan ke pending jika API gagal
    compressedBase64.value = await compressImageToBase64(file, 720, 0.7);

    const result = await analyzeFoodImageWithGemini(
      compressedBase64.value,
      appStore.apiKey,
    );
    foodName.value = result.foodName;
    calories.value = result.calories;
    protein.value = result.protein;
    carbs.value = result.carbs;
    fat.value = result.fat;
    coachAdvice.value = result.coachAdvice;
  } catch (err: any) {
    errorMsg.value = err.message || "Gagal menganalisis foto makanan.";
  } finally {
    analyzing.value = false;
  }
}

async function handleSavePending() {
  if (!compressedBase64.value) return;

  const timeStr = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const pendingMeal: MealLog = {
    id: crypto.randomUUID(),
    time: timeStr,
    foodName: foodName.value.trim() || "Foto Makanan (Menunggu Scan AI)",
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    burnRunKm: 0,
    burnRunMinutes: 0,
    burnPushups: 0,
    coachAdvice: "Menunggu analisis ulang saat API kembali normal.",
    status: "pending",
    imageBase64: compressedBase64.value,
  };

  await saveMeal.mutateAsync(pendingMeal);
  router.push({ name: "dashboard" });
}

async function handleSaveAnalyzed() {
  if (!foodName.value.trim() || calories.value <= 0) {
    errorMsg.value = "Nama makanan dan kalori wajib diisi.";
    return;
  }

  const timeStr = new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const burnRunKm = Number((calories.value / 70).toFixed(1));

  const meal: MealLog = {
    id: crypto.randomUUID(),
    time: timeStr,
    foodName: foodName.value.trim(),
    calories: calories.value,
    protein: protein.value,
    carbs: carbs.value,
    fat: fat.value,
    burnRunKm,
    burnRunMinutes: Math.round(burnRunKm * 10),
    burnPushups: calories.value * 2,
    coachAdvice: coachAdvice.value || "Catatan nutrisi tersimpan.",
    status: "analyzed",
  };

  await saveMeal.mutateAsync(meal);
  router.push({ name: "dashboard" });
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <div>
      <h2 class="text-base font-bold text-white">Scan & Catat Makanan</h2>
      <p class="text-xs text-slate-400">
        Foto makananmu. Jika AI error, simpan dulu dan scan ulang nanti.
      </p>
    </div>

    <!-- Upload Foto -->
    <label
      class="block bg-slate-900 border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl p-5 text-center cursor-pointer transition"
    >
      <input
        type="file"
        accept="image/*"
        capture="environment"
        class="hidden"
        @change="handleImageUpload"
      />

      <img
        v-if="previewUrl"
        :src="previewUrl"
        alt="Preview makanan"
        class="w-full h-36 object-cover rounded-xl mb-3 border border-slate-800"
      />

      <p class="text-sm font-bold text-emerald-400">
        {{
          analyzing
            ? "⏳ Sedang Menganalisis Foto..."
            : "📸 Ambil / Ganti Foto Makanan"
        }}
      </p>
    </label>

    <!-- Banner Pending Fallback saat Google API Error -->
    <div
      v-if="errorMsg"
      class="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 space-y-3"
    >
      <p class="text-xs text-amber-300">⚠️ {{ errorMsg }}</p>

      <button
        v-if="compressedBase64"
        type="button"
        :disabled="saveMeal.isPending.value"
        @click="handleSavePending"
        class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
      >
        {{
          saveMeal.isPending.value
            ? "Menyimpan..."
            : "⏳ Simpan ke Pending (Hitung Nanti)"
        }}
      </button>
    </div>

    <!-- Form Hasil Analisis / Input Manual -->
    <form
      @submit.prevent="handleSaveAnalyzed"
      class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
    >
      <div>
        <label class="text-xs text-slate-400 block mb-1">Nama Makanan</label>
        <input
          v-model="foodName"
          type="text"
          placeholder="Contoh: Nasi Putih + Dada Ayam + Kangkung"
          class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
        />
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="text-xs text-slate-400 block mb-1">Kalori (kkal)</label>
          <input
            v-model.number="calories"
            type="number"
            min="0"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label class="text-xs text-slate-400 block mb-1">Protein (g)</label>
          <input
            v-model.number="protein"
            type="number"
            min="0"
            step="0.1"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label class="text-xs text-slate-400 block mb-1"
            >Karbohidrat (g)</label
          >
          <input
            v-model.number="carbs"
            type="number"
            min="0"
            step="0.1"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>
        <div>
          <label class="text-xs text-slate-400 block mb-1">Lemak (g)</label>
          <input
            v-model.number="fat"
            type="number"
            min="0"
            step="0.1"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>
      </div>

      <button
        type="submit"
        :disabled="saveMeal.isPending.value"
        class="w-full py-2.5 rounded-xl text-sm font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
      >
        {{ saveMeal.isPending.value ? "Menyimpan..." : "Simpan Makanan" }}
      </button>
    </form>
  </main>
</template>
