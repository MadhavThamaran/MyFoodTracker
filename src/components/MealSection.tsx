import { useState } from 'react';
import type { FoodItem as FoodItemType, MealType, CustomFood } from '../types';
import FoodItemComponent from './FoodItem';
import FoodSearch from './FoodSearch';
import ManualEntry from './ManualEntry';

interface MealSectionProps {
  mealType: MealType;
  items: FoodItemType[];
  date: string;
  onAddItem: (meal: MealType, item: FoodItemType) => void;
  onRemoveItem: (meal: MealType, itemId: string) => void;
  customFoods?: CustomFood[];
}

const MEAL_ICONS: Record<MealType, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
  snacks: '🍎',
};

const MEAL_LABELS: Record<MealType, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snacks: 'Snacks',
};

export default function MealSection({
  mealType,
  items,
  onAddItem,
  onRemoveItem,
  customFoods = [],
}: MealSectionProps) {
  const [showManual, setShowManual] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      fat: acc.fat + item.totalFat,
      carbs: acc.carbs + item.carbohydrates,
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  const handleAddFood = (item: FoodItemType) => {
    onAddItem(mealType, item);
    setShowManual(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setCollapsed((v) => !v)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="text-xl">{MEAL_ICONS[mealType]}</span>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
              {MEAL_LABELS[mealType]}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {Math.round(totals.calories)} kcal
              {items.length > 0 && (
                <span className="ml-1 text-gray-400">
                  · P:{totals.protein.toFixed(0)}g F:{totals.fat.toFixed(0)}g C:{totals.carbs.toFixed(0)}g
                </span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 rounded-full px-2 py-0.5">
            {items.length} item{items.length !== 1 ? 's' : ''}
          </span>
          <span className="text-gray-400 text-sm">{collapsed ? '▶' : '▼'}</span>
        </div>
      </button>

      {!collapsed && (
        <div className="px-3 pb-3 space-y-2 border-t border-gray-100 dark:border-gray-700 pt-2">
          {/* Food Items */}
          {items.map((item) => (
            <FoodItemComponent
              key={item.id}
              item={item}
              onRemove={(id) => onRemoveItem(mealType, id)}
            />
          ))}

          {/* Add Food Controls */}
          {!showManual ? (
            <div className="space-y-2">
              <FoodSearch meal={mealType} onAddFood={handleAddFood} customFoods={customFoods} />
              <button
                onClick={() => setShowManual(true)}
                className="w-full text-xs font-semibold border border-dashed border-brand-400 dark:border-brand-500 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg py-2 transition-colors"
              >
                + Enter nutrition manually
              </button>
            </div>
          ) : (
            <ManualEntry
              onAddFood={handleAddFood}
              onCancel={() => setShowManual(false)}
            />
          )}
        </div>
      )}
    </div>
  );
}
