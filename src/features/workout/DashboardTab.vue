<script setup lang="ts">
import { ref, computed } from "vue";
import {
  type MealLog,
  type QuickFoodPreset,
  type WorkoutItem,
} from "../../shared/types/fitness.ts";
import WorkoutGuideModal from "./WorkoutGuideModal.vue";
import { useProfileQuery } from "../profile/useProfileQuery.ts";
import {
  getTodayKey,
  useFitnessHistoryQuery,
  useFitnessMutations,
  useWeeklyWorkoutsQuery,
} from "./useFitnessQueries.ts";
import { useRouter } from "vue-router";
import { calculateDailyBurnedCalories } from "./caloriesBurnCalories.ts";
import { analyzeFoodImageWithGemini } from "../nutrition/aiMealScanner.ts";
import { useAppStore } from "@/app/store/useAppStore.ts";

const router = useRouter();
const todayKey = getTodayKey();
const retryingMealId = ref<string | null>(null);
const retryError = ref("");

const appStore = useAppStore();

const { data: profile, isLoading: isProfileLoading } = useProfileQuery();
const { data: weeklyWorkouts, isLoading: isWorkoutsLoading } =
  useWeeklyWorkoutsQuery();
const { data: fitnessHistory, isLoading: isHistoryLoading } =
  useFitnessHistoryQuery();
const { syncDailyLog, quickAddPreset, deleteMeal, updateMeal } =
  useFitnessMutations();

const selectedWorkoutGuide = ref<WorkoutItem | null>(null);
const activeWeight = computed(
  () => todayRecord.value.weight ?? profile.value?.target_weight_kg ?? 65,
);

const burnedCalories = computed(() => {
  return calculateDailyBurnedCalories(
    todayRecord.value.completedWorkouts,
    weeklyWorkouts.value || [],
    todayRecord.value.pushups,
    activeWeight.value,
  );
});

const netCalories = computed(() => {
  return totalCalories.value - burnedCalories.value;
});

const todayWorkouts = computed(() => {
  const todayDow = new Date().getDay(); // 0 (Sun) - 6 (Sat)
  return (weeklyWorkouts.value || []).filter((w) =>
    w.dayOfWeek?.includes(todayDow),
  );
});

const todayRecord = computed(() => {
  return (
    fitnessHistory.value?.[todayKey] || {
      date: todayKey,
      pushups: 0,
      meals: [],
      completedWorkouts: [],
    }
  );
});

const totalCalories = computed(() =>
  todayRecord.value.meals.reduce((s, m) => s + m.calories, 0),
);
const totalProtein = computed(() =>
  todayRecord.value.meals.reduce((s, m) => s + m.protein, 0),
);

const calorieProgress = computed(() => {
  const target = profile.value?.target_calories || 2000;
  return Math.min(100, Math.round((totalCalories.value / target) * 100));
});

const QUICK_PRESETS: QuickFoodPreset[] = [
  {
    id: "1",
    foodName: "2 Telur Rebus",
    calories: 155,
    protein: 13,
    carbs: 1,
    emoji: "🥚",
    fat: 11,
    burnRunKm: 2.2,
  },
  {
    id: "2",
    foodName: "Dada Ayam Kukus 100g",
    calories: 165,
    protein: 31,
    carbs: 0,
    emoji: "🍗",
    fat: 3.6,
    burnRunKm: 2.5,
  },
  {
    id: "3",
    foodName: "Nasi Putih 100g",
    calories: 130,
    protein: 2.7,
    carbs: 28,
    emoji: "🥣",
    fat: 0.3,
    burnRunKm: 1.8,
  },
  {
    id: "4",
    foodName: "Salmon",
    calories: 206,
    protein: 22,
    carbs: 0,
    emoji: "🐟",
    fat: 15,
    burnRunKm: 3.0,
  },
  {
    id: "5",
    foodName: "Kacang Almond",
    calories: 164,
    protein: 6,
    carbs: 6,
    emoji: "🌰",
    fat: 14,
    burnRunKm: 2.0,
  },
];

async function handleAddPushup(amount: number) {
  const current = todayRecord.value;
  await syncDailyLog.mutateAsync({
    ...current,
    pushups: current.pushups + amount,
  });
}

async function handleUndoPushup() {
  const current = todayRecord.value;
  if (current.pushups > 0) {
    await syncDailyLog.mutateAsync({
      ...current,
      pushups: Math.max(0, current.pushups - 1),
    });
  }
}

async function handleToggleWorkout(workoutId: string) {
  const current = todayRecord.value;
  const exists = current.completedWorkouts.includes(workoutId);
  const updatedCompleted = exists
    ? current.completedWorkouts.filter((id) => id !== workoutId)
    : [...current.completedWorkouts, workoutId];

  await syncDailyLog.mutateAsync({
    ...current,
    completedWorkouts: updatedCompleted,
  });
}

async function handleQuickAdd(preset: QuickFoodPreset) {
  await quickAddPreset(preset);
}

// async function handleDeleteMeal(mealId: string) {
//   await deleteMeal.mutateAsync(mealId);
// }

async function handleRetryScanMeal(meal: MealLog) {
  if (!meal.imageBase64) return;
  retryingMealId.value = meal.id;

  try {
    const result = await analyzeFoodImageWithGemini(
      meal.imageBase64,
      appStore.apiKey,
    );
    const burnRunKm = Number((result.calories / 70).toFixed(1));
    await updateMeal.mutateAsync({
      ...meal,
      foodName: result.foodName,
      calories: result.calories,
      protein: result.protein,
      fat: result.fat,
      burnRunKm,
      burnRunMinutes: Math.round(burnRunKm * 10),
      burnPushups: result.calories * 2,
      coachAdvice: result.coachAdvice,
      status: "analyzed",
    });
  } catch (err: any) {
    retryError.value =
      err.message || "API masih sibuk, coba lagi beberapa saat lagi.";
  } finally {
    retryingMealId.value = null;
  }
}
</script>

<template>
  <main class="p-4 space-y-5 flex-1">
    <!-- Loading State Awal -->
    <div
      v-if="isProfileLoading || isWorkoutsLoading || isHistoryLoading"
      class="py-12 text-center text-xs text-slate-400"
    >
      Menyiapkan ringkasan latihan & nutrisi hari ini...
    </div>

    <template v-else-if="profile">
      <!-- Ringkasan Kalori & Protein -->
      <section
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <div class="flex justify-between items-end">
          <div>
            <p class="text-xs text-slate-400">Asupan Kalori Hari Ini</p>
            <p class="text-2xl font-extrabold text-white">
              {{ totalCalories }}
              <span class="text-xs font-normal text-slate-400"
                >/ {{ profile.target_calories }} kkal</span
              >
            </p>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-400">Protein</p>
            <p class="text-sm font-bold text-emerald-400">
              {{ totalProtein }}g / {{ profile.target_protein }}g
            </p>
          </div>
        </div>
        <div
          class="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center"
        >
          <div>
            <p class="text-[10px] text-slate-400">Masuk</p>
            <p class="text-xs font-bold text-white">
              +{{ totalCalories }} kkal
            </p>
          </div>
          <div>
            <p class="text-[10px] text-slate-400">Terbakar</p>
            <p class="text-xs font-bold text-amber-400">
              -{{ burnedCalories }} kkal
            </p>
          </div>
          <div>
            <p class="text-[10px] text-slate-400">Kalori Bersih</p>
            <p class="text-xs font-bold text-emerald-400">
              {{ netCalories }} kkal
            </p>
          </div>
        </div>

        <div class="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            class="h-full bg-emerald-500 transition-all duration-300"
            :style="{ width: `${calorieProgress}%` }"
          />
        </div>
      </section>

      <!-- Counter Push-Up Harian -->
      <section
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between"
      >
        <div>
          <p class="text-xs text-slate-400">Tabungan Push-Up Harian</p>
          <p class="text-2xl font-extrabold text-amber-400">
            {{ todayRecord.pushups }}
            <span class="text-xs font-normal text-slate-400">/ 50 reps</span>
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="handleUndoPushup"
            :disabled="
              todayRecord.pushups === 0 || syncDailyLog.isPending.value
            "
            class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 disabled:opacity-40"
          >
            -5
          </button>
          <button
            @click="handleAddPushup(10)"
            :disabled="syncDailyLog.isPending.value"
            class="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            +10 Reps
          </button>
        </div>
      </section>

      <!-- Jadwal Latihan Hari Ini -->
      <section class="space-y-2.5">
        <div class="flex justify-between items-center">
          <h2 class="text-sm font-bold text-white">Latihan Hari Ini</h2>
          <RouterLink
            to="/schedule"
            class="text-xs text-emerald-400 hover:underline"
          >
            Lihat 1 Minggu
          </RouterLink>
        </div>

        <div
          v-if="todayWorkouts.length === 0"
          class="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 text-xs text-slate-400 text-center"
        >
          Hari ini jadwalnya <strong>Active Recovery / Rest</strong>. Tetap jaga
          asupan protein!
        </div>

        <div
          v-for="item in todayWorkouts"
          :key="item.id"
          class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-start justify-between gap-3"
        >
          <div class="flex items-start gap-3">
            <input
              type="checkbox"
              :checked="todayRecord.completedWorkouts.includes(item.id)"
              @change="handleToggleWorkout(item.id)"
              class="mt-1 h-4 w-4 accent-emerald-500 rounded cursor-pointer"
            />
            <div>
              <p
                class="text-sm font-semibold"
                :class="
                  todayRecord.completedWorkouts.includes(item.id)
                    ? 'line-through text-slate-500'
                    : 'text-white'
                "
              >
                {{ item.title }}
              </p>
              <p class="text-xs text-slate-400 mt-0.5">{{ item.desc }}</p>
            </div>
          </div>

          <button
            @click="selectedWorkoutGuide = item"
            class="text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 text-emerald-400 shrink-0"
          >
            Panduan
          </button>
        </div>
      </section>

      <!-- Quick Add & Catatan Makanan Hari Ini -->
      <section class="space-y-2.5">
        <div class="flex justify-between items-center">
          <h2 class="text-sm font-bold text-white">Catatan Makanan</h2>
          <button
            @click="router.push({ name: 'scan' })"
            class="text-xs px-3 py-1.5 rounded-xl font-bold bg-emerald-500 text-slate-950"
          >
            + Scan AI
          </button>
        </div>

        <!-- Preset Cepat -->
        <div class="flex gap-2 overflow-x-auto pb-1">
          <button
            v-for="preset in QUICK_PRESETS"
            :key="preset.foodName"
            @click="handleQuickAdd(preset)"
            class="text-[11px] px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-200 hover:border-emerald-500/50 whitespace-nowrap shrink-0"
          >
            + {{ preset.foodName }} ({{ preset.calories }} kkal)
          </button>
        </div>

        <!-- List Makanan -->
        <div
          v-if="todayRecord.meals.length === 0"
          class="text-xs text-slate-500 text-center py-4"
        >
          Belum ada makanan tercatat hari ini.
        </div>

        <p v-if="retryError" class="text-[11px] text-rose-400">
          {{ retryError }}
        </p>

        <div
          v-for="meal in todayRecord.meals"
          :key="meal.id"
          class="bg-slate-900 border rounded-xl p-3 flex items-center justify-between gap-3"
          :class="
            meal.status === 'pending'
              ? 'border-amber-500/40 bg-amber-500/5'
              : 'border-slate-800'
          "
        >
          <div class="flex items-center gap-3 min-w-0">
            <!-- Thumbnail foto jika status masih pending -->
            <img
              v-if="meal.status === 'pending' && meal.imageBase64"
              :src="`data:image/jpeg;base64,${meal.imageBase64}`"
              alt="Pending food"
              class="w-11 h-11 rounded-lg object-cover border border-amber-500/30 shrink-0"
            />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="text-xs font-semibold text-white truncate">
                  {{ meal.foodName }}
                </p>
                <span
                  v-if="meal.status === 'pending'"
                  class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold shrink-0"
                >
                  Pending AI
                </span>
              </div>
              <p class="text-[11px] text-slate-400">
                <template v-if="meal.status === 'pending'">
                  Tersimpan pukul {{ meal.time }} • Klik Scan Ulang saat API
                  siap
                </template>
                <template v-else>
                  {{ meal.time }} • {{ meal.calories }} kkal • P:
                  {{ meal.protein }}g
                </template>
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              v-if="meal.status === 'pending'"
              @click="handleRetryScanMeal(meal)"
              :disabled="retryingMealId === meal.id"
              class="text-[11px] font-bold px-2.5 py-1.5 rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:opacity-50"
            >
              {{ retryingMealId === meal.id ? "⏳..." : "🔄 Scan Ulang" }}
            </button>

            <button
              @click="deleteMeal.mutate(meal.id)"
              class="text-xs text-rose-400 hover:text-rose-300 px-1"
            >
              Hapus
            </button>
          </div>
        </div>
      </section>
    </template>

    <!-- Modal Panduan Gerakan -->
    <WorkoutGuideModal
      v-if="selectedWorkoutGuide"
      :workout="selectedWorkoutGuide"
      @close="selectedWorkoutGuide = null"
    />
  </main>
</template>
