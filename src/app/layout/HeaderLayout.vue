<script setup lang="ts">
import {
  useProfileQuery,
  useUpdateProfileMutation,
} from "@/features/profile/useProfileQuery";
import { computed } from "vue";

const { data: profile } = useProfileQuery();
const updateProfile = useUpdateProfileMutation();

const headerSubtitle = computed(() => {
  if (!profile.value) return "";
  const p = profile.value;
  if (p.goal_type === "muscle_sixpack") {
    return `Otot & Six-Pack • ${p.target_calories} kkal • ${p.target_protein}g Protein`;
  }
  if (p.goal_type === "fat_loss") {
    return `Fat Loss • Target ${p.target_weight_kg} kg • ${p.target_calories} kkal`;
  }
  return `Toning Tubuh • ${p.target_calories} kkal • ${p.target_protein}g Protein`;
});

function togglePhase() {
  if (!profile.value) return;
  updateProfile.mutate({
    workout_phase: profile.value.workout_phase === 1 ? 2 : 1,
  });
}
</script>
<template>
  <header
    v-if="profile"
    class="p-4 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 sticky top-0 z-10 flex justify-between items-center gap-2"
  >
    <div class="min-w-0">
      <div class="flex items-center gap-2">
        <h1 class="font-extrabold text-base text-white truncate">
          Halo, <span class="text-emerald-400">{{ profile.full_name }}</span>
        </h1>
        <RouterLink
          to="/profile"
          title="Ubah target di Profil"
          class="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-800 text-slate-300 hover:text-emerald-400 border border-slate-700 transition shrink-0"
        >
          Ubah Target
        </RouterLink>
      </div>
      <p class="text-[11px] text-emerald-400/90 font-medium mt-0.5 truncate">
        🎯 {{ headerSubtitle }}
      </p>
    </div>

    <button
      v-if="profile.goal_type === 'muscle_sixpack'"
      @click="togglePhase"
      class="text-[11px] px-2.5 py-1.5 rounded-full font-semibold border transition shrink-0"
      :class="
        profile.workout_phase === 1
          ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
      "
    >
      {{ profile.workout_phase === 1 ? "Fase 1 (3kg)" : "Fase 2 (20kg)" }}
    </button>
  </header>
</template>
