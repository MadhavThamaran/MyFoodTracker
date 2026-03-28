import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ReferenceLine, ResponsiveContainer, Legend,
} from 'recharts';
import type { DayLog, Goals } from '../../types';

interface ProteinTrendProps {
  getAllDates: () => Promise<string[]>;
  getDayLog: (date: string) => Promise<DayLog>;
  goals: Goals;
}

type Period = 7 | 14 | 30 | 90;

function getPastDates(days: number): string[] {
  return Array.from({ length: days }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (days - 1 - i));
    return d.toISOString().split('T')[0];
  });
}

function getAllFoodItems(log: DayLog) {
  return [
    ...log.meals.breakfast,
    ...log.meals.lunch,
    ...log.meals.dinner,
    ...log.meals.snacks,
  ];
}

export default function ProteinTrend({ getDayLog, goals }: ProteinTrendProps) {
  const [period, setPeriod] = useState<Period>(7);
  const [data, setData] = useState<{ date: string; protein: number; label: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dates = getPastDates(period);
    setLoading(true);
    Promise.all(dates.map((d) => getDayLog(d))).then((logs) => {
      setData(
        logs.map((log, i) => {
          const items = getAllFoodItems(log);
          const protein = items.reduce((s, it) => s + it.protein, 0);
          const d = new Date(dates[i]);
          return {
            date: dates[i],
            protein: parseFloat(protein.toFixed(1)),
            label: `${d.getMonth() + 1}/${d.getDate()}`,
          };
        })
      );
      setLoading(false);
    });
  }, [period, getDayLog]);

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-xs shadow">
          <p className="font-semibold text-gray-800 dark:text-gray-200">{label}</p>
          <p className="text-blue-500">{payload[0].value}g protein</p>
          <p className="text-gray-400">Goal: {goals.protein}g</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Protein Trend</h3>
        <div className="flex gap-1">
          {([7, 14, 30, 90] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`text-xs px-2 py-1 rounded-lg transition-colors ${
                period === p
                  ? 'bg-brand-500 text-white'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {p}d
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="label" tick={{ fontSize: 10 }} stroke="#9ca3af" />
            <YAxis tick={{ fontSize: 10 }} stroke="#9ca3af" width={40} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={() => <span className="text-xs">Protein (g)</span>} />
            <ReferenceLine y={goals.protein} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Goal', position: 'right', fontSize: 10, fill: '#22c55e' }} />
            <Line
              type="monotone"
              dataKey="protein"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', r: 3 }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
