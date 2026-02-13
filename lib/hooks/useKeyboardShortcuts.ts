"use client";

import { useEffect } from "react";

export function useKeyboardShortcuts(onNewTask: () => void, isModalOpen: boolean) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // don’t trigger if user is typing in an input/textarea
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      const isTyping = tag === "input" || tag === "textarea" || (e.target as any)?.isContentEditable;

      if (isTyping) return;

      if (e.key.toLowerCase() === "n" && !isModalOpen) {
        e.preventDefault();
        onNewTask();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNewTask, isModalOpen]);
}
