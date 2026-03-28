import { useState, useCallback } from 'react';
import type { CustomFood } from '../types';

export type SearchResult = { source: 'custom'; food: CustomFood };

export function useNutritionDB(customFoods: CustomFood[] = []) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error] = useState<string | null>(null);

  const search = useCallback(
    (query: string) => {
      if (!query.trim()) {
        setResults([]);
        return;
      }
      const q = query.toLowerCase().trim();
      const matches = customFoods
        .filter(
          (f) =>
            f.name.toLowerCase().includes(q) ||
            (f.brand && f.brand.toLowerCase().includes(q))
        )
        .map((food): SearchResult => ({ source: 'custom', food }));
      setResults(matches);
    },
    [customFoods]
  );

  return { results, loading: false, error, search };
}
