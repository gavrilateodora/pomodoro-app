"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "dailyGoal";
const DEFAULT_GOAL = 4;

export function useDailyGoal(completedToday: number) {
  const [dailyGoal, setDailyGoalState] = useState(DEFAULT_GOAL);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored !== null) {
      const parsed = parseInt(stored, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 20) {
        setDailyGoalState(parsed);
      }
    }
  }, []);

  const setDailyGoal = useCallback((n: number) => {
    const clamped = Math.min(20, Math.max(1, Math.round(n)));
    setDailyGoalState(clamped);
    localStorage.setItem(STORAGE_KEY, String(clamped));
  }, []);

  const progress = Math.min(1, completedToday / dailyGoal);

  return { dailyGoal, setDailyGoal, progress };
}
