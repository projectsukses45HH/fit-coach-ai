<script setup lang="ts">
import { ref, computed } from 'vue'
import type { DailyRecord } from '../types/fitness'

const props = defineProps<{
  history: Record<string, DailyRecord>
  todayKey: string
  targetCalories: number
  targetProtein: number
}>()

const emit = defineEmits<{
  (e: 'update-weight', weight: number): void
}>()

const period = ref<'daily' | 'weekly' | 'monthly'>('daily')
const weightInput = ref<string>(
  props.history[props.todayKey]?.weight ? String(props.history[props.todayKey].weight) : ''
)

function saveWeight() {
  const val = parseFloat(weightInput.value)
  if (!isNaN(val) && val >= 40 && val <= 200) {
    emit('update-weight', val)
  }
}

function getDayTotals(rec?: DailyRecord) {
  if (!rec) {
    return {
      calories: 0,
      protein: 0,
      pushups: 0,
      didRun: false,
      didCore: false,
      weightsCount: 0,
      totalWorkouts: 0,
      weight: undefined
    }
  }
  const cw = rec.completedWorkouts || []
  return {
    calories: rec.meals.reduce((s, m) => s + m.calories, 0),
    protein: rec.meals.reduce((s, m) => s + m.protein, 0),
    pushups: rec.pushups,
    didRun: cw.includes('cardio'),
    didCore: cw.includes('plank'),
    weightsCount: cw.filter((id) => id.startsWith('p1_') || id.startsWith('p2_')).length,
    totalWorkouts: cw.length,
    weight: rec.weight
  }
}

// 1. Harian (7 Hari Terakhir)
const dailyStats = computed(() => {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })
    days.push({ key, label, ...getDayTotals(props.history[key]) })
  }
  return days
})

// 2. Mingguan (4 Minggu Terakhir)
const weeklyStats = computed(() => {
  const weeks = []
  for (let w = 3; w >= 0; w--) {
    let totalCal = 0
    let totalProt = 0
    let totalPushup = 0
    let runSessions = 0
    let coreSessions = 0
    let weightExercises = 0
    let activeDays = 0
    let latestWeight: number | undefined

    for (let dOffset = 6; dOffset >= 0; dOffset--) {
      const d = new Date()
      d.setDate(d.getDate() - (w * 7 + dOffset))
      const key = d.toISOString().slice(0, 10)
      const t = getDayTotals(props.history[key])
      if (t.calories > 0 || t.pushups > 0 || t.totalWorkouts > 0) {
        activeDays++
        totalCal += t.calories
        totalProt += t.protein
        totalPushup += t.pushups
        if (t.didRun) runSessions++
        if (t.didCore) coreSessions++
        weightExercises += t.weightsCount
      }
      if (t.weight) latestWeight = t.weight
    }

    weeks.push({
      label: w === 0 ? 'Minggu Ini' : `${w} Mgg Lalu`,
      avgCalories: activeDays ? Math.round(totalCal / activeDays) : 0,
      avgProtein: activeDays ? Math.round(totalProt / activeDays) : 0,
      totalPushups: totalPushup,
      runSessions,
      coreSessions,
      weightExercises,
      activeDays,
      weight: latestWeight
    })
  }
  return weeks
})

// 3. Bulanan (Grouping YYYY-MM)
const monthlyStats = computed(() => {
  const map: Record<
    string,
    { cal: number; prot: number; pushups: number; runs: number; cores: number; weights: number; days: number; lastWeight?: number }
  > = {}

  Object.keys(props.history)
    .sort()
    .forEach((dateKey) => {
      const monthKey = dateKey.slice(0, 7)
      const t = getDayTotals(props.history[dateKey])
      if (!map[monthKey]) {
        map[monthKey] = { cal: 0, prot: 0, pushups: 0, runs: 0, cores: 0, weights: 0, days: 0 }
      }
      if (t.calories > 0 || t.pushups > 0 || t.totalWorkouts > 0) {
        map[monthKey].cal += t.calories
        map[monthKey].prot += t.protein
        map[monthKey].pushups += t.pushups
        if (t.didRun) map[monthKey].runs++
        if (t.didCore) map[monthKey].cores++
        map[monthKey].weights += t.weightsCount
        map[monthKey].days++
      }
      if (t.weight) map[monthKey].lastWeight = t.weight
    })

  return Object.entries(map).map(([month, val]) => ({
    label: new Date(month + '-01').toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }),
    avgCalories: val.days ? Math.round(val.cal / val.days) : 0,
    avgProtein: val.days ? Math.round(val.prot / val.days) : 0,
    totalPushups: val.pushups,
    runSessions: val.runs,
    coreSessions: val.cores,
    weightExercises: val.weights,
    activeDays: val.days,
    weight: val.lastWeight
  }))
})

// Analisis Evaluasi Otomatis Lengkap
const coachSummary = computed(() => {
  const active = dailyStats.value.filter((d) => d.calories > 0 || d.pushups > 0 || d.totalWorkouts > 0)
  if (active.length === 0) {
    return 'Mulai centang latihan & catat makan hari ini untuk melihat analisis progres komprehensifmu.'
  }
  const avgCal = Math.round(active.reduce((s, d) => s + d.calories, 0) / active.length)
  const totalPu = active.reduce((s, d) => s + d.pushups, 0)
  const runs = active.filter((d) => d.didRun).length
  const cores = active.filter((d) => d.didCore).length

  const calNote =
    avgCal <= props.targetCalories
      ? `Defisit kalori aman (rata-rata ${avgCal} kkal/hari).`
      : `Rata-rata ${avgCal} kkal/hari masih di atas target ${props.targetCalories} kkal.`

  return `${calNote} Dalam 7 hari terakhir kamu sudah menyelesaikan ${runs}x Lari Pagi, ${cores}x Plank & Core, dan total ${totalPu}x Push-up.`
})

const latestRecordedWeight = computed(() => {
  const sortedDates = Object.keys(props.history).sort().reverse()
  for (const d of sortedDates) {
    if (props.history[d]?.weight) return props.history[d].weight
  }
  return 82
})

const weightDiff = computed(() => Number((latestRecordedWeight.value - 82).toFixed(1)))
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- Input & Progres Berat Badan -->
    <div class="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/60">
      <div class="flex justify-between items-center">
        <div>
          <p class="text-xs text-slate-400">Berat Badan Terkini (Start: 82 kg)</p>
          <p class="text-2xl font-extrabold text-white">
            {{ latestRecordedWeight }} kg
            <span
              class="text-xs font-bold px-2 py-0.5 rounded-md ml-1"
              :class="weightDiff <= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'"
            >
              {{ weightDiff > 0 ? `+${weightDiff}` : weightDiff }} kg
            </span>
          </p>
        </div>
        <div class="flex gap-1.5">
          <input
            v-model="weightInput"
            type="number"
            step="0.1"
            placeholder="81.5"
            class="w-20 bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-2 text-sm text-center"
          />
          <button @click="saveWeight" class="px-3 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs">
            Catat
          </button>
        </div>
      </div>
    </div>

    <!-- Filter Periode -->
    <div class="grid grid-cols-3 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs font-semibold">
      <button
        @click="period = 'daily'"
        :class="period === 'daily' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'"
        class="py-2 rounded-lg transition"
      >
        Harian (7H)
      </button>
      <button
        @click="period = 'weekly'"
        :class="period === 'weekly' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'"
        class="py-2 rounded-lg transition"
      >
        Mingguan
      </button>
      <button
        @click="period = 'monthly'"
        :class="period === 'monthly' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'"
        class="py-2 rounded-lg transition"
      >
        Bulanan
      </button>
    </div>

    <!-- Evaluasi Coach -->
    <div class="bg-sky-500/10 border border-sky-500/30 rounded-2xl p-3.5 text-xs text-slate-200 leading-relaxed">
      <span class="font-bold text-sky-400 block mb-1">Evaluasi Progres Coach:</span>
      {{ coachSummary }}
    </div>

    <!-- VIEW 1: HARIAN -->
    <div v-if="period === 'daily'" class="space-y-3">
      <div class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60">
        <p class="text-xs font-bold text-slate-300 mb-3">Grafik Kalori Harian (Target: {{ targetCalories }} kkal)</p>
        <svg viewBox="0 0 320 120" class="w-full h-32 overflow-visible">
          <line x1="0" y1="25" x2="320" y2="25" stroke="#10b981" stroke-dasharray="4" stroke-width="1" opacity="0.5" />
          <g v-for="(d, idx) in dailyStats" :key="d.key" :transform="`translate(${idx * 45 + 10}, 0)`">
            <rect
              x="4"
              :y="100 - Math.min(95, (d.calories / 2500) * 95)"
              width="24"
              :height="Math.max(4, Math.min(95, (d.calories / 2500) * 95))"
              rx="4"
              :fill="d.calories === 0 ? '#334155' : d.calories <= targetCalories ? '#10b981' : '#f43f5e'"
            />
            <text x="16" y="115" text-anchor="middle" fill="#94a3b8" font-size="9">{{ d.label.split(',')[0] }}</text>
          </g>
        </svg>
      </div>

      <!-- Rincian Semua Aktivitas per Hari -->
      <div class="space-y-2">
        <div
          v-for="d in [...dailyStats].reverse()"
          :key="d.key"
          class="bg-slate-800/60 p-3.5 rounded-xl border border-slate-700/50 space-y-2 text-xs"
        >
          <div class="flex justify-between items-center">
            <p class="font-bold text-slate-200">{{ d.label }}</p>
            <div class="flex items-center gap-2">
              <span v-if="d.weight" class="text-[11px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-semibold">
                {{ d.weight }} kg
              </span>
              <span class="font-bold" :class="d.calories <= targetCalories && d.calories > 0 ? 'text-emerald-400' : 'text-slate-300'">
                {{ d.calories }} kkal ({{ d.protein }}g P)
              </span>
            </div>
          </div>

          <!-- Badge Status Semua Latihan -->
          <div class="flex flex-wrap gap-1.5 pt-1">
            <span
              class="px-2 py-0.5 rounded text-[11px]"
              :class="d.didRun ? 'bg-emerald-500/20 text-emerald-400 font-medium' : 'bg-slate-900 text-slate-500'"
            >
              {{ d.didRun ? '✓ Lari Pagi' : '• Lari' }}
            </span>
            <span
              class="px-2 py-0.5 rounded text-[11px]"
              :class="d.didCore ? 'bg-emerald-500/20 text-emerald-400 font-medium' : 'bg-slate-900 text-slate-500'"
            >
              {{ d.didCore ? '✓ Plank & Core' : '• Core' }}
            </span>
            <span
              class="px-2 py-0.5 rounded text-[11px]"
              :class="d.weightsCount > 0 ? 'bg-sky-500/20 text-sky-400 font-medium' : 'bg-slate-900 text-slate-500'"
            >
              Barbel: {{ d.weightsCount }}/4
            </span>
            <span
              class="px-2 py-0.5 rounded text-[11px]"
              :class="d.pushups > 0 ? 'bg-amber-500/20 text-amber-400 font-medium' : 'bg-slate-900 text-slate-500'"
            >
              Push-up: {{ d.pushups }}x
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 2: MINGGUAN -->
    <div v-else-if="period === 'weekly'" class="space-y-2.5">
      <div
        v-for="w in [...weeklyStats].reverse()"
        :key="w.label"
        class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3"
      >
        <div class="flex justify-between items-center">
          <h3 class="font-bold text-sm text-white">{{ w.label }}</h3>
          <span class="text-xs px-2 py-0.5 rounded bg-slate-700 text-slate-300">{{ w.activeDays }}/7 Hari Aktif</span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center bg-slate-900/70 p-2.5 rounded-xl text-xs">
          <div>
            <p class="text-slate-400">Rata2 Kalori</p>
            <p class="font-bold text-emerald-400">{{ w.avgCalories }} kkal</p>
          </div>
          <div>
            <p class="text-slate-400">Rata2 Protein</p>
            <p class="font-bold text-sky-400">{{ w.avgProtein }}g</p>
          </div>
          <div>
            <p class="text-slate-400">Total Push-up</p>
            <p class="font-bold text-amber-400">{{ w.totalPushups }}x</p>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center bg-slate-900/40 p-2 rounded-xl text-[11px] text-slate-300">
          <div>Lari: <b class="text-emerald-400">{{ w.runSessions }}x</b></div>
          <div>Core: <b class="text-emerald-400">{{ w.coreSessions }}x</b></div>
          <div>Set Barbel: <b class="text-sky-400">{{ w.weightExercises }}</b></div>
        </div>
      </div>
    </div>

    <!-- VIEW 3: BULANAN -->
    <div v-else class="space-y-2.5">
      <div
        v-for="m in [...monthlyStats].reverse()"
        :key="m.label"
        class="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/60 space-y-3"
      >
        <div class="flex justify-between items-center">
          <h3 class="font-bold text-sm text-white">{{ m.label }}</h3>
          <span class="text-xs text-emerald-400 font-semibold">
            {{ m.weight ? `BB Akhir: ${m.weight} kg` : `${m.activeDays} Hari Tercatat` }}
          </span>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center bg-slate-900/70 p-2.5 rounded-xl text-xs">
          <div>
            <p class="text-slate-400">Rata2 Kalori</p>
            <p class="font-bold text-emerald-400">{{ m.avgCalories }} kkal</p>
          </div>
          <div>
            <p class="text-slate-400">Rata2 Protein</p>
            <p class="font-bold text-sky-400">{{ m.avgProtein }}g</p>
          </div>
          <div>
            <p class="text-slate-400">Total Push-up</p>
            <p class="font-bold text-amber-400">{{ m.totalPushups }}x</p>
          </div>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center bg-slate-900/40 p-2 rounded-xl text-[11px] text-slate-300">
          <div>Total Lari: <b class="text-emerald-400">{{ m.runSessions }}x</b></div>
          <div>Total Core: <b class="text-emerald-400">{{ m.coreSessions }}x</b></div>
          <div>Set Barbel: <b class="text-sky-400">{{ m.weightExercises }}</b></div>
        </div>
      </div>
    </div>
  </main>
</template>