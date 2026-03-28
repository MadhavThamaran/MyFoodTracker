import { useState } from 'react';
import type { CustomFood } from '../types';
import { convertToGrams } from '../utils/unitConversion';

interface MyFoodsProps {
  foods: CustomFood[];
  onSave: (food: CustomFood) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const SERVING_UNITS = ['g', 'ml', 'fl oz', 'tbsp', 'tsp', 'cup', 'oz', 'count'];
const COUNT_UNITS = ['count'];

interface FormState {
  name: string;
  brand: string;
  servingQty: string;
  servingUnit: string;
  calories: string;
  protein: string;
  totalFat: string;
  carbohydrates: string;
  saturatedFat: string;
  fiber: string;
  sugar: string;
  sodium: string;
  cholesterol: string;
}

const emptyForm = (): FormState => ({
  name: '',
  brand: '',
  servingQty: '1',
  servingUnit: 'g',
  calories: '',
  protein: '',
  totalFat: '',
  carbohydrates: '',
  saturatedFat: '',
  fiber: '',
  sugar: '',
  sodium: '',
  cholesterol: '',
});

function formToCustomFood(form: FormState, existingId?: string): CustomFood {
  const qty = parseFloat(form.servingQty) || 1;
  const grams = convertToGrams(qty, form.servingUnit);
  const factor = 100 / grams; // convert per-serving → per-100g

  const opt = (v: string) => (v.trim() ? parseFloat(v) * factor : undefined);

  return {
    id: existingId ?? crypto.randomUUID(),
    name: form.name.trim(),
    brand: form.brand.trim() || undefined,
    servingQty: qty,
    servingUnit: form.servingUnit,
    servingGrams: grams,
    calories: (parseFloat(form.calories) || 0) * factor,
    protein: (parseFloat(form.protein) || 0) * factor,
    totalFat: (parseFloat(form.totalFat) || 0) * factor,
    carbohydrates: (parseFloat(form.carbohydrates) || 0) * factor,
    saturatedFat: opt(form.saturatedFat),
    fiber: opt(form.fiber),
    sugar: opt(form.sugar),
    sodium: opt(form.sodium),
    cholesterol: opt(form.cholesterol),
    createdAt: new Date().toISOString(),
  };
}

function foodToForm(food: CustomFood): FormState {
  const grams = food.servingGrams;
  const factor = grams / 100; // per-100g → per-serving

  const fmt = (v: number | undefined) =>
    v !== undefined ? parseFloat((v * factor).toFixed(2)).toString() : '';

  return {
    name: food.name,
    brand: food.brand ?? '',
    servingQty: String(food.servingQty ?? food.servingGrams),
    servingUnit: food.servingUnit ?? 'g',
    calories: parseFloat((food.calories * factor).toFixed(1)).toString(),
    protein: parseFloat((food.protein * factor).toFixed(1)).toString(),
    totalFat: parseFloat((food.totalFat * factor).toFixed(1)).toString(),
    carbohydrates: parseFloat((food.carbohydrates * factor).toFixed(1)).toString(),
    saturatedFat: fmt(food.saturatedFat),
    fiber: fmt(food.fiber),
    sugar: fmt(food.sugar),
    sodium: fmt(food.sodium),
    cholesterol: fmt(food.cholesterol),
  };
}

function servingLabel(food: CustomFood): string {
  return `${food.servingQty} ${food.servingUnit}`;
}

export default function MyFoods({ foods, onSave, onDelete }: MyFoodsProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.servingQty || parseFloat(form.servingQty) <= 0) e.servingQty = 'Must be > 0';
    if (!form.calories || isNaN(parseFloat(form.calories))) e.calories = 'Required';
    if (!form.protein || isNaN(parseFloat(form.protein))) e.protein = 'Required';
    if (!form.totalFat || isNaN(parseFloat(form.totalFat))) e.totalFat = 'Required';
    if (!form.carbohydrates || isNaN(parseFloat(form.carbohydrates))) e.carbohydrates = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOpenAdd = () => {
    setForm(emptyForm());
    setEditingId(null);
    setErrors({});
    setShowForm(true);
  };

  const handleOpenEdit = (food: CustomFood) => {
    setForm(foodToForm(food));
    setEditingId(food.id);
    setErrors({});
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      await onSave(formToCustomFood(form, editingId ?? undefined));
      setShowForm(false);
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
    } finally {
      setDeletingId(null);
    }
  };

  const setField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const servingQty = parseFloat(form.servingQty) || 1;
  const servingGrams = convertToGrams(servingQty, form.servingUnit);

  return (
    <div className="p-4 space-y-4 max-w-lg mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Foods</h2>
        {!showForm && (
          <button
            onClick={handleOpenAdd}
            className="bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors"
          >
            + Add Food
          </button>
        )}
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400">
        Save your frequently-eaten foods here. They'll show up first (with a{' '}
        <span className="inline-block text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded px-1.5 py-0.5 font-medium">
          mine
        </span>{' '}
        badge) whenever you search.
      </p>

      {/* Add / Edit form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-4"
        >
          <h3 className="font-semibold text-gray-900 dark:text-white">
            {editingId ? 'Edit Food' : 'Add Food to My Library'}
          </h3>

          {/* Name + Brand */}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Food Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g. Nurri Protein Shake"
                className={`w-full rounded-lg border ${errors.name ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500`}
              />
              {errors.name && <p className="text-xs text-red-500 mt-0.5">{errors.name}</p>}
            </div>

            <div className="col-span-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                Brand <span className="text-gray-400">(optional)</span>
              </label>
              <input
                type="text"
                value={form.brand}
                onChange={(e) => setField('brand', e.target.value)}
                placeholder="e.g. Nurri Nutrition"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>

          {/* Serving size with unit picker */}
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
              Serving size <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="0.01"
                step="any"
                value={form.servingQty}
                onChange={(e) => setField('servingQty', e.target.value)}
                placeholder="1"
                className={`w-24 rounded-lg border ${errors.servingQty ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500`}
              />
              <select
                value={form.servingUnit}
                onChange={(e) => setField('servingUnit', e.target.value)}
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                {SERVING_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
            {errors.servingQty && (
              <p className="text-xs text-red-500 mt-0.5">{errors.servingQty}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Enter nutrition values below for{' '}
              <strong>{servingQty} {form.servingUnit}</strong>
              {form.servingUnit !== 'g' && !COUNT_UNITS.includes(form.servingUnit) && (
                <span className="text-gray-400"> (≈ {servingGrams.toFixed(1)}g)</span>
              )}
            </p>
          </div>

          {/* Macros — required */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Per {servingQty} {form.servingUnit} — required
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: 'calories', label: 'Calories', unit: 'kcal' },
                  { key: 'protein', label: 'Protein', unit: 'g' },
                  { key: 'totalFat', label: 'Total Fat', unit: 'g' },
                  { key: 'carbohydrates', label: 'Carbohydrates', unit: 'g' },
                ] as { key: keyof FormState; label: string; unit: string }[]
              ).map(({ key, label, unit }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    {label} ({unit}) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    placeholder="0"
                    className={`w-full rounded-lg border ${errors[key] ? 'border-red-400' : 'border-gray-300 dark:border-gray-600'} bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500`}
                  />
                  {errors[key] && (
                    <p className="text-xs text-red-500 mt-0.5">{errors[key]}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Optional extras */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
              Optional
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: 'saturatedFat', label: 'Sat. Fat', unit: 'g' },
                  { key: 'fiber', label: 'Fiber', unit: 'g' },
                  { key: 'sugar', label: 'Sugar', unit: 'g' },
                  { key: 'sodium', label: 'Sodium', unit: 'mg' },
                  { key: 'cholesterol', label: 'Cholesterol', unit: 'mg' },
                ] as { key: keyof FormState; label: string; unit: string }[]
              ).map(({ key, label, unit }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                    {label} ({unit})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={form[key]}
                    onChange={(e) => setField(key, e.target.value)}
                    placeholder="—"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-semibold rounded-lg py-2 text-sm transition-colors"
            >
              {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add to My Foods'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 font-semibold rounded-lg py-2 text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Food list */}
      {foods.length === 0 && !showForm ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-8 text-center">
          <p className="text-gray-400 dark:text-gray-500 text-sm mb-3">
            No custom foods saved yet.
          </p>
          <button
            onClick={handleOpenAdd}
            className="bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg px-4 py-2 text-sm transition-colors"
          >
            + Add Your First Food
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {foods.map((food) => {
            const grams = food.servingGrams;
            const factor = grams / 100;
            return (
              <div
                key={food.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 px-4 py-3 flex items-start gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-gray-900 dark:text-white text-sm">
                      {food.name}
                    </span>
                    {food.brand && (
                      <span className="text-xs text-gray-400">{food.brand}</span>
                    )}
                    <span className="text-xs bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 rounded px-1.5 py-0.5 font-medium">
                      mine
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Per {servingLabel(food)} —{' '}
                    <span className="font-medium text-gray-700 dark:text-gray-300">
                      {Math.round(food.calories * factor)} kcal
                    </span>
                    {' · '}P: {(food.protein * factor).toFixed(1)}g
                    {' · '}F: {(food.totalFat * factor).toFixed(1)}g
                    {' · '}C: {(food.carbohydrates * factor).toFixed(1)}g
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(food)}
                    className="text-xs text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(food.id)}
                    disabled={deletingId === food.id}
                    className="text-xs text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    {deletingId === food.id ? '...' : 'Delete'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
