import { defineStore } from "pinia";
import { ref } from "vue";
import type { Reminder, WorkoutItem } from "@/shared/types/fitness";

const DEFAULT_REMINDERS: Reminder[] = [
  {
    id: "workout_morning",
    label: "Sesi Latihan Terjadwal",
    time: "06:00",
    enabled: true,
  },
  {
    id: "breakfast",
    label: "Sarapan Sehat Tinggi Protein",
    time: "07:30",
    enabled: true,
  },
  { id: "pu1", label: "Nyicil Push-up Set Pagi", time: "10:00", enabled: true },
  {
    id: "lunch",
    label: "Makan Siang Seimbang (Kontrol Porsi Nasi)",
    time: "12:30",
    enabled: true,
  },
  { id: "pu2", label: "Nyicil Push-up Set Sore", time: "16:30", enabled: true },
  {
    id: "dinner",
    label: "Makan Malam Ringan & Cek Neraca Kalori",
    time: "19:00",
    enabled: true,
  },
];

export const useAppStore = defineStore("app", () => {
  const apiKey = ref(localStorage.getItem("fc_api_key") || "");
  const reminders = ref<Reminder[]>(
    JSON.parse(
      localStorage.getItem("fc_reminders") || JSON.stringify(DEFAULT_REMINDERS),
    ),
  );
  const notifPermission = ref<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "default",
  );

  function setApiKey(value: string) {
    apiKey.value = value;
    localStorage.setItem("fc_api_key", value);
  }

  function saveReminders() {
    localStorage.setItem("fc_reminders", JSON.stringify(reminders.value));
  }

  async function requestNotifPermission() {
    if (typeof Notification === "undefined") return;
    notifPermission.value = await Notification.requestPermission();
  }

  // Smart Watcher: membedakan hari Lari, hari Core/Strength, atau Rest Day
  function startReminderWatcher(
    getTodayKey: () => string,
    getTodayWorkouts: () => WorkoutItem[],
  ) {
    return window.setInterval(() => {
      const hhmm = new Date().toTimeString().slice(0, 5);
      const today = getTodayKey();
      const todayWorkouts = getTodayWorkouts();

      reminders.value.forEach((r) => {
        if (r.enabled && r.time === hhmm && r.lastTriggeredDate !== today) {
          r.lastTriggeredDate = today;
          saveReminders();

          let title = "Pengingat FitCoach AI";
          let body = r.label;

          if (r.id === "workout_morning") {
            if (todayWorkouts.length === 0) {
              title = "Hari Pemulihan (Rest Day)";
              body =
                "Tidak ada latihan berat hari ini. Fokus peregangan ringan & target protein!";
            } else {
              const titles = todayWorkouts.map((w) => w.title).join(" + ");
              title = "Waktunya Eksekusi Latihan!";
              body = `Jadwal hari ini: ${titles}`;
            }
          }

          if (notifPermission.value === "granted") {
            new Notification(title, { body });
          }
        }
      });
    }, 15000);
  }

  return {
    apiKey,
    reminders,
    notifPermission,
    setApiKey,
    saveReminders,
    requestNotifPermission,
    startReminderWatcher,
  };
});
