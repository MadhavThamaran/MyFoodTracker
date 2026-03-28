import { useState, useCallback } from 'react';
import { openDB, type DBSchema } from 'idb';
import type { DayLog, FoodItem, MealType, Goals, CustomFood } from '../types';

const DB_NAME = 'nutrilog-db';
const DB_VERSION = 2;

interface NutriLogDB extends DBSchema {
  days: {
    key: string;
    value: DayLog;
  };
  goals: {
    key: string;
    value: Goals & { id: string };
  };
  customFoods: {
    key: string;
    value: CustomFood;
  };
}

async function getDB() {
  return openDB<NutriLogDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore('days', { keyPath: 'date' });
        db.createObjectStore('goals', { keyPath: 'id' });
      }
      if (oldVersion < 2) {
        if (!db.objectStoreNames.contains('customFoods')) {
          db.createObjectStore('customFoods', { keyPath: 'id' });
        }
      }
    },
  });
}

const DEFAULT_GOALS: Goals = {
  calories: 2000,
  protein: 150,
  fat: 65,
  carbs: 250,
  fiber: 25,
};

function emptyDayLog(date: string): DayLog {
  return {
    date,
    meals: {
      breakfast: [],
      lunch: [],
      dinner: [],
      snacks: [],
    },
  };
}

export function useFoodLog() {
  const [loading, setLoading] = useState(false);

  const getDayLog = useCallback(async (date: string): Promise<DayLog> => {
    const db = await getDB();
    const log = await db.get('days', date);
    return log ?? emptyDayLog(date);
  }, []);

  const saveDayLog = useCallback(async (log: DayLog): Promise<void> => {
    const db = await getDB();
    await db.put('days', log);
  }, []);

  const addFoodItem = useCallback(
    async (date: string, meal: MealType, item: FoodItem): Promise<void> => {
      setLoading(true);
      try {
        const db = await getDB();
        const log = (await db.get('days', date)) ?? emptyDayLog(date);
        log.meals[meal] = [...log.meals[meal], item];
        await db.put('days', log);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const removeFoodItem = useCallback(
    async (date: string, meal: MealType, itemId: string): Promise<void> => {
      setLoading(true);
      try {
        const db = await getDB();
        const log = (await db.get('days', date)) ?? emptyDayLog(date);
        log.meals[meal] = log.meals[meal].filter((item: FoodItem) => item.id !== itemId);
        await db.put('days', log);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getAllDates = useCallback(async (): Promise<string[]> => {
    const db = await getDB();
    const keys = await db.getAllKeys('days');
    return keys.map(String).sort();
  }, []);

  const getGoals = useCallback(async (): Promise<Goals> => {
    const db = await getDB();
    const record = await db.get('goals', 'goals');
    if (record) {
      const { id: _id, ...goals } = record;
      return goals;
    }
    return DEFAULT_GOALS;
  }, []);

  const saveGoals = useCallback(async (goals: Goals): Promise<void> => {
    const db = await getDB();
    await db.put('goals', { id: 'goals', ...goals });
  }, []);

  const exportAllData = useCallback(async (): Promise<string> => {
    const db = await getDB();
    const days = await db.getAll('days');
    const goalsRecord = await db.get('goals', 'goals');
    const customFoods = await db.getAll('customFoods');
    return JSON.stringify({ days, goals: goalsRecord, customFoods }, null, 2);
  }, []);

  const importData = useCallback(async (json: string): Promise<void> => {
    const data = JSON.parse(json) as {
      days?: DayLog[];
      goals?: Goals & { id?: string };
      customFoods?: CustomFood[];
    };
    const db = await getDB();
    const tx = db.transaction(['days', 'goals', 'customFoods'], 'readwrite');
    if (data.days) {
      for (const day of data.days) {
        await tx.objectStore('days').put(day);
      }
    }
    if (data.goals) {
      await tx.objectStore('goals').put({ id: 'goals', ...data.goals });
    }
    if (data.customFoods) {
      for (const food of data.customFoods) {
        await tx.objectStore('customFoods').put(food);
      }
    }
    await tx.done;
  }, []);

  const getCustomFoods = useCallback(async (): Promise<CustomFood[]> => {
    const db = await getDB();
    return db.getAll('customFoods');
  }, []);

  const saveCustomFood = useCallback(async (food: CustomFood): Promise<void> => {
    const db = await getDB();
    await db.put('customFoods', food);
  }, []);

  const deleteCustomFood = useCallback(async (id: string): Promise<void> => {
    const db = await getDB();
    await db.delete('customFoods', id);
  }, []);

  return {
    loading,
    getDayLog,
    saveDayLog,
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
  };
}
