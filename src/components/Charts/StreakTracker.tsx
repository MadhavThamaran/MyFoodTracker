import { useEffect, useState } from 'react';
import type { DayLog, Goals } from '../../types';

interface StreakTrackerProps {
  getAllDates: () => Promise<string[]>;
  getDayLog: (date: string) => Promise<DayLog>;
  goals: Goals;
}

function getAllFoodItems(log: DayLog) {
  return [
    ...log.meals.breakfast,
    ...log.meals.lunch,
    ...log.meals.dinner,
    ...log.meals.snacks,
  ];
}

function subtractDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

type DayStatus = 'met' | 'partial' | 'missed' | 'future' | 'empty';

export default function StreakTracker({ getAllDates, getDayLog, goals }: StreakTrackerProps) {
  const [streak, setStreak] = useState(0);
  const [recentDays, setRecentDays] = useState<{ date: string; status: DayStatus; label: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const last30 = Array.from({ length: 30 }, (_, i) => subtractDays(today, 29 - i));

    setLoading(true);
    Promise.all(last30.map((d) => getDayLog(d))).then((logs) => {
      const dayStatuses = logs.map((log, i) => {
        const date = last30[i];
        const items = getAllFoodItems(log);
        if (items.length === 0) {
          return { date, status: 'empty' as DayStatus };
        }
        const totalCal = items.reduce((s, it) => s + it.calories, 0);
        const totalProtein = items.reduce((s, it) => s + it.protein, 0);
        const calMet = totalCal >= goals.calories * 0.8 && totalCal <= goals.calories * 1.2;
        const proteinMet = totalProtein >= goals.protein * 0.9;
        if (calMet && proteinMet) return { date, status: 'met' as DayStatus };
        if (calMet || proteinMet) return { date, status: 'partial' as DayStatus };
        return { date, status: 'missed' as DayStatus };
      });

      // Calculate streak (consecutive days from today going backwards that are 'met' or 'partial')
      let s = 0;
      for (let i = dayStatuses.length - 1; i >= 0; i--) {
        if (dayStatuses[i].status === 'met' || dayStatuses[i].status === 'partial') {
          s++;
        } else if (dayStatuses[i].status === 'empty') {
          // Don't break streak on empty days (user might not have logged yet)
          if (dayStatuses[i].date < today) break;
        } else {
          break;
        }
      }
      setStreak(s);

      // Show last 21 days for heatmap
      const last21 = dayStatuses.slice(-21).map((d) => ({
        ...d,
        label: new Date(d.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      }));
      setRecentDays(last21);
      setLoading(false);
    });
  }, [getDayLog, getAllDates, goals]);

  const STATUS_COLORS: Record<DayStatus, string> = {
    met: 'bg-brand-500',
    partial: 'bg-yellow-400',
    missed: 'bg-red-300 dark:bg-red-700',
    future: 'bg-gray-100 dark:bg-gray-700',
    empty: 'bg-gray-200 dark:bg-gray-700',
  };

  const STATUS_LABELS: Record<DayStatus, string> = {
    met: 'Goals met',
    partial: 'Partial',
    missed: 'Missed',
    future: 'Future',
    empty: 'No data',
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Streak Tracker</h3>

      {loading ? (
        <div className="h-24 flex items-center justify-center text-gray-400 text-sm">Loading...</div>
      ) : (
        <>
          {/* Streak Display */}
          <div className="flex items-center justify-center gap-4 mb-4 p-4 bg-gray-50 dark:bg-gray-700/30 rounded-xl">
            <div className="text-center">
              <p className="text-5xl font-bold text-brand-500">{streak}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">day streak 🔥</p>
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500 dark:text-gray-400">Meeting goals:</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">• Calories ±20% of {goals.calories}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">• Protein ≥90% of {goals.protein}g</p>
            </div>
          </div>

          {/* Heatmap */}
          <div>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">Last 21 days</p>
            <div className="grid grid-cols-7 gap-1">
              {recentDays.map((d) => (
                <div
                  key={d.date}
                  title={`${d.label}: ${STATUS_LABELS[d.status]}`}
                  className={`h-7 rounded-md ${STATUS_COLORS[d.status]} cursor-default`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-brand-500 inline-block" />
                <span>Met</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-yellow-400 inline-block" />
                <span>Partial</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-red-300 dark:bg-red-700 inline-block" />
                <span>Missed</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="w-3 h-3 rounded bg-gray-200 dark:bg-gray-700 inline-block" />
                <span>Empty</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
