import { createRouter, createWebHistory } from "vue-router";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      name: "dashboard",
      component: () => import("../../features/workout/DashboardTab.vue"),
    },
    {
      path: "/schedule",
      name: "schedule",
      component: () => import("../../features/workout/WeeklyScheduleTab.vue"),
    },
    {
      path: "/scan",
      name: "scan",
      component: () => import("../../features/nutrition/ScanMeal.vue"),
    },
    {
      path: "/progress",
      name: "progress",
      component: () => import("../../features/progress/ProgressTab.vue"),
    },
    {
      path: "/profile",
      name: "profile",
      component: () => import("../../features/profile/ProfileTab.vue"),
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/",
    },
  ],
});
