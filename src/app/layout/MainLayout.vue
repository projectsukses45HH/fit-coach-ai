<script setup lang="ts">
import Footer from "./Footer.vue";
import HeaderLayout from "./HeaderLayout.vue";
</script>
<template>
  <div>
    <HeaderLayout />
    <main class="flex-1 overflow-y-auto">
      <RouterView></RouterView>
    </main>
    <Footer></Footer>
  </div>
</template>
