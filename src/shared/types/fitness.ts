import type { GoalType } from "@/features/nutrition/nutritionCalculator";

export interface MealAnalysis {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  burnRunKm: number;
  burnRunMinutes: number;
  burnPushups: number;
  coachAdvice: string;
}

export interface MealLog extends MealAnalysis {
  id: string;
  time: string;
  status?: "analyzed" | "pending";
  imageBase64?: string;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  pushups: number;
  meals: MealLog[];
  completedWorkouts: string[];
  weight?: number; // Opsional, diisi saat nimbang pagi
}

export interface Reminder {
  id: string;
  label: string;
  time: string;
  enabled: boolean;
  lastTriggeredDate?: string;
}

export interface WorkoutItem {
  id: string;
  title: string;
  dayOfWeek?: number[];
  desc: string;
  restTime: string;
  category?: "cardio" | "core" | "weights";
  illustrationKey:
    | "running"
    | "plank"
    | "lateral_raise"
    | "bicep_curl"
    | "tricep_ext"
    | "shadow_boxing"
    | "floor_press"
    | "squat"
    | "pushup";
  steps: string[];
  safetyTip: string;
}

export interface AnalyzeFoodPhoto {
  apiKey: string;
  base64Image: string;
  mimeType: string;
  useNote: string;
}

export interface QuickFoodPreset {
  id: string;
  emoji: string;
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  burnRunKm: number;
}

export type TabType =
  | "dashboard"
  | "schedule"
  | "scan"
  | "progress"
  | "profile";

export const QUICK_FOOD_PRESETS: QuickFoodPreset[] = [
  {
    id: "eggs3",
    emoji: "🥚",
    foodName: "3 Butir Telur Rebus",
    calories: 220,
    protein: 18,
    carbs: 2,
    fat: 15,
    burnRunKm: 2.7,
  },
  {
    id: "chicken100",
    emoji: "🍗",
    foodName: "Dada Ayam Bakar/Rebus (100g)",
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 4,
    burnRunKm: 2.0,
  },
  {
    id: "rice1",
    emoji: "🍚",
    foodName: "Nasi Putih (1 Centong / 100g)",
    calories: 130,
    protein: 2,
    carbs: 28,
    fat: 0,
    burnRunKm: 1.6,
  },
  {
    id: "tempe2",
    emoji: "🧆",
    foodName: "Tempe Bacem / Panggang (2 Ptg)",
    calories: 160,
    protein: 11,
    carbs: 10,
    fat: 8,
    burnRunKm: 2.0,
  },
  {
    id: "soy",
    emoji: "🥛",
    foodName: "Susu Kedelai / Protein Tanpa Gula",
    calories: 110,
    protein: 10,
    carbs: 6,
    fat: 4,
    burnRunKm: 1.4,
  },
];

export function getWorkoutsByGoal(
  goalType: GoalType,
  phase: 1 | 2,
): WorkoutItem[] {
  if (goalType === "toning") {
    return [
      {
        id: "cardio",
        title: "Jalan Cepat / Jogging Ringan (2 - 3 km)",
        desc: "Bakar lemak santai 25-30 menit",
        restTime: "Nonstop santai",
        category: "cardio",
        illustrationKey: "running",
        steps: [
          "Pemanasan jalan santai 3 menit sambil putar bahu dan pergelangan kaki.",
          "Pertahankan tempo di mana kamu masih bisa berbicara tanpa terengah-engah.",
          "Ayunkan lengan rileks di samping badan dan mendarat lembut di bagian tengah telapak kaki.",
        ],
        safetyTip:
          "Gunakan sepatu lari yang empuk dan minum air putih sebelum mulai.",
      },
      {
        id: "plank",
        title: "Plank 45 Detik + Glute Bridge 3x15",
        desc: "Kencangkan perut & pinggul",
        restTime: "Jeda 30-45 dtk",
        category: "core",
        illustrationKey: "plank",
        steps: [
          "Plank: Tumpu badan dengan siku tepat di bawah bahu, tubuh lurus dari kepala hingga tumit.",
          "Kencangkan otot perut seperti menahan tawa dan jangan biarkan pinggul turun.",
          "Glute Bridge: Berbaring telentang, tekuk lutut, lalu dorong pinggul ke atas hingga sejajar paha.",
        ],
        safetyTip: "Bernapas teratur jangan ditahan selama posisi plank.",
      },
      {
        id: "w_squat",
        title: "Bodyweight Squats 3x15",
        desc: "Bentuk & kencangkan paha bawah",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "squat",
        steps: [
          "Buka kaki selebar bahu, jari kaki sedikit mengarah keluar.",
          "Dorong pinggul ke belakang seperti hendak duduk di kursi hingga paha sejajar lantai.",
          "Dorong tumit untuk kembali berdiri tegak sambil mengencangkan otot paha & bokong.",
        ],
        safetyTip:
          "Pastikan lutut mengarah searah jari kaki dan punggung tetap tegak.",
      },
      {
        id: "w_wallpu",
        title: "Incline / Knee Push-up 3x10",
        desc: "Kencangkan lengan & dada atas",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "pushup",
        steps: [
          "Tumpu lutut di matras/lantai dan letakkan telapak tangan sedikit lebih lebar dari bahu.",
          "Turunkan dada perlahan mendekati lantai dengan siku membentuk sudut 45 derajat (tidak melebar 90°).",
          "Dorong kembali ke atas hingga lengan lurus.",
        ],
        safetyTip:
          "Jaga garis tubuh dari kepala hingga lutut tetap lurus, jangan menungging.",
      },
      {
        id: "w_lunge",
        title: "Reverse Lunges 2x12 per kaki",
        desc: "Keseimbangan & toning kaki",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "squat",
        steps: [
          "Berdiri tegak, langkahkan satu kaki ke belakang secara perlahan.",
          "Tekuk kedua lutut hingga membentuk sudut 90 derajat, lutut belakang hampir menyentuh lantai.",
          "Dorong kaki depan untuk kembali ke posisi berdiri, ganti kaki bergantian.",
        ],
        safetyTip:
          "Jaga tubuh bagian atas tetap tegak, tidak membungkuk ke depan.",
      },
    ];
  }

  if (goalType === "fat_loss") {
    return [
      {
        id: "cardio",
        title: "Lari Pagi / Brisk Walk (3 km)",
        desc: "Defisit kalori & kesehatan jantung",
        restTime: "Nonstop santai",
        category: "cardio",
        illustrationKey: "running",
        steps: [
          "Mulai dengan jalan cepat 3 menit untuk menaikkan suhu tubuh.",
          "Lanjutkan jogging pace nyaman selama 25-30 menit.",
          "Tutup dengan jalan santai 2 menit untuk pendinginan.",
        ],
        safetyTip: "Fokus pada durasi dan konsistensi, bukan kecepatan sprint.",
      },
      {
        id: "plank",
        title: "Plank 1 Menit + Mountain Climbers 3x20",
        desc: "Bakar lemak area perut",
        restTime: "Jeda 30-45 dtk",
        category: "core",
        illustrationKey: "plank",
        steps: [
          "Tahan posisi Plank siku selama 45-60 detik dengan perut dikunci.",
          "Lanjutkan posisi push-up tinggi, tarik lutut kanan dan kiri ke arah dada secara bergantian (20x total).",
        ],
        safetyTip: "Jaga posisi bahu tetap stabil di atas pergelangan tangan.",
      },
      {
        id: "f_squat",
        title: "Squats 3x15 + Jumping Jacks 3x30 dtk",
        desc: "Cardio HIIT ringan di rumah",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "squat",
        steps: [
          "Lakukan 15 kali Bodyweight Squat dengan tempo terkontrol.",
          "Langsung sambung lompat buka-tutup tangan dan kaki (Jumping Jacks) selama 30 detik.",
        ],
        safetyTip:
          "Mendarat dengan ujung kaki secara lembut untuk meredam benturan lutut.",
      },
      {
        id: "f_pushup",
        title: "Knee / Regular Push-up 3x12",
        desc: "Jaga massa otot tubuh atas",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "pushup",
        steps: [
          "Posisikan tangan sedikit lebih lebar dari bahu, siku mengarah serong 45 derajat ke belakang.",
          "Turun selama 2 detik, dorong naik dengan kuat.",
        ],
        safetyTip:
          "Pilih variasi Knee Push-up jika pinggul mulai melengkung saat naik.",
      },
    ];
  }

  // Program Muscle & Six-Pack
  const base: WorkoutItem[] = [
    {
      id: "cardio",
      title: "Lari Pagi Santai (2.5 - 3 km)",
      desc: "Pace nyaman 10-11 min/km • 3x seminggu",
      restTime: "Nonstop santai",
      category: "cardio",
      illustrationKey: "running",
      steps: [
        "Pemanasan jalan cepat 3 menit sebelum mulai berlari.",
        "Jaga pace santai 10-11 menit/km (Zona 2) agar pembakaran lemak optimal tanpa menguras otot.",
        "Lakukan 3 kali seminggu (misal Senin, Rabu, Jumat) agar kaki punya waktu pemulihan.",
      ],
      safetyTip:
        "Jangan memaksakan sprint karena berat badan 82 kg butuh adaptasi sendi lutut.",
    },
    {
      id: "plank",
      title: "Plank 1 Menit + Leg Raises 2x12",
      desc: "Kunci otot core atas & perut bawah",
      restTime: "Jeda 30-45 dtk",
      category: "core",
      illustrationKey: "plank",
      steps: [
        "Plank: Tumpu siku di bawah bahu, tarik pusar ke dalam, tahan lurus selama 60 detik.",
        "Leg Raises: Berbaring telentang, tangan di bawah pinggul, angkat kedua kaki lurus ke atas lalu turunkan pelan tanpa menyentuh lantai.",
      ],
      safetyTip:
        "Pastikan punggung bawah menempel rapat ke lantai saat menurunkan kaki.",
    },
  ];

  if (phase === 1) {
    return [
      ...base,
      {
        id: "p1_lat",
        title: "Dumbbell Lateral Raises 3x15 (3 kg)",
        desc: "Bikin bahu melebar & bidang",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "lateral_raise",
        steps: [
          "Berdiri tegak memegang barbel 3 kg di samping paha, siku sedikit ditekuk.",
          "Angkat kedua lengan ke samping hingga sejajar bahu (membentuk huruf T).",
          "Turunkan perlahan selama 3 detik untuk memaksimalkan kontraksi bahu samping.",
        ],
        safetyTip:
          "Jangan mengayun badan atau mengangkat bahu terlalu tinggi melewati telinga.",
      },
      {
        id: "p1_curl",
        title: "Bicep & Hammer Curls 3x15 (3 kg)",
        desc: "Tempo turun pelan 3 detik",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "bicep_curl",
        steps: [
          "Kunci siku menempel di samping rusuk.",
          "Angkat barbel 3 kg ke arah bahu (telapak menghadap atas untuk Bicep Curl, menghadap ke dalam untuk Hammer Curl).",
          "Turunkan pelan-pelan dalam hitungan 3 detik sampai lengan hampir lurus.",
        ],
        safetyTip: "Siku tidak boleh ikut maju-mundur saat mengangkat beban.",
      },
      {
        id: "p1_tri",
        title: "Overhead Tricep Ext 3x15 (3 kg)",
        desc: "Kencangkan lengan belakang",
        restTime: "Jeda 45-60 dtk",
        category: "weights",
        illustrationKey: "tricep_ext",
        steps: [
          "Pegang 1 atau 2 barbel 3 kg di atas kepala dengan siku mengarah lurus ke depan/atas.",
          "Tekuk siku menurunkan beban ke belakang kepala secara terkontrol.",
          "Dorong kembali beban ke atas hingga lengan lurus.",
        ],
        safetyTip:
          "Jaga siku tetap rapat di samping kepala, jangan melebar keluar.",
      },
      {
        id: "p1_box",
        title: "Shadow Boxing Barbel 3x45 dtk (3 kg)",
        desc: "Finisher bakar kalori ekstra",
        restTime: "Jeda 30-45 dtk",
        category: "weights",
        illustrationKey: "shadow_boxing",
        steps: [
          "Pegang barbel 3 kg di depan dagu (posisi guard), kaki kiri sedikit di depan.",
          "Lontarkan pukulan lurus kiri-kanan (jab-cross) secara bergantian selama 45 detik nonstop.",
          "Putar sedikit pinggang setiap memukul untuk melatih otot perut samping (obliques).",
        ],
        safetyTip:
          "Jangan meluruskan siku 100% menghentak agar sendi siku aman dari beban 3 kg.",
      },
    ];
  }

  return [
    ...base,
    {
      id: "p2_press",
      title: "Floor Press Dada 4x12 (Total 20 kg)",
      desc: "Tebalkan otot dada utama",
      restTime: "Jeda 60-90 dtk",
      category: "weights",
      illustrationKey: "floor_press",
      steps: [
        "Berbaring di lantai dengan lutut ditekuk, pegang dumbbell/barbel di atas dada.",
        "Turunkan lengan hingga siku menyentuh lantai dengan sudut 45 derajat dari badan.",
        "Dorong beban kembali lurus ke atas sambil mengencangkan otot dada.",
      ],
      safetyTip:
        "Tarik napas saat menurunkan beban, buang napas saat mendorong ke atas.",
    },
    {
      id: "p2_fly",
      title: "Dumbbell Flyes 3x12",
      desc: "Lebarkan garis dada luar",
      restTime: "Jeda 60 dtk",
      category: "weights",
      illustrationKey: "floor_press",
      steps: [
        "Berbaring dengan kedua tangan memegang dumbbell di atas dada, siku sedikit ditekuk.",
        "Buka kedua lengan lebar ke samping seperti memeluk pohon besar hingga lengan atas menyentuh lantai.",
        "Satukan kembali kedua tangan di atas dada.",
      ],
      safetyTip:
        "Gunakan beban sedang agar bahu depan tidak tertarik berlebihan.",
    },
    {
      id: "p2_curl",
      title: "Heavy Bicep Curls 3x10 (8-10 kg/tangan)",
      desc: "Isi volume lengan depan",
      restTime: "Jeda 60-90 dtk",
      category: "weights",
      illustrationKey: "bicep_curl",
      steps: [
        "Berdiri tegak dengan siku terkunci di sisi tubuh.",
        "Angkat dumbbell secara terkontrol dan turunkan perlahan selama 2-3 detik.",
      ],
      safetyTip:
        "Hindari membanting pinggang untuk membantu mengangkat beban berat.",
    },
    {
      id: "p2_skull",
      title: "Skull Crushers Tricep 3x12",
      desc: "Bentuk tricep tebal",
      restTime: "Jeda 60 dtk",
      category: "weights",
      illustrationKey: "tricep_ext",
      steps: [
        "Berbaring telentang dengan lengan lurus memegang beban di atas bahu.",
        "Tekuk siku menurunkan beban ke arah samping dahi, lalu luruskan kembali ke atas.",
      ],
      safetyTip:
        "Posisi lengan atas (bahu ke siku) harus tetap diam tegak lurus.",
    },
  ];
}
