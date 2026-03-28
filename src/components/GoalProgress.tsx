import type { DayLog, Goals } from '../types';

interface GoalProgressProps {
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

interface ProgressRingProps {
  value: number;
  max: number;
  label: string;
  unit: string;
  color: string;
  size?: number;
}

function ProgressRing({ value, max, label, unit, color, size = 80 }: ProgressRingProps) {
  const radius = (size - 12) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);
  const over = value > max;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={6}
            className="text-gray-200 dark:text-gray-700"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={over ? '#ef4444' : color}
            strokeWidth={6}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-xs font-bold ${over ? 'text-red-500' : 'text-gray-800 dark:text-gray-200'}`}>
            {Math.round(value)}
          </span>
          <span className="text-xs text-gray-400 leading-none">{unit}</span>
        </div>
      </div>
      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 text-center">{label}</p>
      <p className="text-xs text-gray-400 dark:text-gray-500">/{max}</p>
    </div>
  );
}

export default function GoalProgress({ dayLog, goals }: GoalProgressProps) {
  const items = getAllItems(dayLog);

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories,
      protein: acc.protein + item.protein,
      fat: acc.fat + item.totalFat,
      carbs: acc.carbs + item.carbohydrates,
      fiber: acc.fiber + (item.fiber ?? 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0, fiber: 0 }
  );

  const rings = [
    { key: 'calories', label: 'Calories', unit: 'kcal', value: totals.calories, goal: goals.calories, color: '#f97316' },
    { key: 'protein', label: 'Protein', unit: 'g', value: totals.protein, goal: goals.protein, color: '#3b82f6' },
    ...(goals.fat != null ? [{ key: 'fat', label: 'Fat', unit: 'g', value: totals.fat, goal: goals.fat!, color: '#eab308' }] : []),
    ...(goals.carbs != null ? [{ key: 'carbs', label: 'Carbs', unit: 'g', value: totals.carbs, goal: goals.carbs!, color: '#f97316' }] : []),
    ...(goals.fiber != null ? [{ key: 'fiber', label: 'Fiber', unit: 'g', value: totals.fiber, goal: goals.fiber!, color: '#22c55e' }] : []),
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Goal Progress</h3>
      <div className="flex justify-around flex-wrap gap-4">
        {rings.map(({ key, label, unit, value, goal, color }) => (
          <ProgressRing
            key={key}
            value={value}
            max={goal}
            label={label}
            unit={unit}
            color={color}
            size={80}
          />
        ))}
      </div>
    </div>
  );
}
