"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/lib/hooks/useTheme";

export default function Toolbar({
  total,
  search,
  setSearch,
  onNewTask,
}: {
  total: number;
  search: string;
  setSearch: (v: string) => void;
  onNewTask: () => void;
}) {
  const { theme, toggleTheme } = useTheme();

  // ✅ prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="w-full border-b pb-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-5xl font-extrabold">Kanban Board</h1>

          {/* ✅ render stable value until mounted */}
          <div
            className="text-lg"
            style={{ color: "var(--muted)" }}
            suppressHydrationWarning
          >
            Total: {mounted ? total : 0} tasks
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* search */}
          <div
            className="flex items-center gap-2 rounded-md px-4 py-3 shadow-sm"
            style={{
              background: "var(--input)",
              border: "1px solid var(--border)",
              color: "var(--text)",
              minWidth: 420,
            }}
          >
            <span style={{ color: "var(--muted)" }}>🔎</span>
            <input
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none"
              style={{ color: "var(--text)" }}
            />
          </div>

          {/* theme */}
          <button
            onClick={toggleTheme}
            className="rounded-md px-4 py-3 shadow-sm"
            style={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
            title="Toggle theme"
          >
            {theme === "dark" ? "🌙" : "☀️"}
          </button>

          {/* new task */}
          <button
            onClick={onNewTask}
            className="rounded-md bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:opacity-95"
            title="New Task (N)"
          >
            + New Task (N)
          </button>
        </div>
      </div>
    </div>
  );
}
