import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer,
} from 'recharts';
import type { DayLog } from '../../types';

interface WeeklyAveragesProps {
  getDayLog: (date: string) => Promise<DayLog>;
}

function getAllFoodItems(log: DayLog) {
  return [
    ...log.meals.breakfast,
    ...log.meals.lunch,
    ...log.meals.dinner,
    ...log.meals.snacks,
  ];
}

function getWeekDates(weeksAgo: number): string[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const startOfThisWeek = new Date(today);
  startOfThisWeek.setDate(today.getDate() - dayOfWeek);

  const start = new Date(startOfThisWeek);
  start.setDate(start.getDate() - weeksAgo * 7);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d.toISOString().split('T')[0];
  });
}

export default function WeeklyAverages({ getDayLog }: WeeklyAveragesProps) {
  const [data, setData] = useState<{ week: string; calories: number; protein: number; fat: number; carbs: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const weeks = [3, 2, 1, 0];
    setLoading(true);
    Promise.all(
      weeks.map(async (weeksAgo) => {
        const dates = getWeekDates(weeksAgo);
        const logs = await Promise.all(dates.map((d) => getDayLog(d)));
        const totals = logs.reduce(
          (acc, log) => {
            const items = getAllFoodItems(log);
            return {
              calories: acc.calories + items.reduce((s, it) => s + it.calories, 0),
              protein: acc.protein + items.reduce((s, it) => s + it.protein, 0),
              fat: acc.fat + items.reduce((s, it) => s + it.totalFat, 0),
              carbs: acc.carbs + items.reduce((s, it) => s + it.carbohydrates, 0),
            };
          },
          { calories: 0, protein: 0, fat: 0, carbs: 0 }
        );
        const daysWithData = logs.filter(
          (log) => getAllFoodItems(log).length > 0
        ).length || 1;

        const label = weeksAgo === 0
          ? 'This Wk'
          : weeksAgo === 1
          ? 'Last Wk'
          : `${weeksAgo}w ago`;

        return {
          week: label,
          calories: Math.round(totals.calories / daysWithData),
          protein: Math.round(totals.protein / daysWithData),
          fat: Math.round(totals.fat / daysWithData),
          carbs: Math.round(totals.carbs / daysWithData),
        };
      })
    ).then((results) => {
      setData(results);
      setLoading(false);
    });
  }, [getDayLog]);

  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: { name: string; value: number; color: string }[];
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-xs shadow">
          <p className="font-semibold text-gray-800 dark:text-gray-200 mb-1">{label}</p>
          {payload.map((p) => (
            <p key={p.name} style={{ color: p.color }}>
              {p.name}: {p.value}{p.name === 'Calories' ? ' kcal' : 'g'} /day avg
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Weekly Averages</h3>
      <p className="text-xs text-gray-400 mb-3">Daily averages per week (days with data only)</p>
      {loading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="week" tick={{ fontSize: 11 }} stroke="#9ca3af" />
            <YAxis tick={{ fontSize: 10 }} stroke="#9ca3af" width={35} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span className="text-xs">{value}</span>} />
            <Bar dataKey="protein" name="Protein" fill="#3b82f6" radius={[3, 3, 0, 0]} />
            <Bar dataKey="fat" name="Fat" fill="#eab308" radius={[3, 3, 0, 0]} />
            <Bar dataKey="carbs" name="Carbs" fill="#f97316" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
      <p className="text-xs text-gray-400 mt-2 text-center">
        * Calorie bars omitted for scale — see Calorie Trend chart above
      </p>
    </div>
  );
}
