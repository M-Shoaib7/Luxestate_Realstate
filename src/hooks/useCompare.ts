'use client';
import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'luxestate_compare';
const MAX = 3;

export function useCompare() {
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setCompareIds(JSON.parse(stored));
    } catch {}
  }, []);

  const toggle = useCallback((id: string) => {
    setCompareIds(prev => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.filter(i => i !== id);
      } else if (prev.length < MAX) {
        next = [...prev, id];
      } else {
        return prev;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setCompareIds(prev => {
      const next = prev.filter(i => i !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setCompareIds([]);
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  }, []);

  const isInCompare = useCallback((id: string) => compareIds.includes(id), [compareIds]);
  const canAdd = compareIds.length < MAX;

  return { compareIds, toggle, remove, clear, isInCompare, canAdd, count: compareIds.length };
}
