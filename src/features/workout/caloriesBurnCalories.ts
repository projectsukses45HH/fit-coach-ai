import type { WorkoutItem } from "@/shared/types/fitness";

const CATEGORY_MET: Record<string, { met: number; defaultMinutes: number }> = {
  cardio: { met: 8.3, defaultMinutes: 30 }, // Lari santai / jogging
  running: { met: 8.3, defaultMinutes: 30 },
  core: { met: 4.5, defaultMinutes: 15 }, // Plank, leg raises
  strength: { met: 5.0, defaultMinutes: 25 }, // Dumbbell & bodyweight
  default: { met: 4.5, defaultMinutes: 20 },
};

/**
 * Menghitung estimasi kalori terbakar dari 1 item latihan berdasarkan berat badan user
 */
export function estimateWorkoutCalories(
  workout: WorkoutItem,
  weightKg = 65,
): number {
  const cat = workout.category?.toLowerCase() || "default";
  const isRun =
    cat.includes("run") ||
    cat.includes("cardio") ||
    workout.title.toLowerCase().includes("lari");
  const config = isRun
    ? CATEGORY_MET.running
    : CATEGORY_MET[cat] || CATEGORY_MET.default;

  const hours = config.defaultMinutes / 60;
  return Math.round(config.met * weightKg * hours);
}

/**
 * Menghitung total kalori terbakar hari ini (Workout Selesai + Push-up)
 */
export function calculateDailyBurnedCalories(
  completedIds: string[],
  allWorkouts: WorkoutItem[],
  pushups: number,
  weightKg = 65,
): number {
  const workoutCalories = completedIds.reduce((total, id) => {
    const item = allWorkouts.find((w) => w.id === id);
    if (!item) return total;
    return total + estimateWorkoutCalories(item, weightKg);
  }, 0);

  const pushupCalories = Math.round(pushups * 0.5);
  return workoutCalories + pushupCalories;
}
