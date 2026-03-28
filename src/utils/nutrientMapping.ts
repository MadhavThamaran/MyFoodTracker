import type { NutrientData, CustomFood } from '../types';

export function extractNutrientsFromCustomFood(
  food: CustomFood,
  servingGrams: number
): NutrientData {
  const factor = servingGrams / 100;
  return {
    calories: food.calories * factor,
    protein: food.protein * factor,
    totalFat: food.totalFat * factor,
    carbohydrates: food.carbohydrates * factor,
    saturatedFat: food.saturatedFat !== undefined ? food.saturatedFat * factor : undefined,
    fiber: food.fiber !== undefined ? food.fiber * factor : undefined,
    sugar: food.sugar !== undefined ? food.sugar * factor : undefined,
    sodium: food.sodium !== undefined ? food.sodium * factor : undefined,
    cholesterol: food.cholesterol !== undefined ? food.cholesterol * factor : undefined,
    potassium: food.potassium !== undefined ? food.potassium * factor : undefined,
    calcium: food.calcium !== undefined ? food.calcium * factor : undefined,
    iron: food.iron !== undefined ? food.iron * factor : undefined,
  };
}
