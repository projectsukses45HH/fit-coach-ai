<script setup lang="ts">
import { ref, computed } from "vue";
import type { WorkoutItem } from "../shared/types/fitness.ts";
import type { UserProfile } from "../shared/types/auth.ts";
import WorkoutGuideModal from "./WorkoutGuideModal.vue";

const props = defineProps<{
  profile: UserProfile;
  allWorkouts: WorkoutItem[];
}>();

const DAYS = [
  { dow: 1, short: "Sen", name: "Senin" },
  { dow: 2, short: "Sel", name: "Selasa" },
  { dow: 3, short: "Rab", name: "Rabu" },
  { dow: 4, short: "Kam", name: "Kamis" },
  { dow: 5, short: "Jum", name: "Jumat" },
  { dow: 6, short: "Sab", name: "Sabtu" },
  { dow: 0, short: "Min", name: "Minggu" },
];

const todayDow = new Date().getDay();
const selectedDow = ref<number>(todayDow);
const selectedGuide = ref<WorkoutItem | null>(null);

const dayWorkouts = computed(() =>
  props.allWorkouts.filter((w) => w.dayOfWeek?.includes(selectedDow.value)),
);

const selectedDayInfo = computed(
  () => DAYS.find((d) => d.dow === selectedDow.value)!,
);

const dayFocusTitle = computed(() => {
  if (selectedDow.value === 0) return "Active Recovery & Pemulihan Otot";
  if (props.profile.goal_type === "muscle_sixpack") {
    return [1, 3, 5].includes(selectedDow.value)
      ? "Upper Body (Bahu, Lengan & Dada)"
      : "Cardio Pembakar Lemak & Core Six-Pack";
  }
  if (props.profile.goal_type === "toning") {
    return [1, 3, 5].includes(selectedDow.value)
      ? "Toning Otot Bawah & Lengan"
      : "Cardio Santai & Pengencangan Perut";
  }
  return [1, 3, 5].includes(selectedDow.value)
    ? "Cardio Pembakar Kalori & Core"
    : "HIIT Ringan & Kekuatan Tubuh";
});
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- Header Info Program -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3"
    >
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-bold text-sm text-white">Jadwal Latihan Mingguan</h2>
          <p class="text-[11px] text-slate-400">
            {{
              profile.goal_type === "toning"
                ? "Program Toning & Kebugaran"
                : profile.goal_type === "fat_loss"
                  ? "Program Fat Loss Aktif"
                  : profile.workout_phase === 1
                    ? "Muscle & Six-Pack • Fase 1 (3 kg)"
                    : "Muscle & Six-Pack • Fase 2 (20 kg)"
            }}
          </p>
        </div>
        <span
          class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-400"
        >
          6 Hari Aktif • 1 Rest
        </span>
      </div>

      <!-- Selector Hari Senin - Minggu -->
      <div class="grid grid-cols-7 gap-1.5 pt-1">
        <button
          v-for="d in DAYS"
          :key="d.dow"
          @click="selectedDow = d.dow"
          class="py-2 rounded-2xl flex flex-col items-center justify-center border transition relative"
          :class="
            selectedDow === d.dow
              ? 'bg-emerald-500 border-emerald-400 text-slate-950 font-extrabold shadow-sm'
              : d.dow === todayDow
                ? 'bg-slate-800 border-emerald-500/50 text-emerald-400 font-bold'
                : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
          "
        >
          <span class="text-[11px]">{{ d.short }}</span>
          <span
            v-if="d.dow === todayDow"
            class="w-1.5 h-1.5 rounded-full mt-1"
            :class="selectedDow === d.dow ? 'bg-slate-950' : 'bg-emerald-400'"
          ></span>
          <span v-else class="w-1.5 h-1.5 mt-1"></span>
        </button>
      </div>
    </div>

    <!-- Detail Latihan Hari Terpilih -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3"
    >
      <div class="flex justify-between items-center">
        <div>
          <div class="flex items-center gap-2">
            <h3 class="font-bold text-sm text-white">
              {{ selectedDayInfo.name }}
            </h3>
            <span
              v-if="selectedDow === todayDow"
              class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold"
            >
              Hari Ini
            </span>
          </div>
          <p class="text-xs text-amber-400 font-medium mt-0.5">
            {{ dayFocusTitle }}
          </p>
        </div>
        <span class="text-xs text-slate-400"
          >{{ dayWorkouts.length }} gerakan</span
        >
      </div>

      <div
        v-if="dayWorkouts.length === 0"
        class="text-center py-6 text-xs text-slate-500"
      >
        Belum ada jadwal latihan di database untuk hari ini.
      </div>

      <div class="space-y-2.5">
        <div
          v-for="(item, idx) in dayWorkouts"
          :key="item.id"
          class="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
        >
          <div class="flex items-start gap-3 flex-1 min-w-0">
            <span
              class="w-6 h-6 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5"
            >
              {{ idx + 1 }}
            </span>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-100 leading-snug">
                {{ item.title }}
              </p>
              <p class="text-[11px] text-slate-400 mt-0.5">{{ item.desc }}</p>
              <span
                class="inline-block text-[10px] text-amber-400 font-medium mt-1"
              >
                ⏱ {{ item.restTime }}
              </span>
            </div>
          </div>

          <button
            type="button"
            @click="selectedGuide = item"
            class="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-sky-500/20 text-sky-400 border border-slate-700 text-[11px] font-semibold transition"
          >
            Panduan
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Panduan Visual -->
    <WorkoutGuideModal
      v-if="selectedGuide"
      :workout="selectedGuide"
      @close="selectedGuide = null"
      @mark-done="selectedGuide = null"
    />
  </main>
</template>
