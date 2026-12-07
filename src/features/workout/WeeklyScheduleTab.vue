<script setup lang="ts">
import { ref, computed } from "vue";
import { useProfileQuery } from "@/features/profile/useProfileQuery";
import {
  useFitnessHistoryQuery,
  useFitnessMutations,
  useWeeklyWorkoutsQuery,
} from "@/features/workout/useFitnessQueries";
import type { WorkoutItem } from "@/shared/types/fitness";
import WorkoutGuideModal from "./WorkoutGuideModal.vue";
import { getTodayKey } from "@/services/fitnessQueries.ts";

const { data: profile } = useProfileQuery();
const { data: allWorkouts, isLoading } = useWeeklyWorkoutsQuery();

const selectedDay = ref<number>(new Date().getDay());
const selectedGuide = ref<WorkoutItem | null>(null);

const DAYS = [
  { dow: 1, label: "Sen" },
  { dow: 2, label: "Sel" },
  { dow: 3, label: "Rab" },
  { dow: 4, label: "Kam" },
  { dow: 5, label: "Jum" },
  { dow: 6, label: "Sab" },
  { dow: 0, label: "Min" },
];

const dayWorkouts = computed(() =>
  (allWorkouts.value || []).filter((w) =>
    w.dayOfWeek?.includes(selectedDay.value),
  ),
);

const todayKey = getTodayKey();
const { data: history } = useFitnessHistoryQuery();
const { syncDailyLog } = useFitnessMutations();

async function handleMarkWorkoutDone(workoutId: string) {
  const current = history.value?.[todayKey] || {
    date: todayKey,
    pushups: 0,
    meals: [],
    completedWorkouts: [],
  };
  if (current.completedWorkouts.includes(workoutId)) return;

  await syncDailyLog.mutateAsync({
    ...current,
    completedWorkouts: [...current.completedWorkouts, workoutId],
  });
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <div class="flex justify-between items-center">
      <div>
        <h2 class="text-base font-bold text-white">Jadwal Latihan Mingguan</h2>
        <p class="text-xs text-slate-400">
          Program:
          <span class="text-emerald-400 font-semibold">{{
            profile?.goal_type
          }}</span>
          <span v-if="profile?.goal_type === 'muscle_sixpack'">
            • Fase {{ profile?.workout_phase }}</span
          >
        </p>
      </div>
    </div>

    <!-- Filter Hari -->
    <div class="grid grid-cols-7 gap-1.5">
      <button
        v-for="d in DAYS"
        :key="d.dow"
        @click="selectedDay = d.dow"
        class="py-2 rounded-xl text-xs font-bold border transition"
        :class="
          selectedDay === d.dow
            ? 'bg-emerald-500 text-slate-950 border-emerald-400'
            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
        "
      >
        {{ d.label }}
      </button>
    </div>

    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-400">
      Memuat jadwal latihan...
    </div>

    <div
      v-else-if="dayWorkouts.length === 0"
      class="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-1"
    >
      <p class="text-sm font-bold text-emerald-400">Rest & Active Recovery</p>
      <p class="text-xs text-slate-400">
        Fokus pemulihan otot, peregangan ringan, dan jaga asupan protein harian.
      </p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="item in dayWorkouts"
        :key="item.id"
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-between items-start gap-3"
      >
        <div class="space-y-1">
          <span
            class="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300"
          >
            {{ item.category }}
          </span>
          <h3 class="text-sm font-bold text-white pt-1">{{ item.title }}</h3>
          <p class="text-xs text-slate-400">{{ item.desc }}</p>
          <p v-if="item.restTime" class="text-[11px] text-amber-400">
            ⏱ Istirahat: {{ item.restTime }}
          </p>
        </div>

        <button
          @click="selectedGuide = item"
          class="text-xs px-3 py-1.5 rounded-xl bg-slate-800 text-emerald-400 font-semibold shrink-0"
        >
          Detail
        </button>
      </div>
    </div>

    <WorkoutGuideModal
      v-if="selectedGuide"
      :workout="selectedGuide"
      @mark-done="handleMarkWorkoutDone"
      @close="selectedGuide = null"
    />
  </main>
</template>
