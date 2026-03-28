import { useState } from 'react';
import type { FoodItem } from '../types';

interface ManualEntryProps {
  onAddFood: (item: FoodItem) => void;
  onCancel: () => void;
}

export default function ManualEntry({ onAddFood, onCancel }: ManualEntryProps) {
  const [form, setForm] = useState({
    name: '',
    calories: '',
    protein: '',
    totalFat: '',
    saturatedFat: '',
    carbohydrates: '',
    fiber: '',
    sugar: '',
    cholesterol: '',
    sodium: '',
  });

  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const validate = () => {
    const e: Partial<typeof form> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.calories || isNaN(parseFloat(form.calories))) e.calories = 'Calories are required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const item: FoodItem = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      quantity: 1,
      unit: 'serving',
      source: 'manual',
      calories: parseFloat(form.calories) || 0,
      protein: parseFloat(form.protein) || 0,
      totalFat: parseFloat(form.totalFat) || 0,
      carbohydrates: parseFloat(form.carbohydrates) || 0,
      saturatedFat: form.saturatedFat ? parseFloat(form.saturatedFat) : undefined,
      fiber: form.fiber ? parseFloat(form.fiber) : undefined,
      sugar: form.sugar ? parseFloat(form.sugar) : undefined,
      cholesterol: form.cholesterol ? parseFloat(form.cholesterol) : undefined,
      sodium: form.sodium ? parseFloat(form.sodium) : undefined,
    };
    onAddFood(item);
  };

  const fields: { key: keyof typeof form; label: string; required?: boolean; unit: string }[] = [
    { key: 'name', label: 'Food Name', required: true, unit: '' },
    { key: 'calories', label: 'Calories', required: true, unit: 'kcal' },
    { key: 'protein', label: 'Protein', unit: 'g' },
    { key: 'totalFat', label: 'Total Fat', unit: 'g' },
    { key: 'saturatedFat', label: 'Saturated Fat', unit: 'g' },
    { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
    { key: 'fiber', label: 'Fiber', unit: 'g' },
    { key: 'sugar', label: 'Sugar', unit: 'g' },
    { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
    { key: 'sodium', label: 'Sodium', unit: 'mg' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Manual Entry</h4>
      <div className="grid grid-cols-2 gap-2">
        {fields.map(({ key, label, required, unit }) => (
          <div key={key} className={key === 'name' ? 'col-span-2' : ''}>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              {label}
              {unit && <span className="text-gray-400"> ({unit})</span>}
              {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            <input
              type={key === 'name' ? 'text' : 'number'}
              min={key !== 'name' ? 0 : undefined}
              step={key !== 'name' ? 'any' : undefined}
              value={form[key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              className={`w-full rounded-lg border ${
                errors[key] ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'
              } bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500`}
              placeholder={key === 'name' ? 'e.g. Homemade oatmeal' : '0'}
            />
            {errors[key] && <p className="text-xs text-red-500 mt-0.5">{errors[key]}</p>}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg py-2 text-sm transition-colors"
        >
          Add Food
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-semibold rounded-lg py-2 text-sm transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
