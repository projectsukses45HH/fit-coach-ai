import { computed } from "vue";
import { useQuery, useMutation, useQueryClient } from "@tanstack/vue-query";
import { supabase } from "@/core/supabase";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useProfileQuery } from "@/features/profile/useProfileQuery";
import type {
  DailyRecord,
  MealLog,
  QuickFoodPreset,
  WorkoutItem,
} from "@/shared/types/fitness";

export const getTodayKey = () => new Date().toLocaleDateString("en-CA");

export function useWeeklyWorkoutsQuery() {
  const { data: profile } = useProfileQuery();

  return useQuery({
    queryKey: computed(() => [
      "workouts",
      profile.value?.goal_type,
      profile.value?.workout_phase,
    ]),
    enabled: computed(() => !!profile.value),
    queryFn: async (): Promise<WorkoutItem[]> => {
      const prof = profile.value!;
      const { data, error } = await supabase
        .from("workout_templates")
        .select("*")
        .eq("goal_type", prof.goal_type)
        .in("phase", [0, prof.workout_phase])
        .order("sort_order", { ascending: true });

      if (error) throw error;
      return (data || []).map((row: any) => ({
        id: row.id,
        dayOfWeek: row.day_of_week || [],
        title: row.title,
        desc: row.description,
        restTime: row.rest_time,
        category: row.category,
        illustrationKey: row.illustration_key,
        steps: Array.isArray(row.steps) ? row.steps : [],
        safetyTip: row.safety_tip,
      }));
    },
  });
}

export function useFitnessHistoryQuery() {
  const authStore = useAuthStore();

  return useQuery({
    queryKey: computed(() => ["fitness-history", authStore.user?.id]),
    enabled: computed(() => Boolean(authStore.user?.id)),
    staleTime: 1000 * 30, // Cache segar 30 detik agar selalu update saat pindah tab
    queryFn: async () => {
      const userId = authStore.user!.id;

      const [
        { data: logsData, error: logsErr },
        { data: mealsData, error: mealsErr },
      ] = await Promise.all([
        supabase.from("daily_logs").select("*").eq("user_id", userId),
        supabase.from("meal_logs").select("*").eq("user_id", userId),
      ]);

      if (logsErr) throw logsErr;
      if (mealsErr) throw mealsErr;

      const allDates = new Set<string>([
        ...(logsData || []).map((l) => l.log_date),
        ...(mealsData || []).map((m) => m.log_date),
      ]);

      const historyMap: Record<string, DailyRecord> = {};

      allDates.forEach((date) => {
        const log = (logsData || []).find((l) => l.log_date === date);
        const meals = (mealsData || [])
          .filter((m) => m.log_date === date)
          .map((m) => ({
            id: m.id,
            time: m.meal_time,
            foodName: m.food_name,
            calories: Number(m.calories || 0),
            protein: Number(m.protein || 0),
            carbs: Number(m.carbs || 0),
            fat: Number(m.fat || 0),
            burnRunKm: Number(m.burn_run_km || 0),
            burnRunMinutes: Number(m.burn_run_minutes || 0),
            burnPushups: Number(m.burn_pushups || 0),
            coachAdvice: m.coach_advice || "",
            status: m.status || "analyzed",
            imageBase64: m.image_base64 || undefined,
          }));

        historyMap[date] = {
          date,
          pushups: Number(log?.pushups || 0),
          weight: log?.weight_kg ? Number(log.weight_kg) : undefined,
          completedWorkouts: Array.isArray(log?.completed_workouts)
            ? log.completed_workouts
            : [],
          meals,
        };
      });

      return historyMap;
    },
  });
}

export function useFitnessMutations() {
  const authStore = useAuthStore();
  const qc = useQueryClient();
  const todayKey = getTodayKey();

  const invalidateHistory = () =>
    qc.invalidateQueries({ queryKey: ["fitness-history", authStore.userId] });

  const syncDailyLog = useMutation({
    mutationFn: async (rec: DailyRecord) => {
      const { error } = await supabase.from("daily_logs").upsert(
        {
          user_id: authStore.userId!,
          log_date: todayKey,
          pushups: rec.pushups,
          weight_kg: rec.weight ?? null,
          completed_workouts: rec.completedWorkouts,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,log_date" },
      );
      if (error) throw error;
    },
    onSuccess: invalidateHistory,
  });

  const saveMeal = useMutation({
    mutationFn: async (meal: MealLog) => {
      const { error } = await supabase.from("meal_logs").insert({
        user_id: authStore.userId!,
        log_date: todayKey,
        logged_time: meal.time,
        food_name: meal.foodName,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        burn_run_km: meal.burnRunKm,
        coach_advice: meal.coachAdvice,
        status: meal.status || "analyzed",
        image_base64: meal.imageBase64 || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      const queryClient = useQueryClient();
      queryClient.invalidateQueries({
        queryKey: ["fitness-history", authStore.user?.id],
      });
    },
  });

  const updateMeal = useMutation({
    mutationFn: async (meal: MealLog) => {
      const userId = authStore.user?.id;
      if (!userId) throw new Error("User belum login");
      const { error } = await supabase
        .from("meal_logs")
        .update({
          food_name: meal.foodName,
          calories: meal.calories,
          protein: meal.protein,
          carbs: meal.carbs,
          fat: meal.fat,
          burn_run_km: meal.burnRunKm,
          coach_advice: meal.coachAdvice,
          status: meal.status || "analyzed",
          image_base64: meal.imageBase64 || null,
        })
        .eq("id", meal.id)
        .eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: () => {
      const queryClient = useQueryClient();
      queryClient.invalidateQueries({
        queryKey: ["fitness-history", authStore.user?.id],
      });
    },
  });

  const quickAddPreset = (preset: QuickFoodPreset) => {
    const timeStr = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return saveMeal.mutateAsync({
      id: crypto.randomUUID(),
      time: timeStr,
      foodName: preset.foodName,
      calories: preset.calories,
      protein: preset.protein,
      carbs: preset.carbs,
      fat: preset.fat,
      burnRunKm: preset.burnRunKm,
      burnRunMinutes: Math.round(preset.burnRunKm * 10),
      burnPushups: preset.calories * 2,
      coachAdvice: "Pilihan nutrisi cepat yang terukur!",
    });
  };

  const deleteMeal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("meal_logs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: invalidateHistory,
  });

  return { syncDailyLog, saveMeal, quickAddPreset, deleteMeal, updateMeal };
}
