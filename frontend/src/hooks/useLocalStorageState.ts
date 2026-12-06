import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function useLocalStorageState<T>(
  storageKey: string,
  fallbackValue: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? (JSON.parse(raw) as T) : fallbackValue;
    } catch (err) {
      console.warn(`Failed to read "${storageKey}" from localStorage:`, err);
      return fallbackValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (err) {
      console.warn(`Failed to persist "${storageKey}" to localStorage:`, err);
    }
  }, [storageKey, value]);

  return [value, setValue];
}
