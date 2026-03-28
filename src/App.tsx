import { useState, useEffect, useCallback } from 'react';
import type { DayLog, FoodItem, Goals, MealType, CustomFood } from './types';
import { useFoodLog } from './hooks/useFoodLog';
import Navbar from './components/Layout/Navbar';
import SettingsPage from './components/Layout/Settings';
import MealSection from './components/MealSection';
import NutritionSummary from './components/NutritionSummary';
import GoalProgress from './components/GoalProgress';
import CalendarView from './components/CalendarView';
import MyFoods from './components/MyFoods';
import CalorieTrend from './components/Charts/CalorieTrend';
import ProteinTrend from './components/Charts/ProteinTrend';
import MacroPieChart from './components/Charts/MacroPieChart';
import WeeklyAverages from './components/Charts/WeeklyAverages';
import StreakTracker from './components/Charts/StreakTracker';
import MicronutrientReport from './components/Charts/MicronutrientReport';

type Tab = 'today' | 'history' | 'trends' | 'myfoods' | 'settings';
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

function formatDisplayDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function offsetDate(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function emptyDayLog(date: string): DayLog {
  return {
    date,
    meals: { breakfast: [], lunch: [], dinner: [], snacks: [] },
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [darkMode, setDarkMode] = useState(() => {
    const stored = localStorage.getItem('nutrilog-dark');
    return stored === null ? true : stored === 'true';
  });

  const today = new Date().toISOString().split('T')[0];
  const [currentDate, setCurrentDate] = useState(today);
  const [historyDate, setHistoryDate] = useState(today);
  const [dayLog, setDayLog] = useState<DayLog>(emptyDayLog(today));
  const [historyLog, setHistoryLog] = useState<DayLog>(emptyDayLog(today));
  const [goals, setGoals] = useState<Goals>({
    calories: 2000,
    protein: 150,
    fat: 65,
    carbs: 250,
    fiber: 25,
  });
  const [loggedDates, setLoggedDates] = useState<string[]>([]);
  const [customFoods, setCustomFoods] = useState<CustomFood[]>([]);

  const {
    getDayLog,
    addFoodItem,
    removeFoodItem,
    getAllDates,
    getGoals,
    saveGoals,
    exportAllData,
    importData,
    getCustomFoods,
    saveCustomFood,
    deleteCustomFood,
  } = useFoodLog();

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('nutrilog-dark', String(darkMode));
  }, [darkMode]);

  // Load goals
  useEffect(() => {
    getGoals().then(setGoals);
  }, [getGoals]);

  // Load custom foods
  const refreshCustomFoods = useCallback(() => {
    getCustomFoods().then(setCustomFoods);
  }, [getCustomFoods]);

  useEffect(() => {
    refreshCustomFoods();
  }, [refreshCustomFoods]);

  // Load logged dates for calendar
  const refreshLoggedDates = useCallback(() => {
    getAllDates().then(setLoggedDates);
  }, [getAllDates]);

  useEffect(() => {
    refreshLoggedDates();
  }, [refreshLoggedDates]);

  // Load today's log
  useEffect(() => {
    getDayLog(currentDate).then(setDayLog);
  }, [currentDate, getDayLog]);

  // Load history log
  useEffect(() => {
    getDayLog(historyDate).then(setHistoryLog);
  }, [historyDate, getDayLog]);

  const handleAddItem = useCallback(
    async (meal: MealType, item: FoodItem) => {
      await addFoodItem(currentDate, meal, item);
      const updated = await getDayLog(currentDate);
      setDayLog(updated);
      refreshLoggedDates();
    },
    [currentDate, addFoodItem, getDayLog, refreshLoggedDates]
  );

  const handleRemoveItem = useCallback(
    async (meal: MealType, itemId: string) => {
      await removeFoodItem(currentDate, meal, itemId);
      const updated = await getDayLog(currentDate);
      setDayLog(updated);
      refreshLoggedDates();
    },
    [currentDate, removeFoodItem, getDayLog, refreshLoggedDates]
  );

  const handleHistoryAddItem = useCallback(
    async (meal: MealType, item: FoodItem) => {
      await addFoodItem(historyDate, meal, item);
      const updated = await getDayLog(historyDate);
      setHistoryLog(updated);
      refreshLoggedDates();
    },
    [historyDate, addFoodItem, getDayLog, refreshLoggedDates]
  );

  const handleHistoryRemoveItem = useCallback(
    async (meal: MealType, itemId: string) => {
      await removeFoodItem(historyDate, meal, itemId);
      const updated = await getDayLog(historyDate);
      setHistoryLog(updated);
      refreshLoggedDates();
    },
    [historyDate, removeFoodItem, getDayLog, refreshLoggedDates]
  );

  const handleSaveGoals = useCallback(
    async (g: Goals) => {
      await saveGoals(g);
      setGoals(g);
    },
    [saveGoals]
  );

  const handleSaveCustomFood = useCallback(
    async (food: CustomFood) => {
      await saveCustomFood(food);
      refreshCustomFoods();
    },
    [saveCustomFood, refreshCustomFoods]
  );

  const handleDeleteCustomFood = useCallback(
    async (id: string) => {
      await deleteCustomFood(id);
      refreshCustomFoods();
    },
    [deleteCustomFood, refreshCustomFoods]
  );

  const handleImportData = useCallback(
    async (json: string) => {
      await importData(json);
      const updatedLog = await getDayLog(currentDate);
      setDayLog(updatedLog);
      const updatedGoals = await getGoals();
      setGoals(updatedGoals);
      refreshLoggedDates();
      refreshCustomFoods();
    },
    [importData, getDayLog, currentDate, getGoals, refreshLoggedDates, refreshCustomFoods]
  );

  const isToday = currentDate === today;

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 transition-colors dark">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main content offset by sidebar width */}
      <main className="ml-52 min-h-screen">
        <div className="max-w-5xl mx-auto px-8 py-8">

          {/* TODAY TAB */}
          {activeTab === 'today' && (
            <div className="space-y-6">
              {/* Date Header */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setCurrentDate(offsetDate(currentDate, -1))}
                  className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-white"
                >
                  ◀
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-white">
                    {isToday ? 'Today' : formatDisplayDate(currentDate)}
                  </h1>
                  {isToday && (
                    <p className="text-sm text-gray-400">{formatDisplayDate(today)}</p>
                  )}
                </div>
                <button
                  onClick={() => {
                    const next = offsetDate(currentDate, 1);
                    if (next <= today) setCurrentDate(next);
                  }}
                  disabled={currentDate >= today}
                  className="p-2 rounded-lg hover:bg-gray-800 transition-colors text-gray-400 hover:text-white disabled:opacity-30"
                >
                  ▶
                </button>
              </div>

              {/* Goal Progress */}
              <GoalProgress dayLog={dayLog} goals={goals} />

              {/* Meals grid — 2 columns on wide screens */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {MEAL_TYPES.map((meal) => (
                  <MealSection
                    key={meal}
                    mealType={meal}
                    items={dayLog.meals[meal]}
                    date={currentDate}
                    onAddItem={handleAddItem}
                    onRemoveItem={handleRemoveItem}
                    customFoods={customFoods}
                  />
                ))}
              </div>

              {/* Nutrition Summary */}
              <NutritionSummary dayLog={dayLog} goals={goals} />
            </div>
          )}

          {/* HISTORY TAB */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white">History</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <CalendarView
                  loggedDates={loggedDates}
                  selectedDate={historyDate}
                  onSelectDate={setHistoryDate}
                />
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-300">
                    {historyDate === today ? "Today's Log" : formatDisplayDate(historyDate)}
                  </h3>
                  {MEAL_TYPES.map((meal) => (
                    <MealSection
                      key={meal}
                      mealType={meal}
                      items={historyLog.meals[meal]}
                      date={historyDate}
                      onAddItem={handleHistoryAddItem}
                      onRemoveItem={handleHistoryRemoveItem}
                      customFoods={customFoods}
                    />
                  ))}
                  <NutritionSummary dayLog={historyLog} goals={goals} />
                </div>
              </div>
            </div>
          )}

          {/* TRENDS TAB */}
          {activeTab === 'trends' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-white">Trends</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <CalorieTrend getAllDates={getAllDates} getDayLog={getDayLog} goals={goals} />
                <ProteinTrend getAllDates={getAllDates} getDayLog={getDayLog} goals={goals} />
                <MacroPieChart getAllDates={getAllDates} getDayLog={getDayLog} />
                <WeeklyAverages getDayLog={getDayLog} />
                <StreakTracker getAllDates={getAllDates} getDayLog={getDayLog} goals={goals} />
                <MicronutrientReport getDayLog={getDayLog} />
              </div>
            </div>
          )}

          {/* MY FOODS TAB */}
          {activeTab === 'myfoods' && (
            <MyFoods
              foods={customFoods}
              onSave={handleSaveCustomFood}
              onDelete={handleDeleteCustomFood}
            />
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <SettingsPage
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((v) => !v)}
              getGoals={getGoals}
              saveGoals={handleSaveGoals}
              exportAllData={exportAllData}
              importData={handleImportData}
            />
          )}

        </div>
      </main>
    </div>
  );
}
