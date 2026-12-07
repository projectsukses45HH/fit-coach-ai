<script setup lang="ts">
import { ref, watchEffect } from "vue";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useAppStore } from "@/app/store/useAppStore";
import {
  useProfileQuery,
  useUpdateProfileMutation,
} from "@/features/profile/useProfileQuery";
import type { GoalType } from "@/features/nutrition/nutritionCalculator";

const authStore = useAuthStore();
const appStore = useAppStore();
const { data: profile, isLoading } = useProfileQuery();
const updateProfile = useUpdateProfileMutation();

const fullName = ref("");
const goalType = ref<GoalType>("muscle_sixpack");
const targetCalories = ref(2000);
const targetProtein = ref(130);
const targetWeight = ref(65);
const saveSuccess = ref(false);

watchEffect(() => {
  if (profile.value) {
    fullName.value = profile.value.full_name;
    goalType.value = profile.value.goal_type;
    targetCalories.value = profile.value.target_calories;
    targetProtein.value = profile.value.target_protein;
    targetWeight.value = profile.value.target_weight_kg;
  }
});

async function handleSaveProfile() {
  saveSuccess.value = false;
  await updateProfile.mutateAsync({
    full_name: fullName.value.trim(),
    goal_type: goalType.value,
    target_calories: targetCalories.value,
    target_protein: targetProtein.value,
    target_weight_kg: targetWeight.value,
  });
  saveSuccess.value = true;
  setTimeout(() => (saveSuccess.value = false), 2500);
}
</script>

<template>
  <main class="p-4 space-y-5 flex-1">
    <div v-if="isLoading" class="py-10 text-center text-xs text-slate-400">
      Memuat profil...
    </div>

    <template v-else-if="profile">
      <!-- Form Target & Profil -->
      <section
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <h2 class="text-sm font-bold text-white">Target & Profil Fitness</h2>

        <div>
          <label class="text-xs text-slate-400 block mb-1"
            >Nama Panggilan</label
          >
          <input
            v-model="fullName"
            type="text"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          />
        </div>

        <div>
          <label class="text-xs text-slate-400 block mb-1">Fokus Program</label>
          <select
            v-model="goalType"
            class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white"
          >
            <option value="muscle_sixpack">Otot & Six-Pack</option>
            <option value="fat_loss">Fat Loss (Turun Lemak)</option>
            <option value="toning">Body Toning & Kebugaran</option>
          </select>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div>
            <label class="text-[11px] text-slate-400 block mb-1"
              >Kalori (kkal)</label
            >
            <input
              v-model.number="targetCalories"
              type="number"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label class="text-[11px] text-slate-400 block mb-1"
              >Protein (g)</label
            >
            <input
              v-model.number="targetProtein"
              type="number"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label class="text-[11px] text-slate-400 block mb-1"
              >Target BB (kg)</label
            >
            <input
              v-model.number="targetWeight"
              type="number"
              step="0.1"
              class="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 text-xs text-white"
            />
          </div>
        </div>

        <button
          @click="handleSaveProfile"
          :disabled="updateProfile.isPending.value"
          class="w-full py-2.5 rounded-xl text-xs font-bold bg-emerald-500 text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
        >
          {{
            updateProfile.isPending.value
              ? "Menyimpan..."
              : "Simpan Perubahan Target"
          }}
        </button>

        <p
          v-if="saveSuccess"
          class="text-xs text-emerald-400 text-center font-medium"
        >
          ✓ Target profil berhasil diperbarui!
        </p>
      </section>

      <!-- Gemini API Key (Disimpan di localStorage via useAppStore) -->
      <section
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5"
      >
        <h2 class="text-sm font-bold text-white">Gemini AI API Key</h2>
        <p class="text-[11px] text-slate-400">
          Disimpan secara lokal di browser untuk fitur analisis foto makanan.
        </p>
        <input
          :value="appStore.apiKey"
          @input="appStore.setApiKey(($event.target as HTMLInputElement).value)"
          type="password"
          placeholder="AIzaSy..."
          class="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white"
        />
      </section>

      <!-- Pengaturan Pengingat Harian -->
      <section
        class="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
      >
        <div class="flex justify-between items-center">
          <h2 class="text-sm font-bold text-white">Pengingat Harian</h2>
          <button
            v-if="appStore.notifPermission !== 'granted'"
            @click="appStore.requestNotifPermission"
            class="text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30"
          >
            Izinkan Notifikasi
          </button>
        </div>

        <div
          v-for="rem in appStore.reminders"
          :key="rem.id"
          class="flex items-center justify-between gap-2 text-xs border-t border-slate-800/80 pt-2.5"
        >
          <label class="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              v-model="rem.enabled"
              @change="appStore.saveReminders"
              class="accent-emerald-500"
            />
            <span class="text-slate-200">{{ rem.label }}</span>
          </label>
          <input
            type="time"
            v-model="rem.time"
            @change="appStore.saveReminders"
            class="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-300"
          />
        </div>
      </section>

      <!-- Logout -->
      <button
        @click="authStore.signOut()"
        class="w-full py-2.5 rounded-xl text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20"
      >
        Keluar dari Akun
      </button>
    </template>
  </main>
</template>
