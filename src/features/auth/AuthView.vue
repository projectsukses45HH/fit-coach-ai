<script setup lang="ts">
import { ref } from "vue";
import { supabase } from "@/core/supabase";
import { useRouter } from "vue-router";

const isRegisterMode = ref(false);
const email = ref("");
const password = ref("");
const loading = ref(false);
const feedback = ref<{ type: "error" | "success"; text: string } | null>(null);
const router = useRouter();

async function handleEmailAuth() {
  if (!email.value || !password.value) return;
  loading.value = true;
  feedback.value = null;

  try {
    if (isRegisterMode.value) {
      const { error } = await supabase.auth.signUp({
        email: email.value.trim(),
        password: password.value,
      });
      if (error) throw error;
      feedback.value = {
        type: "success",
        text: "Akun berhasil dibuat! Silakan cek email verifikasi (atau langsung login jika konfirmasi email dimatikan).",
      };
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.value.trim(),
        password: password.value,
      });
      if (error) throw error;
    }

    router.push({ name: "dashboard" });
  } catch (err: any) {
    feedback.value = {
      type: "error",
      text: err.message || "Terjadi kesalahan saat autentikasi.",
    };
  } finally {
    loading.value = false;
  }
}

async function handleGoogleLogin() {
  loading.value = true;
  feedback.value = null;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: window.location.origin,
    },
  });
  if (error) {
    feedback.value = { type: "error", text: error.message };
    loading.value = false;
  }
}
</script>

<template>
  <div
    class="min-h-screen max-w-md mx-auto flex flex-col justify-center p-6 bg-slate-950 text-slate-100"
  >
    <!-- Hero Brand -->
    <div class="text-center space-y-2 mb-8">
      <div
        class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-2xl mb-1"
      >
        ⚡
      </div>
      <h1 class="text-2xl font-extrabold tracking-tight text-white">
        FitCoach <span class="text-emerald-400">AI</span>
      </h1>
      <p class="text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
        Asisten transformasi tubuh personal dengan kalkulasi nutrisi otomatis &
        panduan latihan harian.
      </p>
    </div>

    <!-- Card Form -->
    <div
      class="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl"
    >
      <!-- Toggle Masuk / Daftar -->
      <div
        class="grid grid-cols-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold"
      >
        <button
          type="button"
          @click="
            isRegisterMode = false;
            feedback = null;
          "
          :class="
            !isRegisterMode ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
          "
          class="py-2 rounded-lg transition"
        >
          Masuk
        </button>
        <button
          type="button"
          @click="
            isRegisterMode = true;
            feedback = null;
          "
          :class="
            isRegisterMode ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
          "
          class="py-2 rounded-lg transition"
        >
          Daftar Baru
        </button>
      </div>

      <form @submit.prevent="handleEmailAuth" class="space-y-3">
        <div>
          <label class="text-[11px] font-semibold text-slate-400 block mb-1"
            >Email</label
          >
          <input
            v-model="email"
            type="email"
            required
            placeholder="nama@email.com"
            class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
          />
        </div>

        <div>
          <label class="text-[11px] font-semibold text-slate-400 block mb-1"
            >Password</label
          >
          <input
            v-model="password"
            type="password"
            required
            minlength="6"
            placeholder="Minimal 6 karakter"
            class="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm outline-none transition"
          />
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
        >
          {{
            loading
              ? "Memproses..."
              : isRegisterMode
                ? "Buat Akun Sekarang"
                : "Masuk ke Aplikasi"
          }}
        </button>
      </form>

      <div class="relative flex py-1 items-center">
        <div class="grow border-t border-slate-800"></div>
        <span class="shrink mx-3 text-[11px] text-slate-500"
          >atau cepat dengan</span
        >
        <div class="grow border-t border-slate-800"></div>
      </div>

      <button
        type="button"
        @click="handleGoogleLogin"
        :disabled="loading"
        class="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-xs flex items-center justify-center gap-2 transition"
      >
        <span>G</span> Lanjutkan dengan Google
      </button>

      <p
        v-if="feedback"
        class="text-xs p-3 rounded-xl leading-relaxed"
        :class="
          feedback.type === 'success'
            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
            : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
        "
      >
        {{ feedback.text }}
      </p>
    </div>
  </div>
</template>
