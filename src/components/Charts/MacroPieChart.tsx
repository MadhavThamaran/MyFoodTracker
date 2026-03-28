import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { DayLog } from '../../types';

interface MacroPieChartProps {
  getAllDates: () => Promise<string[]>;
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

const COLORS = {
  Protein: '#3b82f6',
  Fat: '#eab308',
  Carbs: '#f97316',
};

export default function MacroPieChart({ getDayLog }: MacroPieChartProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [data, setData] = useState<{ name: string; value: number; grams: number; color: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDayLog(selectedDate).then((log) => {
      const items = getAllFoodItems(log);
      const totals = items.reduce(
        (acc, it) => ({
          protein: acc.protein + it.protein,
          fat: acc.fat + it.totalFat,
          carbs: acc.carbs + it.carbohydrates,
        }),
        { protein: 0, fat: 0, carbs: 0 }
      );
      setData([
        { name: 'Protein', value: totals.protein * 4, grams: totals.protein, color: COLORS.Protein },
        { name: 'Fat', value: totals.fat * 9, grams: totals.fat, color: COLORS.Fat },
        { name: 'Carbs', value: totals.carbs * 4, grams: totals.carbs, color: COLORS.Carbs },
      ].filter((d) => d.value > 0));
      setLoading(false);
    });
  }, [selectedDate, getDayLog]);

  const totalCals = data.reduce((s, d) => s + d.value, 0);

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: { name: string; grams: number; value: number } }[] }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      const pct = totalCals > 0 ? Math.round((d.value / totalCals) * 100) : 0;
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-xs shadow">
          <p className="font-semibold text-gray-900 dark:text-white">{d.name}</p>
          <p className="text-gray-600 dark:text-gray-400">{d.grams.toFixed(1)}g</p>
          <p className="text-gray-600 dark:text-gray-400">{Math.round(d.value)} kcal ({pct}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Macro Distribution</h3>
        <input
          type="date"
          value={selectedDate}
          max={todayStr}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand-500"
        />
      </div>
      {loading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">No data for this date</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, i) => (
                <Cell key={`cell-${i}`} fill={entry.color} />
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
      )}
      {totalCals > 0 && (
        <p className="text-center text-xs text-gray-400 mt-1">{Math.round(totalCals)} total kcal from macros</p>
      )}
    </div>
  );
}
