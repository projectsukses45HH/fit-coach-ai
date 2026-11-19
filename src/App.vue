<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './lib/supabase'
import {
  type WorkoutItem,
  type DailyRecord,
  type MealLog,
  type QuickFoodPreset,
  type Reminder,
  type TabType,
} from './types/fitness'
import OnboardingWizard from './components/OnboardingWizard.vue'
import DashboardTab from './components/DashboardTab.vue'
import ScanMealTab from './components/ScanMealTab.vue'
import ProgressTab from './components/ProgressTab.vue'
import SettingsTab from './components/SettingsTab.vue'
import type { UserProfile } from './types/auth.ts'
import AuthVIews from './views/AuthVIews.vue'

const session = ref<Session | null>(null)
const profile = ref<UserProfile | null>(null)
const initializing = ref(true)

const apiKey = ref(localStorage.getItem('fc_api_key') || '')
const activeTab = ref<TabType>('dashboard')
const todayKey = new Date().toISOString().slice(0, 10)

const history = ref<Record<string, DailyRecord>>({
  [todayKey]: { date: todayKey, pushups: 0, meals: [], completedWorkouts: [] }
})

const todayRecord = computed(() => {
  if (!history.value[todayKey]) {
    history.value[todayKey] = { date: todayKey, pushups: 0, meals: [], completedWorkouts: [] }
  }
  return history.value[todayKey]
})

const reminders = ref<Reminder[]>(
  JSON.parse(
    localStorage.getItem('fc_reminders') ||
      JSON.stringify([
        { id: 'run', label: 'Olahraga Pagi / Lari Santai + Core', time: '06:00', enabled: true },
        { id: 'breakfast', label: 'Sarapan Sehat Tinggi Protein', time: '07:30', enabled: true },
        { id: 'pu1', label: 'Nyicil Push-up Set Pagi', time: '10:00', enabled: true },
        { id: 'lunch', label: 'Makan Siang Seimbang (Kontrol Porsi Nasi)', time: '12:30', enabled: true },
        { id: 'pu2', label: 'Latihan Sore & Nyicil Push-up', time: '16:30', enabled: true },
        { id: 'dinner', label: 'Makan Malam Ringan & Cek Target Kalori', time: '19:00', enabled: true }
      ])
  )
)

const todayWorkouts = ref<WorkoutItem[]>([])

async function loadTodayWorkouts(prof: UserProfile) {
  const todayDow = new Date().getDay()
  const { data } = await supabase.from('workout_templates').select('*').eq('goal_type', prof.goal_type).in('phase', [0, prof.workout_phase]).contains('day_of_week', [todayDow]).order('sort_order', {ascending: true})
  if(data){
    todayWorkouts.value = data.map((row:any) => ({
      id: row.id,
      title: row.title,
      desc: row.description,
      restTime: row.rest_time,
      category: row.category,
      illustrationKey: row.illustration_key,
      steps: Array.isArray(row.steps) ? row.steps : [],
      safetyTip: row.safety_tip
    }))
  }
}

console.log('today workouts', todayWorkouts.value)

// Load Profile + 90 Hari Terakhir Data User dari Supabase
async function loadUserData(userId: string) {
  const { data: prof } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle()
  if (!prof) {
    profile.value = null
    return
  }
  profile.value = prof as UserProfile

  loadTodayWorkouts(profile.value)

  const { data: dailyRows } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', userId)
    .order('log_date', { ascending: false })
    .limit(90)

  const { data: mealRows } = await supabase
    .from('meal_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(300)

  const merged: Record<string, DailyRecord> = {
    [todayKey]: { date: todayKey, pushups: 0, meals: [], completedWorkouts: [] }
  }

  dailyRows?.forEach((row: any) => {
    merged[row.log_date] = {
      date: row.log_date,
      pushups: row.pushups || 0,
      weight: row.weight_kg ? Number(row.weight_kg) : undefined,
      completedWorkouts: Array.isArray(row.completed_workouts) ? row.completed_workouts : [],
      meals: []
    }
  })

  mealRows?.forEach((m: any) => {
    if (!merged[m.log_date]) {
      merged[m.log_date] = { date: m.log_date, pushups: 0, meals: [], completedWorkouts: [] }
    }
    merged[m.log_date].meals.push({
      id: m.id,
      time: m.logged_time,
      foodName: m.food_name,
      calories: m.calories,
      protein: m.protein,
      carbs: m.carbs,
      fat: m.fat,
      burnRunKm: Number(m.burn_run_km || 0),
      burnRunMinutes: Math.round(Number(m.burn_run_km || 0) * 10),
      burnPushups: m.calories * 2,
      coachAdvice: m.coach_advice || ''
    })
  })

  history.value = merged
}

// Upsert daily_logs ke Supabase
async function syncTodayDailyLog() {
  if (!session.value) return
  const rec = todayRecord.value
  await supabase.from('daily_logs').upsert(
    {
      user_id: session.value.user.id,
      log_date: todayKey,
      pushups: rec.pushups,
      weight_kg: rec.weight ?? null,
      completed_workouts: rec.completedWorkouts,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id,log_date' }
  )
}

async function togglePhase() {
  if (!profile.value || !session.value) return
  const nextPhase = profile.value.workout_phase === 1 ? 2 : 1
  profile.value.workout_phase = nextPhase
  await supabase.from('profiles').update({ workout_phase: nextPhase }).eq('id', session.value.user.id)
}

async function handleSaveMeal(meal: MealLog) {
  if (!session.value) return
  const { data } = await supabase
    .from('meal_logs')
    .insert({
      user_id: session.value.user.id,
      log_date: todayKey,
      logged_time: meal.time,
      food_name: meal.foodName,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      burn_run_km: meal.burnRunKm,
      coach_advice: meal.coachAdvice
    })
    .select()
    .single()

  todayRecord.value.meals.unshift({ ...meal, id: data?.id || meal.id })
  activeTab.value = 'dashboard'
}

async function handleQuickAddPreset(preset: QuickFoodPreset) {
  const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  await handleSaveMeal({
    id: crypto.randomUUID(),
    time: timeStr,
    foodName: preset.foodName,
    calories: preset.calories,
    protein: preset.protein,
    carbs: preset.carbs,
    fat: preset.fat,
    burnRunKm: preset.burnRunKm,
    burnRunMinutes: Math.round(preset.burnRunKm * 10),
    burnPushups: preset.calories * 2,
    coachAdvice: 'Pilihan nutrisi cepat yang terukur!'
  })
}

async function handleDeleteMeal(id: string) {
  todayRecord.value.meals = todayRecord.value.meals.filter((m) => m.id !== id)
  await supabase.from('meal_logs').delete().eq('id', id)
}

async function handleAddPushup(amount: number) {
  todayRecord.value.pushups += amount
  await syncTodayDailyLog()
}

async function handleUndoPushup() {
  todayRecord.value.pushups = Math.max(0, todayRecord.value.pushups - 5)
  await syncTodayDailyLog()
}

async function handleToggleWorkout(id: string) {
  const list = todayRecord.value.completedWorkouts
  const idx = list.indexOf(id)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(id)
  await syncTodayDailyLog()
}

async function handleUpdateWeight(weight: number) {
  todayRecord.value.weight = weight
  await syncTodayDailyLog()
}

async function handleLogout() {
  await supabase.auth.signOut()
  session.value = null
  profile.value = null
}

const notifPermission = ref<NotificationPermission>(
  typeof Notification !== 'undefined' ? Notification.permission : 'default'
)

async function requestNotifPermission() {
  if (typeof Notification === 'undefined') return
  notifPermission.value = await Notification.requestPermission()
}

function handleApiKeyUpdate(value: string) {
  apiKey.value = value
  localStorage.setItem('fc_api_key', value)
}

let timer: number
onMounted(async () => {
  const { data } = await supabase.auth.getSession()
  session.value = data.session
  if (data.session) {
    await loadUserData(data.session.user.id)
  }
  initializing.value = false

  supabase.auth.onAuthStateChange(async (_event, newSession) => {
    session.value = newSession
    if (newSession) {
      await loadUserData(newSession.user.id)
    } else {
      profile.value = null
    }
  })

  timer = window.setInterval(() => {
    const hhmm = new Date().toTimeString().slice(0, 5)
    reminders.value.forEach((r) => {
      if (r.enabled && r.time === hhmm && r.lastTriggeredDate !== todayKey) {
        r.lastTriggeredDate = todayKey
        localStorage.setItem('fc_reminders', JSON.stringify(reminders.value))
        if (notifPermission.value === 'granted') {
          new Notification('Waktunya Eksekusi!', { body: r.label })
        }
      }
    })
  }, 15000)
})

onUnmounted(() => clearInterval(timer))
</script>

<template>
  <!-- Loading Awal -->
  <div v-if="initializing" class="min-h-screen flex items-center justify-center bg-slate-950 text-emerald-400 text-sm font-semibold">
    Memuat FitCoach AI...
  </div>

  <!-- Belum Login -->
  <AuthVIews v-else-if="!session" />

  <!-- Sudah Login tapi Belum Setup Profil -->
  <OnboardingWizard
    v-else-if="!profile"
    :user-id="session.user.id"
    :default-email="session.user.email"
    @completed="profile = $event"
  />

  <!-- Aplikasi Utama -->
  <div v-else class="min-h-screen max-w-md mx-auto flex flex-col pb-20 bg-slate-950 text-slate-100">
    <header class="p-4 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 sticky top-0 z-10 flex justify-between items-center">
      <div>
        <h1 class="font-extrabold text-base text-white">
          Halo, <span class="text-emerald-400">{{ profile.full_name }}</span>
        </h1>
        <p class="text-[11px] text-slate-400">
          {{ profile.height_cm }} cm • Target {{ profile.target_weight_kg }} kg
        </p>
      </div>

      <div class="flex items-center gap-2">
        <button
          v-if="profile.goal_type === 'muscle_sixpack'"
          @click="togglePhase"
          class="text-[11px] px-2.5 py-1.5 rounded-full font-semibold border transition"
          :class="
            profile.workout_phase === 1
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
          "
        >
          {{ profile.workout_phase === 1 ? 'Fase 1 (3kg)' : 'Fase 2 (20kg)' }}
        </button>

        <button
          @click="handleLogout"
          title="Keluar Akun"
          class="text-[11px] px-2.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400"
        >
          Keluar
        </button>
      </div>
    </header>

    <DashboardTab
      v-if="activeTab === 'dashboard'"
      :profile="profile"
      :workouts="todayWorkouts"
      :pushup-count="todayRecord.pushups"
      :meals="todayRecord.meals"
      :completed-workouts="todayRecord.completedWorkouts"
      @add-pushup="handleAddPushup"
      @undo-pushup="handleUndoPushup"
      @toggle-workout="handleToggleWorkout"
      @quick-add-preset="handleQuickAddPreset"
      @delete-meal="handleDeleteMeal"
      @navigate-scan="activeTab = 'scan'"
    />

    <ScanMealTab
      v-else-if="activeTab === 'scan'"
      :api-key="apiKey"
      @save-meal="handleSaveMeal"
    />

    <ProgressTab
      v-else-if="activeTab === 'progress'"
      :history="history"
      :today-key="todayKey"
      :target-calories="profile.target_calories"
      :target-protein="profile.target_protein"
      @update-weight="handleUpdateWeight"
    />

    <SettingsTab
      v-else-if="activeTab === 'settings'"
      :api-key="apiKey"
      @update:api-key="handleApiKeyUpdate"
      :phase="profile.workout_phase"
      :history="history"
      :reminders="reminders"
      :notif-permission="notifPermission"
      @request-permission="requestNotifPermission"
      @import-backup="() => {}"
    />

    <nav class="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-950/95 backdrop-blur border-t border-slate-800/80 grid grid-cols-4 py-2 text-xs">
      <button @click="activeTab = 'dashboard'" :class="activeTab === 'dashboard' ? 'text-emerald-400 font-bold' : 'text-slate-400'" class="py-1">Hari Ini</button>
      <button @click="activeTab = 'scan'" :class="activeTab === 'scan' ? 'text-emerald-400 font-bold' : 'text-slate-400'" class="py-1">Scan Makan</button>
      <button @click="activeTab = 'progress'" :class="activeTab === 'progress' ? 'text-emerald-400 font-bold' : 'text-slate-400'" class="py-1">Progres</button>
      <button @click="activeTab = 'settings'" :class="activeTab === 'settings' ? 'text-emerald-400 font-bold' : 'text-slate-400'" class="py-1">Pengingat</button>
    </nav>
  </div>
</template>