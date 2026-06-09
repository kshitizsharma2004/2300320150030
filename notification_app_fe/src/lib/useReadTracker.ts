"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "campus_read_ids";

export function useReadTracker() {
  const [readSet, setReadSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) setReadSet(new Set(JSON.parse(stored)));
    } catch {
      // ignore parse errors
    }
  }, []);

  const markRead = useCallback((ids: string[]) => {
    setReadSet((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
      } catch {
        // storage may be unavailable
      }
      return next;
    });
  }, []);

  const isRead = useCallback((id: string) => readSet.has(id), [readSet]);

  return { isRead, markRead };
}
