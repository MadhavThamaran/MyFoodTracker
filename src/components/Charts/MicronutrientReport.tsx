import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import type { DayLog, NutrientData } from '../../types';
import { DAILY_VALUES, NUTRIENT_LABELS, NUTRIENT_UNITS } from '../../utils/dailyValues';

interface MicronutrientReportProps {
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

const MICRO_KEYS: (keyof NutrientData)[] = [
  'fiber', 'sodium', 'cholesterol',
  'vitaminA', 'vitaminC', 'vitaminD', 'vitaminE', 'vitaminK',
  'calcium', 'iron', 'magnesium', 'phosphorus', 'potassium',
  'zinc', 'selenium',
  'b1', 'b2', 'b3', 'b5', 'b6', 'b12', 'folate',
];

export default function MicronutrientReport({ getDayLog }: MicronutrientReportProps) {
  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [chartData, setChartData] = useState<{ name: string; pct: number; value: number; dv: number; unit: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getDayLog(selectedDate).then((log) => {
      const items = getAllFoodItems(log);
      const data = MICRO_KEYS
        .map((key) => {
          const dv = DAILY_VALUES[key];
          if (!dv) return null;
          const total = items.reduce((s, it) => s + ((it[key] as number) ?? 0), 0);
          const pct = Math.min(Math.round((total / dv) * 100), 200);
          return {
            name: NUTRIENT_LABELS[key] ?? String(key),
            pct,
            value: total,
            dv,
            unit: NUTRIENT_UNITS[key] ?? '',
          };
        })
        .filter((d): d is NonNullable<typeof d> => d !== null && d.value > 0);
      setChartData(data);
      setLoading(false);
    });
  }, [selectedDate, getDayLog]);

  const getColor = (pct: number) => {
    if (pct >= 80) return '#22c55e';
    if (pct >= 40) return '#eab308';
    return '#ef4444';
  };

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: { payload: { name: string; value: number; dv: number; unit: string; pct: number } }[];
  }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg p-2 text-xs shadow max-w-48">
          <p className="font-semibold text-gray-800 dark:text-gray-200">{d.name}</p>
          <p className="text-gray-600 dark:text-gray-400">{d.value.toFixed(1)} {d.unit}</p>
          <p className="text-gray-400">DV: {d.dv} {d.unit} ({d.pct}%)</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white">Micronutrient Report</h3>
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
      ) : chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
          No micronutrient data for this date
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(200, chartData.length * 26)}>
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 0, right: 30, bottom: 0, left: 100 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
            <XAxis
              type="number"
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 10 }}
              stroke="#9ca3af"
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 10 }}
              stroke="#9ca3af"
              width={95}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="pct" radius={[0, 4, 4, 0]} maxBarSize={16}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.pct)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}

      <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
        <div className="flex items-center gap-1">
          <span className="w-3 h-2 rounded bg-green-500 inline-block" />
          <span>≥80% DV</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-2 rounded bg-yellow-400 inline-block" />
          <span>40–79%</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-3 h-2 rounded bg-red-400 inline-block" />
          <span>&lt;40%</span>
        </div>
      </div>
    </div>
  );
}
