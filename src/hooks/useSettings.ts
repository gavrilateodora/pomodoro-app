"use client";

import { useCallback, useEffect, useState } from "react";
import type { Settings } from "@/types/focus";

export const SETTINGS_KEY = "focus-trace:settings";

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 20,
  sessionsUntilLongBreak: 4,
  autoStartBreak: false,
  autoStartFocus: false,
  dailyGoal: 4,
};

function parseSettings(raw: unknown): Settings {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const s: Settings = { ...DEFAULT_SETTINGS };

  if (typeof r.focusDuration === "number") s.focusDuration = Math.min(90, Math.max(5, Math.round(r.focusDuration)));
  if (typeof r.shortBreakDuration === "number") s.shortBreakDuration = Math.min(30, Math.max(1, Math.round(r.shortBreakDuration)));
  if (typeof r.longBreakDuration === "number") s.longBreakDuration = Math.min(60, Math.max(5, Math.round(r.longBreakDuration)));
  if (typeof r.sessionsUntilLongBreak === "number") s.sessionsUntilLongBreak = Math.min(8, Math.max(2, Math.round(r.sessionsUntilLongBreak)));
  if (typeof r.autoStartBreak === "boolean") s.autoStartBreak = r.autoStartBreak;
  if (typeof r.autoStartFocus === "boolean") s.autoStartFocus = r.autoStartFocus;
  if (typeof r.dailyGoal === "number") s.dailyGoal = Math.min(20, Math.max(1, Math.round(r.dailyGoal)));

  s.longBreakDuration = Math.max(s.longBreakDuration, s.shortBreakDuration);
  return s;
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      try {
        setSettings(parseSettings(JSON.parse(stored)));
        return;
      } catch { /* fall through to migration */ }
    }
    // Migrate dailyGoal from the old standalone key
    const oldGoal = localStorage.getItem("dailyGoal");
    if (oldGoal !== null) {
      const parsed = parseInt(oldGoal, 10);
      if (!isNaN(parsed) && parsed >= 1 && parsed <= 20) {
        setSettings(prev => ({ ...prev, dailyGoal: parsed }));
      }
    }
  }, []);

  const updateSetting = useCallback(<K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings(prev => {
      const next = { ...prev, [key]: value };
      if (key === "shortBreakDuration" && typeof value === "number") {
        next.longBreakDuration = Math.max(next.longBreakDuration, value);
      }
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { settings, updateSetting };
}
