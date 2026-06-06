"use client";

import { useState, useEffect, useCallback } from "react";

export type Theme = "dark" | "light" | "sepia";

const THEMES: Theme[] = ["dark", "light", "sepia"];

function isValidTheme(value: string | null): value is Theme {
  return THEMES.includes(value as Theme);
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const initial = isValidTheme(stored) ? stored : "dark";
    setThemeState(initial);
  }, []);

  const setTheme = useCallback((next: Theme) => {
    setThemeState(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  }, []);

  return { theme, setTheme, themes: THEMES };
}
