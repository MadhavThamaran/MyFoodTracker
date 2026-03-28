import { useState, useRef, useEffect } from 'react';
import type { FoodItem, MealType, CustomFood } from '../types';
import { useNutritionDB, type SearchResult } from '../hooks/useNutritionDB';
import { convertToGrams, COMMON_UNITS } from '../utils/unitConversion';
import { extractNutrientsFromCustomFood } from '../utils/nutrientMapping';

interface FoodSearchProps {
  meal: MealType;
  onAddFood: (item: FoodItem) => void;
  customFoods?: CustomFood[];
}

export default function FoodSearch({ meal, onAddFood, customFoods = [] }: FoodSearchProps) {
  const { results, loading, error, search } = useNutritionDB(customFoods);
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [quantity, setQuantity] = useState('100');
  const [unit, setUnit] = useState('g');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    search(query);
    setShowDropdown(query.trim().length > 0);
  }, [query, search]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (result: SearchResult) => {
    setSelected(result);
    setQuery(result.food.name);
    setShowDropdown(false);
    setQuantity('100');
    setUnit('g');
  };

  const handleUseProductServing = () => {
    if (!selected) return;
    setQuantity(String(selected.food.servingQty));
    setUnit(selected.food.servingUnit);
  };

  const handleAdd = () => {
    if (!selected) return;
    const grams = convertToGrams(parseFloat(quantity) || 100, unit);
    const nutrients = extractNutrientsFromCustomFood(selected.food, grams);

    const item: FoodItem = {
      id: crypto.randomUUID(),
      name: selected.food.name,
      quantity: parseFloat(quantity) || 100,
      unit,
      source: 'custom',
      servingSize: grams,
      ...nutrients,
    };
    onAddFood(item);
    setQuery('');
    setSelected(null);
    setQuantity('100');
    setUnit('g');
  };

  const mealLabel = meal.charAt(0).toUpperCase() + meal.slice(1);
  const hasProductServing = !!selected?.food.servingGrams;

  return (
    <div ref={containerRef} className="space-y-2">
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (selected && e.target.value !== selected.food.name) {
              setSelected(null);
            }
          }}
          onFocus={() => query.trim().length > 0 && setShowDropdown(true)}
          placeholder={`Search My Foods for ${mealLabel}...`}
          className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
            Searching...
          </span>
        )}

        {showDropdown && results.length > 0 && (
          <ul className="absolute z-40 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg max-h-80 overflow-y-auto">
            {results.map((result) => (
              <li
                key={`custom-${result.food.id}`}
                onMouseDown={() => handleSelect(result)}
                className="px-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 flex items-start gap-2"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 dark:text-white truncate">
                    {result.food.name}
                  </p>
                  {result.food.brand && (
                    <p className="text-xs text-gray-400 truncate">{result.food.brand}</p>
                  )}
                </div>
                <span className="shrink-0 text-xs rounded px-1.5 py-0.5 font-medium bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
                  mine
                </span>
              </li>
            ))}
          </ul>
        )}

        {showDropdown && !loading && results.length === 0 && query.trim().length > 0 && (
          <div className="absolute z-40 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
            No saved foods found — add it to My Foods or use Manual Entry below
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      {selected && (
        <div className="space-y-2">
          {hasProductServing && (
            <button
              type="button"
              onClick={handleUseProductServing}
              className="text-xs text-brand-600 dark:text-brand-400 underline"
            >
              Use product serving ({selected.food.servingQty} {selected.food.servingUnit})
            </button>
          )}
          <div className="flex gap-2">
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-20 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              {COMMON_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
            <button
              onClick={handleAdd}
              className="bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors whitespace-nowrap"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
