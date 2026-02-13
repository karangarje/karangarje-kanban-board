"use client";

import { useEffect } from "react";

type Theme = "light" | "dark";
const KEY = "kanban.theme.v1";

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") root.classList.add("dark");
  else root.classList.remove("dark");
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const saved = (localStorage.getItem(KEY) as Theme | null) ?? "light";
    apply(saved);
  }, []);

  return <>{children}</>;
}
