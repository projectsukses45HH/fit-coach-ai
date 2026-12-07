<script setup lang="ts">
import { computed, watch, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useQueryClient } from "@tanstack/vue-query";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useAppStore } from "@/app/store/useAppStore";
import {
  getTodayKey,
  useWeeklyWorkoutsQuery,
} from "@/features/workout/useFitnessQueries";
const route = useRoute();
const router = useRouter();
const qc = useQueryClient();
const authStore = useAuthStore();
const appStore = useAppStore();

const showAppShell = computed(
  () => authStore.isAuthenticated && Boolean(route.meta.requiresProfile),
);

watch(
  () => authStore.isAuthenticated,
  (loggedIn) => {
    if (!loggedIn) {
      qc.clear();
      if (route.meta.requiresAuth) router.push({ name: "login" });
    }
  },
);

let reminderTimer: number;
const { data: weeklyWorkouts } = useWeeklyWorkoutsQuery();

const getTodayWorkouts = () => {
  const dow = new Date().getDay();
  return (weeklyWorkouts.value || []).filter((w) => w.dayOfWeek?.includes(dow));
};

onMounted(() => {
  reminderTimer = appStore.startReminderWatcher(getTodayKey, getTodayWorkouts);
});

onUnmounted(() => clearInterval(reminderTimer));
</script>

<template>
  <div
    v-if="!authStore.initialized"
    class="min-h-screen flex items-center justify-center bg-slate-950 text-emerald-400 text-sm font-semibold"
  >
    Memuat FitCoach AI...
  </div>

  <RouterView v-else-if="!showAppShell" />

  <div
    v-else
    class="min-h-screen max-w-md mx-auto flex flex-col pb-20 bg-slate-950 text-slate-100"
  >
    <RouterView />
  </div>
</template>
