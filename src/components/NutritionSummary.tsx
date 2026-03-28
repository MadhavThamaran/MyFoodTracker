import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { DayLog, Goals } from '../types';

interface NutritionSummaryProps {
  dayLog: DayLog;
  goals: Goals;
}

function getAllItems(log: DayLog) {
  return [
    ...log.meals.breakfast,
    ...log.meals.lunch,
    ...log.meals.dinner,
    ...log.meals.snacks,
  ];
}

export default function NutritionSummary({ dayLog, goals }: NutritionSummaryProps) {
  const items = getAllItems(dayLog);

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      fat: acc.fat + item.totalFat,
      carbs: acc.carbs + item.carbohydrates,
      fiber: acc.fiber + (item.fiber ?? 0),
      sodium: acc.sodium + (item.sodium ?? 0),
      sugar: acc.sugar + (item.sugar ?? 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0, sodium: 0, sugar: 0 }
  );

  const proteinCals = totals.protein * 4;
  const fatCals = totals.fat * 9;
  const carbsCals = totals.carbs * 4;
  const totalMacroCals = proteinCals + fatCals + carbsCals;

  const pieData = [
    { name: 'Protein', value: proteinCals, color: '#3b82f6', grams: totals.protein },
    { name: 'Fat', value: fatCals, color: '#eab308', grams: totals.fat },
    { name: 'Carbs', value: carbsCals, color: '#f97316', grams: totals.carbs },
  ].filter((d) => d.value > 0);

  const progressItems = [
    { label: 'Calories', current: totals.calories, goal: goals.calories, unit: 'kcal', color: 'bg-orange-400' },
    { label: 'Protein', current: totals.protein, goal: goals.protein, unit: 'g', color: 'bg-blue-500' },
    ...(goals.fat != null ? [{ label: 'Fat', current: totals.fat, goal: goals.fat, unit: 'g', color: 'bg-yellow-400' }] : []),
    ...(goals.carbs != null ? [{ label: 'Carbs', current: totals.carbs, goal: goals.carbs, unit: 'g', color: 'bg-orange-500' }] : []),
    ...(goals.fiber != null ? [{ label: 'Fiber', current: totals.fiber, goal: goals.fiber, unit: 'g', color: 'bg-green-500' }] : []),
  ];

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: { name: string; grams: number; value: number } }[] }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      const pct = totalMacroCals > 0 ? Math.round((d.value / totalMacroCals) * 100) : 0;
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 text-xs shadow">
          <p className="font-semibold text-gray-900 dark:text-white">{d.name}</p>
          <p className="text-gray-600 dark:text-gray-400">{d.grams.toFixed(1)}g · {Math.round(d.value)} kcal · {pct}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 space-y-4">
      <h3 className="font-semibold text-gray-900 dark:text-white">Daily Summary</h3>

      {/* Totals Row */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Calories', value: Math.round(totals.calories), unit: 'kcal', color: 'text-orange-500' },
          { label: 'Protein', value: totals.protein.toFixed(1), unit: 'g', color: 'text-blue-500' },
          { label: 'Fat', value: totals.fat.toFixed(1), unit: 'g', color: 'text-yellow-500' },
          { label: 'Carbs', value: totals.carbs.toFixed(1), unit: 'g', color: 'text-orange-400' },
        ].map(({ label, value, unit, color }) => (
          <div key={label} className="text-center bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
            <p className={`text-lg font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{unit}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Macro Pie */}
      {pieData.length > 0 && (
        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Macro Distribution</p>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={2}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-gray-600 dark:text-gray-400">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Progress Bars */}
      <div className="space-y-2">
        {progressItems.map(({ label, current, goal, unit, color }) => {
          const pct = Math.min((current / goal) * 100, 100);
          const over = current > goal;
          return (
            <div key={label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-600 dark:text-gray-400">{label}</span>
                <span className={over ? 'text-red-500 font-medium' : 'text-gray-700 dark:text-gray-300'}>
                  {typeof current === 'number' ? (Number.isInteger(current) ? current : current.toFixed(1)) : current}/{goal} {unit}
                </span>
              </div>
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${over ? 'bg-red-400' : color}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
