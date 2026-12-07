<script setup lang="ts">
import { useRoute } from "vue-router";

const route = useRoute();

const NAV_ITEMS = [
  { to: "/", name: "dashboard", label: "Hari Ini" },
  { to: "/schedule", name: "schedule", label: "Jadwal" },
  { to: "/scan", name: "scan", label: "Scan" },
  { to: "/progress", name: "progress", label: "Progres" },
  { to: "/profile", name: "profile", label: "Profil" },
];
</script>

<template>
  <nav
    class="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-slate-950/95 backdrop-blur border-t border-slate-800/80 grid grid-cols-5 py-2 text-[11px] text-center"
  >
    <RouterLink
      v-for="item in NAV_ITEMS"
      :key="item.name"
      :to="item.to"
      :class="
        route.name === item.name
          ? 'text-emerald-400 font-bold'
          : 'text-slate-400'
      "
      class="py-1"
    >
      {{ item.label }}
    </RouterLink>
  </nav>
</template>
