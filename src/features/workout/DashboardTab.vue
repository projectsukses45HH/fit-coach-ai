<script setup lang="ts">
import { ref, computed } from "vue";
import {
  getWorkoutsByGoal,
  QUICK_FOOD_PRESETS,
  type MealLog,
  type QuickFoodPreset,
  type WorkoutItem,
} from "../../shared/types/fitness.ts";
import type { UserProfile } from "../../shared/types/auth.ts";
import WorkoutGuideModal from "../../components/WorkoutGuideModal.vue";

const props = defineProps<{
  profile: UserProfile;
  pushupCount: number;
  meals: MealLog[];
  completedWorkouts: string[];
  workouts: WorkoutItem[];
}>();

const emit = defineEmits<{
  (e: "add-pushup", amount: number): void;
  (e: "undo-pushup"): void;
  (e: "toggle-workout", id: string): void;
  (e: "quick-add-preset", preset: QuickFoodPreset): void;
  (e: "delete-meal", id: string): void;
  (e: "navigate-scan"): void;
}>();

const selectedGuide = ref<WorkoutItem | null>(null);

const totalCalories = computed(() =>
  props.meals.reduce((s, m) => s + m.calories, 0),
);
const totalProtein = computed(() =>
  props.meals.reduce((s, m) => s + m.protein, 0),
);
const totalCarbs = computed(() => props.meals.reduce((s, m) => s + m.carbs, 0));
const totalFat = computed(() => props.meals.reduce((s, m) => s + m.fat, 0));

const remainingCalories = computed(() =>
  Math.max(0, props.profile.target_calories - totalCalories.value),
);
const caloriePercent = computed(() =>
  Math.min(
    100,
    Math.round((totalCalories.value / props.profile.target_calories) * 100),
  ),
);

// SVG Circle Ring Math (r = 46 -> circumference ≈ 289)
const CIRCUMFERENCE = 2 * Math.PI * 46;
const strokeDashoffset = computed(
  () => CIRCUMFERENCE - (caloriePercent.value / 100) * CIRCUMFERENCE,
);

console.log(props.workouts);

const workoutList = computed(() =>
  props.workouts.length > 0
    ? props.workouts
    : getWorkoutsByGoal(props.profile.goal_type, props.profile.workout_phase),
);
const workoutProgress = computed(() => {
  if (workoutList.value.length === 0) return 0;
  const done = workoutList.value.filter((w) =>
    props.completedWorkouts.includes(w.id),
  ).length;
  return Math.round((done / workoutList.value.length) * 100);
});
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- 1. Hero Nutrition Card dengan Circular Ring -->
    <div
      class="bg-linear-to-br from-slate-900 to-slate-800/90 rounded-3xl p-5 border border-slate-700/60 shadow-lg space-y-4"
    >
      <div class="flex items-center justify-between gap-4">
        <!-- SVG Circular Progress -->
        <div
          class="relative w-28 h-28 shrink-0 flex items-center justify-center"
        >
          <svg class="w-28 h-28 -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              r="46"
              stroke="#1e293b"
              stroke-width="9"
              fill="transparent"
            />
            <circle
              cx="52"
              cy="52"
              r="46"
              :stroke="
                totalCalories > profile.target_calories ? '#f43f5e' : '#10b981'
              "
              stroke-width="9"
              stroke-linecap="round"
              fill="transparent"
              :stroke-dasharray="CIRCUMFERENCE"
              :stroke-dashoffset="strokeDashoffset"
              class="transition-all duration-500"
            />
          </svg>
          <div
            class="absolute inset-0 flex flex-col items-center justify-center text-center"
          >
            <span class="text-xl font-black text-white leading-none">{{
              remainingCalories
            }}</span>
            <span class="text-[10px] text-slate-400 mt-1">sisa kkal</span>
          </div>
        </div>

        <!-- Ringkasan Target & Makro -->
        <div class="flex-1 space-y-2.5">
          <div class="flex justify-between items-baseline">
            <span class="text-xs text-slate-400">Masuk / Target</span>
            <span class="text-xs font-bold text-slate-200"
              >{{ totalCalories }} / {{ profile.target_calories }} kkal</span
            >
          </div>

          <!-- Protein Bar -->
          <div>
            <div class="flex justify-between text-[11px] mb-1">
              <span class="text-sky-400 font-semibold">Protein</span>
              <span class="text-slate-300 font-bold"
                >{{ totalProtein }}g / {{ profile.target_protein }}g</span
              >
            </div>
            <div class="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
              <div
                class="bg-sky-400 h-2 transition-all duration-300"
                :style="{
                  width:
                    Math.min(
                      100,
                      (totalProtein / profile.target_protein) * 100,
                    ) + '%',
                }"
              ></div>
            </div>
          </div>

          <!-- Karbo & Lemak Mini Badges -->
          <div class="grid grid-cols-2 gap-2 pt-0.5 text-[11px]">
            <div
              class="bg-slate-950/60 px-2.5 py-1.5 rounded-xl flex justify-between"
            >
              <span class="text-slate-400">Karbo</span>
              <span class="font-bold text-amber-300">{{ totalCarbs }}g</span>
            </div>
            <div
              class="bg-slate-950/60 px-2.5 py-1.5 rounded-xl flex justify-between"
            >
              <span class="text-slate-400">Lemak</span>
              <span class="font-bold text-rose-300">{{ totalFat }}g</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. Checklist Latihan Hari Ini (Sesuai Goal User + Panduan Visual) -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3"
    >
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-bold text-sm text-white">
            Checklist Latihan Hari Ini
          </h2>
          <p class="text-[11px] text-slate-400">
            {{
              profile.goal_type === "toning"
                ? "Program Toning & Kebugaran"
                : profile.goal_type === "fat_loss"
                  ? "Program Fat Loss Aktif"
                  : profile.workout_phase === 1
                    ? "Fase 1 • Bodyweight & Barbel 3 kg"
                    : "Fase 2 • Hypertrophy Barbel 20 kg"
            }}
          </p>
        </div>
        <span
          class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400"
        >
          {{ workoutProgress }}%
        </span>
      </div>

      <div class="space-y-2">
        <div
          v-for="item in workoutList"
          :key="item.id"
          class="p-3 rounded-2xl border transition flex items-center gap-3"
          :class="
            completedWorkouts.includes(item.id)
              ? 'bg-emerald-500/10 border-emerald-500/40'
              : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
          "
        >
          <!-- Area Centang -->
          <div
            @click="emit('toggle-workout', item.id)"
            class="flex items-center gap-3 flex-1 min-w-0 cursor-pointer active:scale-[0.99]"
          >
            <div
              class="w-5 h-5 shrink-0 rounded-full flex items-center justify-center border text-xs font-bold transition"
              :class="
                completedWorkouts.includes(item.id)
                  ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                  : 'border-slate-600'
              "
            >
              <span v-if="completedWorkouts.includes(item.id)">✓</span>
            </div>
            <div class="flex-1 min-w-0">
              <p
                class="text-xs font-semibold truncate"
                :class="
                  completedWorkouts.includes(item.id)
                    ? 'line-through text-slate-500'
                    : 'text-slate-100'
                "
              >
                {{ item.title }}
              </p>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="text-[10px] text-amber-400 font-medium shrink-0"
                  >⏱ {{ item.restTime }}</span
                >
                <span class="text-[10px] text-slate-500 truncate"
                  >• {{ item.desc }}</span
                >
              </div>
            </div>
          </div>

          <!-- Tombol Panduan Visual & Rest Timer -->
          <button
            type="button"
            @click.stop="selectedGuide = item"
            class="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-sky-500/20 text-sky-400 border border-slate-700 text-[11px] font-semibold transition"
          >
            Panduan
          </button>
        </div>
      </div>
    </div>

    <!-- 3. Counter Push-up -->
    <div class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800">
      <div class="flex justify-between items-center mb-3">
        <div>
          <h2 class="font-bold text-sm text-white">Nyicil Push-up Harian</h2>
          <p class="text-[11px] text-slate-400">
            {{
              profile.gender === "female"
                ? "Target: 20 - 30 repetisi / hari"
                : "Target: 40 - 50 repetisi / hari"
            }}
          </p>
        </div>
        <div class="text-right">
          <span class="text-2xl font-black text-amber-400">{{
            pushupCount
          }}</span>
          <span class="text-xs text-slate-400"> reps</span>
        </div>
      </div>
      <div class="grid grid-cols-4 gap-2">
        <button
          @click="emit('add-pushup', 5)"
          class="py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 font-bold text-xs transition"
        >
          +5
        </button>
        <button
          @click="emit('add-pushup', 10)"
          class="py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 font-bold text-xs transition"
        >
          +10
        </button>
        <button
          @click="emit('add-pushup', 12)"
          class="py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 font-bold text-xs transition"
        >
          +12
        </button>
        <button
          @click="emit('undo-pushup')"
          class="py-2.5 rounded-xl bg-slate-950 text-slate-400 text-xs"
        >
          Undo
        </button>
      </div>
    </div>

    <!-- 4. Catatan Makan + Quick-Log Horizontal Scroll -->
    <div class="space-y-2.5">
      <div class="flex justify-between items-center">
        <h2 class="font-bold text-sm text-white">Catatan Makan Hari Ini</h2>
        <button
          @click="emit('navigate-scan')"
          class="text-xs px-3 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-bold shadow-sm"
        >
          📷 Scan Foto AI
        </button>
      </div>

      <!-- Quick-Log Menu Harian (Scroll Samping) -->
      <div class="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          v-for="preset in QUICK_FOOD_PRESETS"
          :key="preset.id"
          @click="emit('quick-add-preset', preset)"
          class="shrink-0 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-2xl px-3 py-2 text-left transition active:scale-95"
        >
          <p class="text-xs font-semibold text-slate-200">
            {{ preset.emoji }} {{ preset.foodName }}
          </p>
          <p class="text-[10px] text-emerald-400 font-medium mt-0.5">
            +{{ preset.calories }} kkal • {{ preset.protein }}g P
          </p>
        </button>
      </div>

      <div
        v-if="meals.length === 0"
        class="text-center py-6 bg-slate-900/50 rounded-2xl border border-dashed border-slate-800 text-xs text-slate-400"
      >
        Belum ada catatan makan. Pilih menu cepat di atas atau klik
        <b>Scan Foto AI</b>!
      </div>

      <div
        v-for="meal in meals"
        :key="meal.id"
        class="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800 flex justify-between items-center gap-3"
      >
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-sm text-slate-100 truncate">
            {{ meal.foodName }}
          </p>
          <p class="text-[11px] text-slate-400">
            {{ meal.time }} • Protein {{ meal.protein }}g • Karbo
            {{ meal.carbs }}g
          </p>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <span class="font-bold text-emerald-400 text-sm"
            >{{ meal.calories }} kkal</span
          >
          <button
            @click="emit('delete-meal', meal.id)"
            title="Hapus"
            class="w-7 h-7 rounded-xl bg-rose-500/10 hover:bg-rose-500/25 text-rose-400 flex items-center justify-center text-xs transition"
          >
            ✕
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Panduan Visual & Rest Timer -->
    <WorkoutGuideModal
      v-if="selectedGuide"
      :workout="selectedGuide"
      @close="selectedGuide = null"
      @mark-done="emit('toggle-workout', $event)"
    />
  </main>
</template>
