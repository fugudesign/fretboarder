import { Dispatch, SetStateAction, useEffect, useState } from 'react';

const read = <T>(key: string, fallback: T | (() => T)): T => {
  try {
    const item = localStorage.getItem(key);
    if (item !== null) return JSON.parse(item) as T;
  } catch {
    // valeur illisible : on repart du défaut
  }
  return fallback instanceof Function ? fallback() : fallback;
};

/** useState persisté en localStorage sous une clé fixe. */
export function useStorage<T>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => read(key, initialValue));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // stockage plein ou indisponible (navigation privée) : l'état reste en mémoire
    }
  }, [key, value]);

  return [value, setValue] as [T, Dispatch<SetStateAction<T>>];
}
