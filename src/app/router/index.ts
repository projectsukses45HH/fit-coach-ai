import { supabase } from "@/core/supabase.ts";
import { useAuthStore } from "@/features/auth/stores/useAuthStore.ts";
import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/login",
      name: "login",
      component: () => import("../../features/auth/AuthView.vue"),
      meta: { guestOnly: true },
    },
    {
      path: "/onboarding",
      name: "onboarding",
      component: () => import("../../features/auth/OnboardingWizard.vue"),
      meta: { requiresAuth: true },
    },
    {
      path: "/",
      component: () => import("../../app/layout/MainLayout.vue"),
      meta: { requiresAuth: true, requiresProfile: true },
      children: [
        {
          path: "",
          name: "dashboard",
          component: () => import("../../features/workout/DashboardTab.vue"),
        },
        {
          path: "schedule",
          name: "schedule",
          component: () =>
            import("../../features/workout/WeeklyScheduleTab.vue"),
        },
        {
          path: "scan",
          name: "scan",
          component: () => import("../../features/nutrition/ScanMeal.vue"),
        },
        {
          path: "progress",
          name: "progress",
          component: () => import("../../features/progress/ProgressTab.vue"),
        },
        {
          path: "profile",
          name: "profile",
          component: () => import("../../features/profile/ProfileTab.vue"),
        },
      ],
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
});

router.beforeEach(async (to) => {
  const authStore = useAuthStore();
  await authStore.initAuth();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (to.meta.requiresAuth && !session) {
    return { name: "login" };
  }

  if (to.meta.guestOnly && session) {
    return { name: "dashboard" };
  }

  if (to.meta.requiresProfile && authStore.userId) {
    const { data: prof } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", authStore.userId)
      .maybeSingle();

    if (!prof) {
      return { name: "onboarding" };
    }
  }
});
