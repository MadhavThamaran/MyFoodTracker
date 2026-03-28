import { useState } from 'react';
import type { FoodItem as FoodItemType } from '../types';
import { DAILY_VALUES, NUTRIENT_LABELS, NUTRIENT_UNITS } from '../utils/dailyValues';

interface FoodItemProps {
  item: FoodItemType;
  onRemove: (id: string) => void;
}

const MICRONUTRIENT_KEYS: (keyof FoodItemType)[] = [
  'saturatedFat', 'transFat', 'fiber', 'sugar', 'cholesterol', 'sodium',
  'vitaminA', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK',
  'calcium', 'iron', 'magnesium', 'phosphorus', 'potassium', 'zinc', 'selenium',
  'b1', 'b2', 'b3', 'b5', 'b6', 'b12', 'folate',
];

export default function FoodItem({ item, onRemove }: FoodItemProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex-1 text-left min-w-0"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-sm font-medium text-gray-900 dark:text-white truncate flex-1">
              {item.name}
            </span>
            {item.source === 'manual' && (
              <span className="shrink-0 text-xs bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded px-1.5 py-0.5">
                manual
              </span>
            )}
            {item.source === 'local' && (
              <span className="shrink-0 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded px-1.5 py-0.5">
                local
              </span>
            )}
            {item.source === 'off' && (
              <span className="shrink-0 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded px-1.5 py-0.5">
                OFF
              </span>
            )}
            {item.source === 'custom' && (
              <span className="shrink-0 text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded px-1.5 py-0.5">
                mine
              </span>
            )}
            <span className="text-xs text-gray-400 dark:text-gray-500 shrink-0">
              {item.quantity} {item.unit}
            </span>
            <span className="text-xs text-gray-400 dark:text-gray-500 ml-1">
              {expanded ? '▲' : '▼'}
            </span>
          </div>
          <div className="flex gap-3 mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-gray-700 dark:text-gray-300">
              {Math.round(item.calories)} kcal
            </span>
            <span>P: {item.protein.toFixed(1)}g</span>
            <span>F: {item.totalFat.toFixed(1)}g</span>
            <span>C: {item.carbohydrates.toFixed(1)}g</span>
          </div>
        </button>
        <button
          onClick={() => onRemove(item.id)}
          className="shrink-0 w-7 h-7 flex items-center justify-center rounded-full text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors text-sm"
        >
          ✕
        </button>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-900/30">
          <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide">
            Nutrition Details
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            {MICRONUTRIENT_KEYS.map((key) => {
              const val = item[key] as number | undefined;
              const label = NUTRIENT_LABELS[key as keyof typeof NUTRIENT_LABELS] ?? String(key);
              const unitLabel = NUTRIENT_UNITS[key as keyof typeof NUTRIENT_UNITS] ?? '';
              if (val == null) {
                return (
                  <div key={String(key)} className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 dark:text-gray-500">{label}</span>
                    <span className="text-gray-400 dark:text-gray-600 font-medium">—</span>
                  </div>
                );
              }
              const dv = DAILY_VALUES[key as keyof typeof DAILY_VALUES];
              const pct = dv ? Math.round((val / dv) * 100) : null;
              return (
                <div key={String(key)} className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-400">{label}</span>
                  <span className="text-gray-700 dark:text-gray-300 font-medium">
                    {val.toFixed(1)} {unitLabel}
                    {pct != null && (
                      <span className="text-gray-400 ml-1">({pct}%)</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
