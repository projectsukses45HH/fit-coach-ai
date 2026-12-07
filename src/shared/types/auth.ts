import type {
  ActivityLevel,
  Gender,
  GoalType,
} from "../../features/nutrition/nutritionCalculator";
export interface UserProfile {
  id: string;
  full_name: string;
  gender: Gender;
  age: number;
  height_cm: number;
  start_weight_kg: number;
  target_weight_kg: number;
  goal_type: GoalType;
  activity_level: ActivityLevel;
  target_calories: number;
  target_protein: number;
  workout_phase: 1 | 2;
  weight_kg?: number;
}
