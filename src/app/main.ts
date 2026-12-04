import { createApp } from "vue";
import "../style.css";
import App from "./App.vue";
import { router } from "./router/index.ts";
import { VueQueryPlugin } from "@tanstack/vue-query";

const app = createApp(App);

app.use(router);

app.use(VueQueryPlugin, {
  queryClientConfig: {
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        refetchOnWindowFocus: false,
      },
    },
  },
});

app.mount("#app");
