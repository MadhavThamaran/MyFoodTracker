import { useState, useEffect, useRef } from 'react';
import type { Goals } from '../../types';

interface SettingsProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  getGoals: () => Promise<Goals>;
  saveGoals: (goals: Goals) => Promise<void>;
  exportAllData: () => Promise<string>;
  importData: (json: string) => Promise<void>;
}

export default function Settings({
  darkMode,
  onToggleDarkMode,
  getGoals,
  saveGoals,
  exportAllData,
  importData,
}: SettingsProps) {
  const [goals, setGoals] = useState<Goals>({
    calories: 2000,
    protein: 150,
    fat: 65,
    carbs: 250,
    fiber: 25,
  });
  const [saved, setSaved] = useState(false);
  const [importMsg, setImportMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getGoals().then(setGoals);
  }, [getGoals]);

  const handleSaveGoals = async () => {
    await saveGoals(goals);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = async () => {
    const json = await exportAllData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nutrilog-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importData(text);
      setImportMsg('Data imported successfully!');
    } catch {
      setImportMsg('Import failed. Please check the file format.');
    }
    setTimeout(() => setImportMsg(''), 3000);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="p-4 space-y-6 max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Settings</h2>

      {/* Goals */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Daily Goals</h3>

        {(
          [
            { key: 'calories' as keyof Goals, label: 'Calories', unit: 'kcal', min: 500, max: 10000 },
            { key: 'protein' as keyof Goals, label: 'Protein', unit: 'g', min: 0, max: 500 },
            { key: 'fat' as keyof Goals, label: 'Fat', unit: 'g', min: 0, max: 500 },
            { key: 'carbs' as keyof Goals, label: 'Carbohydrates', unit: 'g', min: 0, max: 1000 },
            { key: 'fiber' as keyof Goals, label: 'Fiber', unit: 'g', min: 0, max: 100 },
          ] as { key: keyof Goals; label: string; unit: string; min: number; max: number }[]
        ).map(({ key, label, unit, min, max }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              {label} ({unit})
            </label>
            <input
              type="number"
              min={min}
              max={max}
              value={goals[key] ?? ''}
              onChange={(e) =>
                setGoals((prev) => ({ ...prev, [key]: parseFloat(e.target.value) || 0 }))
              }
              className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        ))}

        <button
          onClick={handleSaveGoals}
          className="w-full bg-brand-500 hover:bg-brand-600 text-white font-semibold rounded-lg py-2 transition-colors"
        >
          {saved ? 'Saved!' : 'Save Goals'}
        </button>
      </div>

      {/* Appearance */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Appearance</h3>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-700 dark:text-gray-300">Dark Mode</span>
          <button
            onClick={onToggleDarkMode}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              darkMode ? 'bg-brand-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                darkMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 space-y-3">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Data</h3>
        <button
          onClick={handleExport}
          className="w-full border border-brand-500 text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-gray-700 font-semibold rounded-lg py-2 transition-colors"
        >
          Export Data (JSON)
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-semibold rounded-lg py-2 transition-colors"
        >
          Import Data (JSON)
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
        {importMsg && (
          <p className={`text-sm text-center ${importMsg.includes('success') ? 'text-green-600' : 'text-red-500'}`}>
            {importMsg}
          </p>
        )}
      </div>

      <div className="text-center text-xs text-gray-400 dark:text-gray-500 pb-4">
        NutriLog v0.0.1 — Data stored locally in your browser
      </div>
    </div>
  );
}
