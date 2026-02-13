"use client";

import { useCallback, useMemo, useState, useEffect } from "react";
import { ColumnId } from "@/lib/board/types";
import { useBoardDispatch, useBoardState } from "@/lib/board/BoardProvider";
import Toolbar from "@/components/Toolbar/Toolbar";
import Column from "./Column";
import TaskModal from "./TaskModal";
import { useKeyboardShortcuts } from "@/lib/hooks/useKeyboardShortcuts";

export default function Board() {
  const boardState = useBoardState();
  const dispatch = useBoardDispatch();

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const [search, setSearch] = useState("");

  const total = useMemo(
    () => Object.keys(boardState.tasksById).length,
    [boardState.tasksById]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"new" | "edit">("new");
  const [modalInitial, setModalInitial] = useState({
    taskId: undefined as string | undefined,
    title: "",
    description: "",
    status: "todo" as ColumnId,
  });

  const openNew = useCallback((status: ColumnId = "todo") => {
    setModalMode("new");
    setModalInitial({ taskId: undefined, title: "", description: "", status });
    setModalOpen(true);
  }, []);

  const openEdit = useCallback(
    (taskId: string) => {
      const t = boardState.tasksById[taskId];
      if (!t) return;
      setModalMode("edit");
      setModalInitial({ taskId, title: t.title, description: t.description, status: t.status });
      setModalOpen(true);
    },
    [boardState.tasksById]
  );

  const closeModal = useCallback(() => setModalOpen(false), []);
  const saveModal = useCallback(
    (data: { taskId?: string; title: string; description: string; status: ColumnId }) => {
      dispatch({ type: "UPSERT_TASK", payload: data });
      setModalOpen(false);
    },
    [dispatch]
  );

  useKeyboardShortcuts(() => openNew("todo"), modalOpen);

  return (
    <div className="w-full px-10 py-8">
      {/* ✅ avoid hydration mismatch */}
      {mounted ? (
        <Toolbar total={total} search={search} setSearch={setSearch} onNewTask={() => openNew("todo")} />
      ) : (
        <div className="h-[88px]" />
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <Column columnId="todo" title="Todo" search={search} onNewInColumn={openNew} onEditTask={openEdit} />
        <Column columnId="inProgress" title="In Progress" search={search} onNewInColumn={openNew} onEditTask={openEdit} />
        <Column columnId="done" title="Done" search={search} onNewInColumn={openNew} onEditTask={openEdit} />
      </div>

      <TaskModal isOpen={modalOpen} mode={modalMode} initial={modalInitial} onClose={closeModal} onSave={saveModal} />

      {/* ✅ keyboard hint should also support dark */}
      <div
        className="fixed bottom-6 right-6 z-50 max-w-[260px] rounded-md p-4 text-sm shadow-lg"
        style={{ background: "var(--panel)", border: "1px solid var(--border)", color: "var(--text)" }}
      >
        <div className="font-semibold">Keyboard Shortcuts:</div>

        <div className="mt-2 flex items-center gap-2">
          <span>Press</span>
          <kbd className="rounded border px-2 py-1 text-xs" style={{ background: "var(--input)", borderColor: "var(--border)" }}>
            N
          </kbd>
          <span>to add new task</span>
        </div>

        <div className="mt-1 flex items-center gap-2">
          <span>Press</span>
          <kbd className="rounded border px-2 py-1 text-xs" style={{ background: "var(--input)", borderColor: "var(--border)" }}>
            Esc
          </kbd>
          <span>to close modal</span>
        </div>
      </div>
    </div>
  );
}
