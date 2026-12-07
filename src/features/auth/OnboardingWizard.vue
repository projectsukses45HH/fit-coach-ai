<script setup lang="ts">
import { ref, computed } from "vue";
import { supabase } from "@/core/supabase";
import {
  calculateNutritionTargets,
  type ActivityLevel,
  type Gender,
  type GoalType,
} from "@/features/nutrition/nutritionCalculator";

const props = defineProps<{
  userId: string;
  defaultEmail?: string;
}>();

const emit = defineEmits<{
  (e: "completed", profile: any): void;
}>();

const step = ref<1 | 2 | 3>(1);
const saving = ref(false);
const errorMsg = ref("");

// Form State
const fullName = ref(
  props.defaultEmail ? props.defaultEmail.split("@")[0] : "",
);
const gender = ref<Gender>("male");
const goalType = ref<GoalType>("muscle_sixpack");
const age = ref(30);
const heightCm = ref(175);
const startWeightKg = ref(82);
const targetWeightKg = ref(72);
const activityLevel = ref<ActivityLevel>("moderate");

const goals: { id: GoalType; title: string; desc: string; badge: string }[] = [
  {
    id: "fat_loss",
    title: "Turun Berat Badan & Kecilkan Perut",
    desc: "Fokus defisit kalori aman & pembakaran lemak menyeluruh.",
    badge: "Fat Loss",
  },
  {
    id: "muscle_sixpack",
    title: "Six-Pack, Dada Bidang & Lengan",
    desc: "Pangkas lemak perut sambil membentuk massa otot tubuh atas.",
    badge: "Body Recomp",
  },
  {
    id: "toning",
    title: "Kencangkan Tubuh & Kebugaran",
    desc: "Latihan ringan bertahap untuk tubuh lebih fit, kencang, dan bugar.",
    badge: "Toning",
  },
];

const calculated = computed(() =>
  calculateNutritionTargets({
    gender: gender.value,
    age: age.value,
    heightCm: heightCm.value,
    startWeightKg: startWeightKg.value,
    targetWeightKg: targetWeightKg.value,
    goalType: goalType.value,
    activityLevel: activityLevel.value,
  }),
);

async function submitProfile() {
  if (!fullName.value.trim()) {
    errorMsg.value = "Nama panggilan wajib diisi.";
    return;
  }

  saving.value = true;
  errorMsg.value = "";

  const payload = {
    id: props.userId,
    full_name: fullName.value.trim(),
    gender: gender.value,
    age: age.value,
    height_cm: heightCm.value,
    start_weight_kg: startWeightKg.value,
    target_weight_kg: targetWeightKg.value,
    goal_type: goalType.value,
    activity_level: activityLevel.value,
    target_calories: calculated.value.targetCalories,
    target_protein: calculated.value.targetProtein,
    workout_phase: 1,
  };

  const { data, error } = await supabase
    .from("profiles")
    .upsert(payload)
    .select()
    .single();

  saving.value = false;

  if (error) {
    errorMsg.value = error.message;
    return;
  }

  emit("completed", data);
}
</script>

<template>
  <div
    class="min-h-screen max-w-md mx-auto flex flex-col justify-between p-5 bg-slate-950 text-slate-100"
  >
    <!-- Progress Step Header -->
    <div class="space-y-3 pt-2">
      <div class="flex justify-between items-center text-xs text-slate-400">
        <span class="font-semibold text-emerald-400"
          >Langkah {{ step }} dari 3</span
        >
        <span>Setup Profil Personal</span>
      </div>
      <div class="grid grid-cols-3 gap-2">
        <div
          class="h-1.5 rounded-full transition-all"
          :class="step >= 1 ? 'bg-emerald-500' : 'bg-slate-800'"
        ></div>
        <div
          class="h-1.5 rounded-full transition-all"
          :class="step >= 2 ? 'bg-emerald-500' : 'bg-slate-800'"
        ></div>
        <div
          class="h-1.5 rounded-full transition-all"
          :class="step >= 3 ? 'bg-emerald-500' : 'bg-slate-800'"
        ></div>
      </div>
    </div>

    <!-- STEP 1: Nama, Gender & Tujuan -->
    <div v-if="step === 1" class="space-y-5 my-auto py-4">
      <div>
        <h2 class="text-xl font-extrabold text-white">Kenalan Dulu Yuk!</h2>
        <p class="text-xs text-slate-400 mt-1">
          Program nutrisi dan jadwal latihan akan disesuaikan khusus untuk
          tubuhmu.
        </p>
      </div>

      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1.5"
          >Nama Panggilan</label
        >
        <input
          v-model="fullName"
          type="text"
          placeholder="Contoh: Afif / Vina"
          class="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm outline-none"
        />
      </div>

      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1.5"
          >Jenis Kelamin</label
        >
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            @click="
              gender = 'male';
              goalType = 'muscle_sixpack';
            "
            class="p-3 rounded-2xl border text-left transition"
            :class="
              gender === 'male'
                ? 'bg-emerald-500/15 border-emerald-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            "
          >
            <p class="font-bold text-sm">Pria</p>
            <p class="text-[11px] opacity-75">Metabolisme & massa otot pria</p>
          </button>
          <button
            type="button"
            @click="
              gender = 'female';
              goalType = 'toning';
            "
            class="p-3 rounded-2xl border text-left transition"
            :class="
              gender === 'female'
                ? 'bg-emerald-500/15 border-emerald-500 text-white'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            "
          >
            <p class="font-bold text-sm">Wanita</p>
            <p class="text-[11px] opacity-75">Metabolisme & toning wanita</p>
          </button>
        </div>
      </div>

      <div class="space-y-2">
        <label class="text-xs font-semibold text-slate-300 block"
          >Fokus Utama Kamu</label
        >
        <div
          v-for="g in goals"
          :key="g.id"
          @click="goalType = g.id"
          class="p-3.5 rounded-2xl border cursor-pointer transition flex justify-between items-center gap-3"
          :class="
            goalType === g.id
              ? 'bg-emerald-500/15 border-emerald-500'
              : 'bg-slate-900 border-slate-800'
          "
        >
          <div>
            <p class="text-xs font-bold text-white">{{ g.title }}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">{{ g.desc }}</p>
          </div>
          <span
            class="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 font-semibold shrink-0"
          >
            {{ g.badge }}
          </span>
        </div>
      </div>
    </div>

    <!-- STEP 2: Data Fisik & Target Berat Badan -->
    <div v-else-if="step === 2" class="space-y-4 my-auto py-4">
      <div>
        <h2 class="text-xl font-extrabold text-white">Data Fisik & Target</h2>
        <p class="text-xs text-slate-400 mt-1">
          Digunakan untuk menghitung kebutuhan kalori & protein harian secara
          presisi.
        </p>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="bg-slate-900 p-3.5 rounded-2xl border border-slate-800">
          <label class="text-[11px] text-slate-400 block">Usia (Tahun)</label>
          <input
            v-model.number="age"
            type="number"
            min="15"
            max="85"
            class="mt-1 w-full bg-transparent text-xl font-extrabold text-white outline-none"
          />
        </div>
        <div class="bg-slate-900 p-3.5 rounded-2xl border border-slate-800">
          <label class="text-[11px] text-slate-400 block"
            >Tinggi Badan (cm)</label
          >
          <input
            v-model.number="heightCm"
            type="number"
            min="120"
            max="230"
            class="mt-1 w-full bg-transparent text-xl font-extrabold text-white outline-none"
          />
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div class="bg-slate-900 p-3.5 rounded-2xl border border-slate-800">
          <label class="text-[11px] text-slate-400 block"
            >Berat Sekarang (kg)</label
          >
          <input
            v-model.number="startWeightKg"
            type="number"
            step="0.5"
            min="35"
            max="220"
            class="mt-1 w-full bg-transparent text-xl font-extrabold text-amber-400 outline-none"
          />
        </div>
        <div class="bg-slate-900 p-3.5 rounded-2xl border border-slate-800">
          <label class="text-[11px] text-slate-400 block"
            >Target Berat (kg)</label
          >
          <input
            v-model.number="targetWeightKg"
            type="number"
            step="0.5"
            min="35"
            max="220"
            class="mt-1 w-full bg-transparent text-xl font-extrabold text-emerald-400 outline-none"
          />
        </div>
      </div>

      <div>
        <label class="text-xs font-semibold text-slate-300 block mb-1.5"
          >Aktivitas Harian</label
        >
        <div class="grid grid-cols-3 gap-2 text-xs">
          <button
            type="button"
            @click="activityLevel = 'light'"
            class="p-2.5 rounded-xl border text-center"
            :class="
              activityLevel === 'light'
                ? 'bg-emerald-500/15 border-emerald-500 text-white font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            "
          >
            Ringan<br /><span class="text-[10px] font-normal opacity-75"
              >Kerja duduk</span
            >
          </button>
          <button
            type="button"
            @click="activityLevel = 'moderate'"
            class="p-2.5 rounded-xl border text-center"
            :class="
              activityLevel === 'moderate'
                ? 'bg-emerald-500/15 border-emerald-500 text-white font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            "
          >
            Sedang<br /><span class="text-[10px] font-normal opacity-75"
              >Olahraga 3-4x</span
            >
          </button>
          <button
            type="button"
            @click="activityLevel = 'active'"
            class="p-2.5 rounded-xl border text-center"
            :class="
              activityLevel === 'active'
                ? 'bg-emerald-500/15 border-emerald-500 text-white font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            "
          >
            Aktif<br /><span class="text-[10px] font-normal opacity-75"
              >Gerak tinggi</span
            >
          </button>
        </div>
      </div>
    </div>

    <!-- STEP 3: Ringkasan Hasil Kalkulasi -->
    <div v-else class="space-y-4 my-auto py-4">
      <div>
        <h2 class="text-xl font-extrabold text-white">
          Rencana Personal {{ fullName }}
        </h2>
        <p class="text-xs text-slate-400 mt-1">
          Target harian ini sudah dikalibrasi agar aman dan efektif tanpa
          menyiksa.
        </p>
      </div>

      <div
        class="bg-linear-to-br from-emerald-500/20 to-sky-500/10 border border-emerald-500/40 rounded-3xl p-5 space-y-4"
      >
        <div
          class="flex justify-between items-center border-b border-slate-800/80 pb-3"
        >
          <div>
            <p class="text-xs text-slate-300">Target Kalori Harian</p>
            <p class="text-3xl font-black text-emerald-400">
              {{ calculated.targetCalories }}
              <span class="text-xs font-normal text-slate-300">kkal</span>
            </p>
          </div>
          <div class="text-right">
            <p class="text-xs text-slate-300">Target Protein</p>
            <p class="text-3xl font-black text-sky-400">
              {{ calculated.targetProtein }}
              <span class="text-xs font-normal text-slate-300">gram</span>
            </p>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 text-center text-xs">
          <div class="bg-slate-950/60 p-2.5 rounded-xl">
            <p class="text-slate-400 text-[10px]">BMR Dasar</p>
            <p class="font-bold text-white">{{ calculated.bmr }} kkal</p>
          </div>
          <div class="bg-slate-950/60 p-2.5 rounded-xl">
            <p class="text-slate-400 text-[10px]">Kebutuhan TDEE</p>
            <p class="font-bold text-white">{{ calculated.tdee }} kkal</p>
          </div>
          <div class="bg-slate-950/60 p-2.5 rounded-xl">
            <p class="text-slate-400 text-[10px]">Estimasi Target</p>
            <p class="font-bold text-amber-400">
              ~{{ calculated.estimatedWeeks }} Minggu
            </p>
          </div>
        </div>
      </div>

      <p
        v-if="errorMsg"
        class="text-xs text-rose-400 bg-rose-500/10 p-3 rounded-xl border border-rose-500/30"
      >
        {{ errorMsg }}
      </p>
    </div>

    <!-- Navigation Buttons -->
    <div class="flex gap-2.5 pt-2">
      <button
        v-if="step > 1"
        type="button"
        @click="step = (step - 1) as 1 | 2"
        class="px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 font-semibold text-xs"
      >
        Kembali
      </button>

      <button
        v-if="step < 3"
        type="button"
        @click="step = (step + 1) as 2 | 3"
        class="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition"
      >
        Lanjut
      </button>

      <button
        v-else
        type="button"
        :disabled="saving"
        @click="submitProfile"
        class="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
      >
        {{ saving ? "Menyimpan Rencana..." : "Mulai Program Saya 🚀" }}
      </button>
    </div>
  </div>
</template>
