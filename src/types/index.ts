export interface NutrientData {
  calories: number;
  protein: number;
  totalFat: number;
  saturatedFat?: number;
  transFat?: number;
  carbohydrates: number;
  fiber?: number;
  sugar?: number;
  cholesterol?: number;
  sodium?: number;
  vitaminA?: number;
  vitaminC?: number;
  vitaminD?: number;
  vitaminE?: number;
  vitaminK?: number;
  calcium?: number;
  iron?: number;
  magnesium?: number;
  phosphorus?: number;
  potassium?: number;
  zinc?: number;
  selenium?: number;
  b1?: number;
  b2?: number;
  b3?: number;
  b5?: number;
  b6?: number;
  b12?: number;
  folate?: number;
}

export interface FoodItem extends NutrientData {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  source: 'off' | 'local' | 'manual' | 'custom';
  offId?: string;
  servingSize?: number;
}

/** A user-saved custom food stored in the personal library */
export interface CustomFood {
  id: string;
  name: string;
  brand?: string;
  /** Original serving amount as entered (e.g. 8) */
  servingQty: number;
  /** Original serving unit as entered (e.g. "fl oz", "tbsp", "g") */
  servingUnit: string;
  /** Gram-equivalent of servingQty × servingUnit — used for scaling */
  servingGrams: number;
  /** Per-100g values — computed from per-serving values on save */
  calories: number;
  protein: number;
  totalFat: number;
  carbohydrates: number;
  saturatedFat?: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;    // mg per 100g
  cholesterol?: number;
  potassium?: number;
  calcium?: number;
  iron?: number;
  createdAt: string; // ISO date
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  meals: {
    breakfast: FoodItem[];
    lunch: FoodItem[];
    dinner: FoodItem[];
    snacks: FoodItem[];
  };
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface Goals {
  calories: number;
  protein: number;
  fat?: number;
  carbs?: number;
  fiber?: number;
}

// OFFFoodResult is a lightweight alias kept for any code that may reference it;
// the full OFFProduct type lives in src/hooks/useNutritionDB.ts
export interface OFFFoodResult {
  _id: string;
  product_name: string;
  brands?: string;
  serving_quantity?: number;
}
