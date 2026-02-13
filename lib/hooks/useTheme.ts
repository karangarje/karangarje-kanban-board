"use client";

import { useEffect, useState, useCallback } from "react";

type Theme = "light" | "dark";

const KEY = "kanban.theme";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  // load theme on mount
  useEffect(() => {
    const stored = (localStorage.getItem(KEY) as Theme) || "light";
    setTheme(stored);
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      localStorage.setItem(KEY, next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
