import { get, set } from 'idb-keyval';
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
    let cancelled = false;
    void get<T>(storageKey)
      .then((idbVal) => {
        if (!cancelled && idbVal !== undefined && !localStorage.getItem(storageKey)) {
          setValue(idbVal);
        }
      })
      .catch((err) => {
        console.warn(`IndexedDB hydration skipped for "${storageKey}":`, err);
      });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch (err) {
      console.warn(`Failed to persist "${storageKey}" to localStorage:`, err);
    }
    void set(storageKey, value).catch((err) => {
      console.warn(`Failed to persist "${storageKey}" to IndexedDB:`, err);
    });
  }, [storageKey, value]);

  return [value, setValue];
}
