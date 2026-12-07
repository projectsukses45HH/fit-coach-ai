<script setup lang="ts">
import { computed, ref } from "vue";
import {
  useFitnessHistoryQuery,
  useWeeklyWorkoutsQuery,
  useFitnessMutations,
} from "@/features/workout/useFitnessQueries";
import { calculateDailyBurnedCalories } from "@/features/workout/caloriesBurnCalories";
import { getTodayKey, getCurrentWeekDaysKeys } from "@/shared/utils/dateKey";
import { useProfileQuery } from "../profile/useProfileQuery";

const todayKey = getTodayKey();
const last7Days = getCurrentWeekDaysKeys();

const { data: history, isLoading } = useFitnessHistoryQuery();
const { data: profile } = useProfileQuery();
const { data: weeklyWorkouts } = useWeeklyWorkoutsQuery();
const { syncDailyLog } = useFitnessMutations();

const weightInput = ref<number | null>(null);
const weightSavedMsg = ref("");

// Berat badan aktif terbaru
const activeWeight = computed(() => {
  const todayWeight = history.value?.[todayKey]?.weight;
  if (todayWeight) return todayWeight;
  return profile.value?.weight_kg ?? profile.value?.target_weight_kg ?? 65;
});

// Data 7 hari terakhir lengkap dengan kalori masuk & terbakar
const weeklyStats = computed(() => {
  return last7Days.map(({ key, label }) => {
    const rec = history.value?.[key];
    const pushups = rec?.pushups || 0;
    const completedWorkouts = rec?.completedWorkouts || [];
    const caloriesIn = (rec?.meals || [])
      .filter((m) => m.status !== "pending")
      .reduce((sum, m) => sum + m.calories, 0);

    const caloriesBurned = calculateDailyBurnedCalories(
      completedWorkouts,
      weeklyWorkouts.value || [],
      pushups,
      rec?.weight || activeWeight.value,
    );

    return {
      key,
      label,
      pushups,
      workoutCount: completedWorkouts.length,
      caloriesIn,
      caloriesBurned,
      weight: rec?.weight,
    };
  });
});

// Total akumulasi seluruh riwayat yang tersimpan di Supabase
const allTimeTotals = computed(() => {
  const records = Object.values(history.value || {});
  let totalPushups = 0;
  let totalWorkouts = 0;
  let totalBurned = 0;
  let activeDays = 0;

  records.forEach((rec) => {
    const p = rec.pushups || 0;
    const w = rec.completedWorkouts?.length || 0;
    const m = rec.meals?.length || 0;

    if (p > 0 || w > 0 || m > 0) activeDays++;
    totalPushups += p;
    totalWorkouts += w;
    totalBurned += calculateDailyBurnedCalories(
      rec.completedWorkouts || [],
      weeklyWorkouts.value || [],
      p,
      rec.weight || activeWeight.value,
    );
  });

  return {
    totalPushups,
    totalWorkouts,
    totalBurned,
    activeDays,
  };
});

const maxWeeklyPushups = computed(() =>
  Math.max(50, ...weeklyStats.value.map((d) => d.pushups)),
);

async function handleSaveWeight() {
  if (!weightInput.value || weightInput.value <= 20) return;
  const current = history.value?.[todayKey] || {
    date: todayKey,
    pushups: 0,
    completedWorkouts: [],
    meals: [],
  };

  await syncDailyLog.mutateAsync({
    ...current,
    weight: weightInput.value,
  });

  weightSavedMsg.value = "Berat badan hari ini tersimpan!";
  weightInput.value = null;
  setTimeout(() => (weightSavedMsg.value = ""), 2500);
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <div>
      <h2 class="text-base font-bold text-white">Progres & Statistik</h2>
      <p class="text-xs text-slate-400">
        Akumulasi latihan, push-up, dan kalori terbakar dari catatanmu.
      </p>
    </div>

    <div v-if="isLoading" class="text-xs text-slate-400 py-8 text-center">
      Memuat riwayat progres...
    </div>

    <template v-else>
      <!-- Ringkasan Total Akumulasi -->
      <div class="grid grid-cols-2 gap-3">
        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
          <p class="text-[11px] text-slate-400">Total Push-up</p>
          <p class="text-2xl font-black text-emerald-400 mt-0.5">
            {{ allTimeTotals.totalPushups }}
            <span class="text-xs font-normal text-slate-400">reps</span>
          </p>
        </div>

        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
          <p class="text-[11px] text-slate-400">Kalori Terbakar</p>
          <p class="text-2xl font-black text-amber-400 mt-0.5">
            {{ allTimeTotals.totalBurned }}
            <span class="text-xs font-normal text-slate-400">kkal</span>
          </p>
        </div>

        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
          <p class="text-[11px] text-slate-400">Latihan Selesai</p>
          <p class="text-xl font-extrabold text-sky-400 mt-0.5">
            {{ allTimeTotals.totalWorkouts }}
            <span class="text-xs font-normal text-slate-400">sesi</span>
          </p>
        </div>

        <div class="bg-slate-900 border border-slate-800 rounded-2xl p-3.5">
          <p class="text-[11px] text-slate-400">Hari Aktif</p>
          <p class="text-xl font-extrabold text-white mt-0.5">
            {{ allTimeTotals.activeDays }}
            <span class="text-xs font-normal text-slate-400">hari</span>
          </p>
        </div>
      </div>

      <!-- Grafik Push-up 7 Hari Terakhir -->
      <div
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <div class="flex justify-between items-center">
          <h3 class="text-xs font-bold text-white">
            Konsistensi Push-up (7 Hari Terakhir)
          </h3>
          <span class="text-[11px] text-slate-400">Target: 50/hari</span>
        </div>

        <div class="grid grid-cols-7 gap-2 items-end h-28 pt-4">
          <div
            v-for="day in weeklyStats"
            :key="day.key"
            class="flex flex-col items-center gap-1.5 h-full justify-end"
          >
            <span class="text-[10px] font-bold text-slate-300">{{
              day.pushups
            }}</span>
            <div
              class="w-full bg-slate-950 rounded-lg h-16 flex items-end overflow-hidden p-0.5 border border-slate-800"
            >
              <div
                class="w-full rounded-md transition-all duration-300"
                :class="
                  day.pushups >= 50
                    ? 'bg-emerald-400'
                    : day.pushups > 0
                      ? 'bg-emerald-600'
                      : 'bg-slate-800'
                "
                :style="{
                  height: `${Math.max(8, Math.round((day.pushups / maxWeeklyPushups) * 100))}%`,
                }"
              />
            </div>
            <span
              class="text-[10px]"
              :class="
                day.key === todayKey
                  ? 'text-emerald-400 font-bold'
                  : 'text-slate-400'
              "
            >
              {{ day.label }}
            </span>
          </div>
        </div>
      </div>

      <!-- Rincian Harian 7 Hari Terakhir -->
      <div
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5"
      >
        <h3 class="text-xs font-bold text-white">
          Log Aktivitas & Neraca Kalori Mingguan
        </h3>

        <div
          v-for="day in [...weeklyStats]"
          :key="day.key"
          class="flex items-center justify-between py-2 border-b border-slate-800/70 last:border-0 text-xs"
        >
          <div>
            <p class="font-semibold text-white">
              {{ day.label }}
              <span class="text-[10px] text-slate-500">({{ day.key }})</span>
            </p>
            <p class="text-[11px] text-slate-400">
              {{ day.pushups }} push-up • {{ day.workoutCount }} workout
            </p>
          </div>

          <div class="text-right">
            <p class="text-[11px] text-emerald-400 font-semibold">
              +{{ day.caloriesIn }} kkal
            </p>
            <p class="text-[11px] text-amber-400">
              -{{ day.caloriesBurned }} kkal
            </p>
          </div>
        </div>
      </div>

      <!-- Catat Berat Badan Hari Ini -->
      <form
        @submit.prevent="handleSaveWeight"
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5"
      >
        <div class="flex justify-between items-center">
          <label class="text-xs font-bold text-white"
            >Update Berat Badan Hari Ini</label
          >
          <span class="text-[11px] text-slate-400"
            >Saat ini: {{ activeWeight }} kg</span
          >
        </div>

        <div class="flex gap-2">
          <input
            v-model.number="weightInput"
            type="number"
            step="0.1"
            placeholder="Misal: 64.5"
            class="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            :disabled="syncDailyLog.isPending.value"
            class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
          >
            Simpan
          </button>
        </div>

        <p v-if="weightSavedMsg" class="text-[11px] text-emerald-400">
          {{ weightSavedMsg }}
        </p>
      </form>
    </template>
  </main>
</template>
