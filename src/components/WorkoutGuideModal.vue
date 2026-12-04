<script setup lang="ts">
import { ref, onUnmounted } from "vue";
import type { WorkoutItem } from "../shared/types/fitness";

const props = defineProps<{
  workout: WorkoutItem;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "mark-done", id: string): void;
}>();

// Rest Timer Interaktif
const secondsLeft = ref(0);
const isRunning = ref(false);
let intervalId: number | null = null;

function startRestTimer(sec: number) {
  stopTimer();
  secondsLeft.value = sec;
  isRunning.value = true;
  intervalId = window.setInterval(() => {
    if (secondsLeft.value > 1) {
      secondsLeft.value--;
    } else {
      secondsLeft.value = 0;
      stopTimer();
    }
  }, 1000);
}

function stopTimer() {
  isRunning.value = false;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

onUnmounted(stopTimer);
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div
      class="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
    >
      <!-- Header Modal -->
      <div class="flex justify-between items-start gap-3">
        <div>
          <span
            class="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30 mb-1.5"
          >
            ⏱ {{ workout.restTime }}
          </span>
          <h3 class="text-base font-extrabold text-white leading-snug">
            {{ workout.title }}
          </h3>
        </div>
        <button
          @click="emit('close')"
          class="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-sm shrink-0"
        >
          ✕
        </button>
      </div>

      <!-- Ilustrasi Referensi Gerakan (SVG Vektor Jelas & Offline-Ready) -->
      <div
        class="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center"
      >
        <!-- 1. Lateral Raise -->
        <svg
          v-if="workout.illustrationKey === 'lateral_raise'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <circle cx="110" cy="24" r="10" fill="#10b981" />
          <line
            x1="110"
            y1="34"
            x2="110"
            y2="75"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <!-- Lengan terbuka huruf T -->
          <line
            x1="110"
            y1="42"
            x2="55"
            y2="42"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="110"
            y1="42"
            x2="165"
            y2="42"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <!-- Barbel 3kg -->
          <rect x="46" y="37" width="12" height="10" rx="2" fill="#f59e0b" />
          <rect x="162" y="37" width="12" height="10" rx="2" fill="#f59e0b" />
          <!-- Panah arah angkat -->
          <path
            d="M52 65 Q48 52 52 48"
            fill="none"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="3"
          />
          <path
            d="M168 65 Q172 52 168 48"
            fill="none"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="3"
          />
          <!-- Kaki -->
          <line
            x1="110"
            y1="75"
            x2="96"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="110"
            y1="75"
            x2="124"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 2. Bicep Curl -->
        <svg
          v-else-if="workout.illustrationKey === 'bicep_curl'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <circle cx="105" cy="24" r="10" fill="#10b981" />
          <line
            x1="105"
            y1="34"
            x2="105"
            y2="75"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <!-- Lengan atas rapat ke badan, lengan bawah menekuk ke atas -->
          <polyline
            points="105,42 105,65 130,45"
            fill="none"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <rect x="125" y="38" width="12" height="10" rx="2" fill="#f59e0b" />
          <path
            d="M135 66 A 20 20 0 0 0 136 50"
            fill="none"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="3"
          />
          <line
            x1="105"
            y1="75"
            x2="98"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="105"
            y1="75"
            x2="114"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 3. Overhead Tricep Extension -->
        <svg
          v-else-if="workout.illustrationKey === 'tricep_ext'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <circle cx="110" cy="36" r="9" fill="#10b981" />
          <line
            x1="110"
            y1="45"
            x2="110"
            y2="82"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <!-- Lengan lurus ke atas kepala -->
          <polyline
            points="110,50 102,16 116,24"
            fill="none"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <rect x="112" y="18" width="12" height="9" rx="2" fill="#f59e0b" />
          <line
            x1="110"
            y1="82"
            x2="98"
            y2="112"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="110"
            y1="82"
            x2="122"
            y2="112"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 4. Shadow Boxing -->
        <svg
          v-else-if="workout.illustrationKey === 'shadow_boxing'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <circle cx="95" cy="24" r="10" fill="#10b981" />
          <line
            x1="95"
            y1="34"
            x2="95"
            y2="74"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <!-- Pukulan lurus ke depan + guard -->
          <line
            x1="95"
            y1="42"
            x2="152"
            y2="38"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <polyline
            points="95,45 112,48 110,34"
            fill="none"
            stroke="#38bdf8"
            stroke-width="3.5"
            stroke-linecap="round"
          />
          <rect x="148" y="33" width="12" height="9" rx="2" fill="#f59e0b" />
          <line
            x1="165"
            y1="38"
            x2="182"
            y2="38"
            stroke="#10b981"
            stroke-width="2"
            stroke-dasharray="3"
          />
          <!-- Kuda-kuda -->
          <line
            x1="95"
            y1="74"
            x2="78"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <line
            x1="95"
            y1="74"
            x2="116"
            y2="110"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 5. Plank -->
        <svg
          v-else-if="workout.illustrationKey === 'plank'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <line
            x1="25"
            y1="95"
            x2="195"
            y2="95"
            stroke="#334155"
            stroke-width="2"
          />
          <circle cx="55" cy="64" r="8" fill="#10b981" />
          <!-- Tubuh lurus miring -->
          <line
            x1="65"
            y1="68"
            x2="175"
            y2="92"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <!-- Tumpuan siku -->
          <polyline
            points="72,69 72,93 54,93"
            fill="none"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <!-- 6. Push-up -->
        <svg
          v-else-if="workout.illustrationKey === 'pushup'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <line
            x1="25"
            y1="95"
            x2="195"
            y2="95"
            stroke="#334155"
            stroke-width="2"
          />
          <circle cx="58" cy="54" r="8" fill="#10b981" />
          <line
            x1="68"
            y1="58"
            x2="165"
            y2="92"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <line
            x1="74"
            y1="60"
            x2="74"
            y2="93"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 7. Squat -->
        <svg
          v-else-if="workout.illustrationKey === 'squat'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <line
            x1="40"
            y1="110"
            x2="180"
            y2="110"
            stroke="#334155"
            stroke-width="2"
          />
          <circle cx="105" cy="34" r="9" fill="#10b981" />
          <!-- Punggung & paha posisi jongkok 90 derajat -->
          <polyline
            points="103,43 92,74 125,74 118,108"
            fill="none"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <line
            x1="101"
            y1="48"
            x2="136"
            y2="48"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <!-- 8. Floor Press -->
        <svg
          v-else-if="workout.illustrationKey === 'floor_press'"
          viewBox="0 0 220 120"
          class="w-48 h-28"
        >
          <line
            x1="25"
            y1="96"
            x2="195"
            y2="96"
            stroke="#334155"
            stroke-width="2"
          />
          <circle cx="52" cy="86" r="8" fill="#10b981" />
          <polyline
            points="62,92 128,92 148,70 165,94"
            fill="none"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <line
            x1="82"
            y1="90"
            x2="82"
            y2="52"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <rect x="74" y="45" width="16" height="8" rx="2" fill="#f59e0b" />
        </svg>

        <!-- 9. Running -->
        <svg v-else viewBox="0 0 220 120" class="w-48 h-28">
          <circle cx="118" cy="24" r="9" fill="#10b981" />
          <line
            x1="115"
            y1="33"
            x2="104"
            y2="68"
            stroke="#e2e8f0"
            stroke-width="5"
            stroke-linecap="round"
          />
          <polyline
            points="113,42 130,48 136,36"
            fill="none"
            stroke="#38bdf8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <polyline
            points="104,68 124,84 116,108"
            fill="none"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
          <polyline
            points="104,68 84,82 70,74"
            fill="none"
            stroke="#94a3b8"
            stroke-width="4"
            stroke-linecap="round"
          />
        </svg>

        <span class="text-[10px] text-slate-500 mt-1"
          >Ilustrasi Posisi & Sudut Gerakan</span
        >
      </div>

      <!-- Langkah Eksekusi -->
      <div class="space-y-2">
        <p class="text-xs font-bold text-slate-200">Cara Melakukan:</p>
        <ol
          class="space-y-1.5 text-xs text-slate-300 list-decimal list-inside leading-relaxed"
        >
          <li v-for="(step, i) in workout.steps" :key="i">{{ step }}</li>
        </ol>
      </div>

      <!-- Tips Keamanan -->
      <div
        class="bg-sky-500/10 border border-sky-500/25 rounded-xl p-3 text-[11px] text-sky-200"
      >
        <b>Tips Form:</b> {{ workout.safetyTip }}
      </div>

      <!-- Mini Rest Timer -->
      <div
        class="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between gap-2"
      >
        <div>
          <p class="text-[11px] text-slate-400">Timer Jeda Antar Set</p>
          <p class="text-lg font-black text-emerald-400">
            {{ isRunning ? `${secondsLeft} detik` : "Siap" }}
          </p>
        </div>
        <div class="flex gap-1.5">
          <button
            @click="startRestTimer(45)"
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 text-xs font-bold text-white transition"
          >
            45 dtk
          </button>
          <button
            @click="startRestTimer(60)"
            class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 text-xs font-bold text-white transition"
          >
            60 dtk
          </button>
          <button
            v-if="isRunning"
            @click="stopTimer"
            class="px-2.5 py-2 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-bold"
          >
            Stop
          </button>
        </div>
      </div>

      <!-- Tombol Selesai -->
      <button
        @click="
          emit('mark-done', workout.id);
          emit('close');
        "
        class="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
      >
        Tandai Latihan Selesai ✓
      </button>
    </div>
  </div>
</template>
