export type Gender = 'male' | 'female'
export type GoalType = 'fat_loss' | 'muscle_sixpack' | 'toning'
export type ActivityLevel = 'light' | 'moderate' | 'active'

export interface NutritionTarget{
    bmr: number
    tdee: number
    targetCalories: number
    targetProtein: number
    estimatedWeeks: number
}

export function calculateNutritionTargets(params: {
    gender: Gender
    age: number
    heightCm: number
    startWeightKg: number
    targetWeightKg: number
    goalType: GoalType
    activityLevel: ActivityLevel
}): NutritionTarget {
    const { gender, age, heightCm, startWeightKg, targetWeightKg, goalType, activityLevel } = params
    const baseBmr = 10 * startWeightKg + 6.25 * heightCm - 5 * age
    const bmr = Math.round(gender === 'male'? baseBmr + 5 : baseBmr - 161)

    const activityMultipliers: Record<ActivityLevel, number> = {
        light: 1.375,
        moderate: 1.5,
        active: 1.65
    }

    const tdee = Math.round(bmr * activityMultipliers[activityLevel])

    const isLosingWeight = targetWeightKg < startWeightKg
    let calorieAdjustment = 0

    if(goalType === 'fat_loss'){
        calorieAdjustment = isLosingWeight ? -500 : -250
    } else if(goalType === 'muscle_sixpack'){
        calorieAdjustment = isLosingWeight ? -400 : 150
    } else {
        calorieAdjustment = isLosingWeight ? -350 : 0
    }

    const minSafeCalories = gender === 'male' ? 1500 : 1200
    const targetCalories = Math.max(minSafeCalories, Math.round((tdee + calorieAdjustment) / 10) *10)

    const proteinFactor = goalType === 'muscle_sixpack' ? 1.75 : 1.55
    const referenceWeight = Math.min(startWeightKg, Math.max(targetWeightKg, startWeightKg * 0.85))
    const targetProtein = Math.round(referenceWeight * proteinFactor)

    const weightDiff = Math.abs(startWeightKg - targetWeightKg)
    const estimatedWeeks = weightDiff > 0 ? Math.max(2, Math.ceil(weightDiff/0.5)) : 4

    return {
        bmr,
        tdee,
        targetCalories,
        targetProtein,
        estimatedWeeks
    }
}