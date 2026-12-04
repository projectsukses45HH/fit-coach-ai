<script setup lang="ts">
import { ref, computed } from "vue";
import type { DailyRecord } from "../shared/types/fitness";

const props = defineProps<{
  history: Record<string, DailyRecord>;
  todayKey: string;
  targetCalories: number;
  targetProtein: number;
}>();

const emit = defineEmits<{
  (e: "update-weight", weight: number): void;
}>();

const weightInput = ref<number | undefined>(
  props.history[props.todayKey]?.weight,
);

// Hitung gerakan latihan yang dicentang hari ini
const todayWorkoutCount = computed(() => {
  return props.history[props.todayKey]?.completedWorkouts?.length || 0;
});

// Hitung total hari aktif & total gerakan dalam 7 hari terakhir
const weeklyStats = computed(() => {
  const recentDates = Object.keys(props.history).sort().slice(-7);
  let activeDays = 0;
  let totalWorkouts = 0;
  let totalPushups = 0;

  recentDates.forEach((date) => {
    const rec = props.history[date];
    const wCount = rec?.completedWorkouts?.length || 0;
    totalWorkouts += wCount;
    totalPushups += rec?.pushups || 0;
    if (wCount > 0 || (rec?.pushups || 0) > 0) {
      activeDays++;
    }
  });

  return { activeDays, totalWorkouts, totalPushups };
});

// Daftar 7 hari terakhir untuk log riwayat
const recentLogs = computed(() => {
  return Object.values(props.history)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 7);
});

function saveWeight() {
  if (!weightInput.value || weightInput.value <= 0) return;
  emit("update-weight", Number(weightInput.value));
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- Kartu Statistik Latihan & Konsistensi -->
    <div class="grid grid-cols-2 gap-3">
      <div class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800">
        <p class="text-[11px] text-slate-400">Latihan Hari Ini</p>
        <p class="text-2xl font-extrabold text-emerald-400 mt-1">
          {{ todayWorkoutCount }}
          <span class="text-xs font-normal text-slate-400">gerakan</span>
        </p>
        <p class="text-[10px] text-slate-500 mt-1">
          {{
            todayWorkoutCount > 0
              ? "Tersimpan di cloud ✓"
              : "Belum ada yang dicentang"
          }}
        </p>
      </div>

      <div class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800">
        <p class="text-[11px] text-slate-400">Konsistensi 7 Hari</p>
        <p class="text-2xl font-extrabold text-sky-400 mt-1">
          {{ weeklyStats.activeDays }}
          <span class="text-xs font-normal text-slate-400">/ 6 hari</span>
        </p>
        <p class="text-[10px] text-slate-500 mt-1">
          {{ weeklyStats.totalWorkouts }} gerakan •
          {{ weeklyStats.totalPushups }} push-up
        </p>
      </div>
    </div>

    <!-- Input Update Berat Badan Hari Ini -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-2.5"
    >
      <h2 class="font-bold text-sm text-white">Catat Berat Badan Hari Ini</h2>
      <div class="flex gap-2">
        <input
          v-model.number="weightInput"
          type="number"
          step="0.1"
          placeholder="Contoh: 68.5"
          class="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100"
        />
        <button
          @click="saveWeight"
          class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
        >
          Simpan
        </button>
      </div>
    </div>

    <!-- Riwayat 7 Hari Terakhir -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3"
    >
      <h2 class="font-bold text-sm text-white">
        Riwayat Aktivitas & Kalori (7 Hari)
      </h2>

      <div class="space-y-2">
        <div
          v-for="day in recentLogs"
          :key="day.date"
          class="p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex justify-between items-center text-xs"
        >
          <div>
            <p class="font-bold text-slate-200">
              {{ day.date === todayKey ? "Hari Ini" : day.date }}
            </p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              🏋️ {{ day.completedWorkouts.length }} gerakan • 💪
              {{ day.pushups }} push-up
              <span v-if="day.weight"> • ⚖️ {{ day.weight }} kg</span>
            </p>
          </div>

          <div class="text-right">
            <p class="font-bold text-emerald-400">
              {{ day.meals.reduce((sum, m) => sum + m.calories, 0) }} kkal
            </p>
            <p class="text-[10px] text-sky-400">
              {{ day.meals.reduce((sum, m) => sum + m.protein, 0) }}g protein
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
