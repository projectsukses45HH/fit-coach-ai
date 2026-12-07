import { defineStore } from "pinia";
import { ref, computed } from "vue";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/core/supabase";

export const useAuthStore = defineStore("auth", () => {
  const session = ref<Session | null>(null);
  const initialized = ref(false);
  let initPromise: Promise<void> | null = null;

  const user = computed<User | null>(() => session.value?.user ?? null);
  const userId = computed<string | undefined>(() => session.value?.user.id);
  const accessToken = computed<string | undefined>(
    () => session.value?.access_token,
  );
  const isAuthenticated = computed<boolean>(() => !!session.value);

  async function initAuth() {
    if (initialized.value) return;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const { data } = await supabase.auth.getSession();
      session.value = data.session;
      initialized.value = true;

      supabase.auth.onAuthStateChange((_event, newSession) => {
        session.value = newSession;
      });
    })();

    return initPromise;
  }

  async function signOut() {
    await supabase.auth.signOut();
    session.value = null;
  }

  return {
    session,
    user,
    userId,
    accessToken,
    isAuthenticated,
    initialized,
    initAuth,
    signOut,
  };
});
