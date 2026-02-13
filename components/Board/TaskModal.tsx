"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { ColumnId, COLUMNS } from "@/lib/board/types";

export default function TaskModal({
  isOpen,
  mode,
  initial,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  mode: "new" | "edit";
  initial: { taskId?: string; title: string; description: string; status: ColumnId };
  onClose: () => void;
  onSave: (data: { taskId?: string; title: string; description: string; status: ColumnId }) => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [status, setStatus] = useState<ColumnId>(initial.status);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(initial.title);
    setDescription(initial.description);
    setStatus(initial.status);
  }, [isOpen, initial.title, initial.description, initial.status]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "enter") submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, onClose, title, description, status]);

  const canSave = useMemo(() => title.trim().length > 0, [title]);

  const submit = useCallback(() => {
    const t = title.trim();
    if (!t) return;
    onSave({ taskId: initial.taskId, title: t, description: description.trim(), status });
  }, [title, description, status, onSave, initial.taskId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* overlay */}
      <button onClick={onClose} className="absolute inset-0 bg-black/50" aria-label="Close" />

      {/* modal */}
      <div
        className="relative w-full max-w-xl rounded-md p-8 shadow-xl"
        style={{
          background: "var(--panel)",
          border: "1px solid var(--border)",
          color: "var(--text)",
        }}
      >
        {/* header */}
        <div className="mb-6 flex items-start justify-between">
          <h2 className="text-3xl font-bold" style={{ color: "var(--text)" }}>
            {mode === "new" ? "New Task" : "Edit Task"}
          </h2>

          <button
            onClick={onClose}
            className="text-2xl leading-none hover:opacity-90"
            style={{ color: "var(--muted)" }}
            aria-label="Close modal"
          >
            ×
          </button>
        </div>

        {/* Title */}
        <label className="block text-lg font-semibold" style={{ color: "var(--text)" }}>
          Title <span className="text-red-500">*</span>
        </label>

        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter task title"
          className="mt-2 h-14 w-full rounded-md px-4 text-lg outline-none focus:ring-2 focus:ring-blue-500/30"
          style={{
            background: "var(--input)",
            color: "var(--text)",
            border: "1px solid var(--border)",
          }}
        />

        {/* Description */}
        <label className="mt-6 block text-lg font-semibold" style={{ color: "var(--text)" }}>
          Description
        </label>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Enter task description"
          className="mt-2 min-h-[120px] w-full resize-y rounded-md px-4 py-3 text-lg outline-none focus:ring-2 focus:ring-blue-500/30"
          style={{
            background: "var(--input)",
            color: "var(--text)",
            border: "1px solid var(--border)",
          }}
        />

        {/* Status */}
        <label className="mt-6 block text-lg font-semibold" style={{ color: "var(--text)" }}>
          Status
        </label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as ColumnId)}
          className="mt-2 h-14 w-full rounded-md px-4 text-lg outline-none focus:ring-2 focus:ring-blue-500/30"
          style={{
            background: "var(--input)",
            color: "var(--text)",
            border: "1px solid var(--border)",
          }}
        >
          {COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>

        {/* actions */}
        <div className="mt-8 flex items-center justify-end gap-6">
          <button
            onClick={onClose}
            className="text-lg font-medium hover:opacity-90"
            style={{ color: "var(--muted)" }}
          >
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={!canSave}
            className="h-12 rounded-md bg-blue-600 px-10 text-lg font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
            title="Ctrl+Enter to Save"
          >
            Save
          </button>
        </div>

        <div className="mt-4 text-sm" style={{ color: "var(--muted)" }}>
          Tip: Press <kbd className="rounded border px-2 py-1" style={{ borderColor: "var(--border)" }}>Esc</kbd> to
          close, <kbd className="rounded border px-2 py-1" style={{ borderColor: "var(--border)" }}>Ctrl</kbd> +{" "}
          <kbd className="rounded border px-2 py-1" style={{ borderColor: "var(--border)" }}>Enter</kbd> to save.
        </div>
      </div>
    </div>
  );
}
