<script setup lang="ts">
import { ref } from "vue";
import { supabase } from "../lib/supabase";
import {
  calculateNutritionTargets,
  type ActivityLevel,
  type GoalType,
} from "../utils/nutritionCalculator";
import type { Reminder } from "../shared/types/fitness";
import type { UserProfile } from "../shared/types/auth";

const props = defineProps<{
  profile: UserProfile;
  apiKey: string;
  reminders: Reminder[];
  notifPermission: NotificationPermission;
}>();

const emit = defineEmits<{
  (e: "update:apiKey", val: string): void;
  (e: "profile-updated", updated: UserProfile): void;
  (e: "request-permission"): void;
  (e: "logout"): void;
}>();

const fullName = ref(props.profile.full_name);
const age = ref(props.profile.age);
const heightCm = ref(props.profile.height_cm);
const currentWeight = ref(props.profile.start_weight_kg);
const targetWeight = ref(props.profile.target_weight_kg);
const goalType = ref<GoalType>(props.profile.goal_type);
const activityLevel = ref<ActivityLevel>(props.profile.activity_level);

const saving = ref(false);
const saveSuccess = ref(false);
const localApiKey = ref(props.apiKey);

async function saveProfileChanges() {
  saving.value = true;
  saveSuccess.value = false;

  const targets = calculateNutritionTargets({
    gender: props.profile.gender,
    age: age.value,
    heightCm: heightCm.value,
    startWeightKg: currentWeight.value,
    targetWeightKg: targetWeight.value,
    activityLevel: activityLevel.value,
    goalType: goalType.value,
  });

  const payload = {
    full_name: fullName.value.trim() || props.profile.full_name,
    age: age.value,
    height_cm: heightCm.value,
    start_weight_kg: currentWeight.value,
    target_weight_kg: targetWeight.value,
    goal_type: goalType.value,
    activity_level: activityLevel.value,
    target_calories: targets.targetCalories,
    target_protein: targets.targetProtein,
  };

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", props.profile.id)
    .select()
    .single();

  saving.value = false;
  if (!error && data) {
    saveSuccess.value = true;
    emit("profile-updated", data as UserProfile);
    setTimeout(() => (saveSuccess.value = false), 3000);
  }
}

function toggleReminder(r: Reminder) {
  r.enabled = !r.enabled;
  localStorage.setItem("fc_reminders", JSON.stringify(props.reminders));
}

function updateReminderTime(r: Reminder, time: string) {
  r.time = time;
  localStorage.setItem("fc_reminders", JSON.stringify(props.reminders));
}
</script>

<template>
  <main class="p-4 space-y-4 flex-1">
    <!-- 1. Kartu Profil & Edit Target -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3.5"
    >
      <div class="flex justify-between items-center">
        <div>
          <h2 class="font-bold text-sm text-white">Profil & Target Program</h2>
          <p class="text-[11px] text-slate-400">
            Target kalori & jadwal otomatis menyesuaikan
          </p>
        </div>
        <span
          class="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400"
        >
          {{ profile.target_calories }} kkal
        </span>
      </div>

      <div class="space-y-2.5 text-xs">
        <div>
          <label class="text-slate-400 block mb-1">Nama Panggilan</label>
          <input
            v-model="fullName"
            type="text"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
          />
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="text-slate-400 block mb-1">Berat Sekarang (kg)</label>
            <input
              v-model.number="currentWeight"
              type="number"
              step="0.1"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
            />
          </div>
          <div>
            <label class="text-slate-400 block mb-1">Target Berat (kg)</label>
            <input
              v-model.number="targetWeight"
              type="number"
              step="0.1"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div>
            <label class="text-slate-400 block mb-1">Usia (tahun)</label>
            <input
              v-model.number="age"
              type="number"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
            />
          </div>
          <div>
            <label class="text-slate-400 block mb-1">Tinggi (cm)</label>
            <input
              v-model.number="heightCm"
              type="number"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
            />
          </div>
        </div>

        <div>
          <label class="text-slate-400 block mb-1">Fokus Program</label>
          <select
            v-model="goalType"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
          >
            <option value="muscle_sixpack">Bentuk Otot, Dada & Six-Pack</option>
            <option value="fat_loss">Turun Berat Badan (Fat Loss)</option>
            <option value="toning">Toning & Kebugaran Tubuh</option>
          </select>
        </div>

        <div>
          <label class="text-slate-400 block mb-1">Aktivitas Harian</label>
          <select
            v-model="activityLevel"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100"
          >
            <option value="sedentary">Jarang Olahraga (Kerja Duduk)</option>
            <option value="light">Ringan (Olahraga 1-3x / minggu)</option>
            <option value="moderate">Aktif (Olahraga 3-5x / minggu)</option>
          </select>
        </div>
      </div>

      <button
        @click="saveProfileChanges"
        :disabled="saving"
        class="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
      >
        {{
          saving
            ? "Menyimpan..."
            : saveSuccess
              ? "Profil & Target Diperbarui ✓"
              : "Simpan Perubahan Profil"
        }}
      </button>
    </div>

    <!-- 2. Pengaturan Pengingat Harian -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-3"
    >
      <div class="flex justify-between items-center">
        <h2 class="font-bold text-sm text-white">Pengingat Harian</h2>
        <button
          v-if="notifPermission !== 'granted'"
          @click="emit('request-permission')"
          class="text-[11px] px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 font-semibold"
        >
          Aktifkan Notif
        </button>
        <span v-else class="text-[11px] text-emerald-400 font-semibold"
          >Notif Aktif ✓</span
        >
      </div>

      <div class="space-y-2">
        <div
          v-for="r in reminders"
          :key="r.id"
          class="flex items-center justify-between gap-2 bg-slate-950/70 p-2.5 rounded-2xl border border-slate-800"
        >
          <div class="flex items-center gap-2.5 min-w-0 flex-1">
            <input
              type="checkbox"
              :checked="r.enabled"
              @change="toggleReminder(r)"
              class="accent-emerald-500 w-4 h-4 shrink-0"
            />
            <span class="text-xs text-slate-200 truncate">{{ r.label }}</span>
          </div>
          <input
            type="time"
            :value="r.time"
            @change="
              updateReminderTime(r, ($event.target as HTMLInputElement).value)
            "
            class="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-200 shrink-0"
          />
        </div>
      </div>
    </div>

    <!-- 3. Konfigurasi Gemini API Key -->
    <div
      class="bg-slate-900/90 rounded-3xl p-4 border border-slate-800 space-y-2"
    >
      <h2 class="font-bold text-sm text-white">Gemini API Key (Scan Foto)</h2>
      <div class="flex gap-2">
        <input
          v-model="localApiKey"
          type="password"
          placeholder="AIzaSy..."
          class="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100"
        />
        <button
          @click="emit('update:apiKey', localApiKey)"
          class="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-emerald-600 text-xs font-bold text-white transition"
        >
          Simpan
        </button>
      </div>
    </div>

    <!-- 4. Tombol Keluar Akun -->
    <button
      @click="emit('logout')"
      class="w-full py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-xs transition"
    >
      Keluar dari Akun
    </button>
  </main>
</template>
