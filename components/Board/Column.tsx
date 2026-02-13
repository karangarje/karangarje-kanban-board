"use client";

import type { DragEvent } from "react";
import { useCallback, useMemo } from "react";
import { ColumnId } from "@/lib/board/types";
import { useBoardDispatch, useBoardState } from "@/lib/board/BoardProvider";
import TaskCard from "./TaskCard";
import { simulateMoveApi } from "@/lib/board/api";

export default function Column({
  columnId,
  title,
  search,
  onNewInColumn,
  onEditTask,
}: {
  columnId: ColumnId;
  title: string;
  search: string;
  onNewInColumn: (status: ColumnId) => void;
  onEditTask: (taskId: string) => void;
}) {
  const boardState = useBoardState();
  const dispatch = useBoardDispatch();

  const ids = boardState.columnTaskIds?.[columnId] ?? [];

  const filteredIds = useMemo(() => {
    if (!search) return ids;
    const q = search.toLowerCase();
    return ids.filter((id) =>
      (boardState.tasksById[id]?.title ?? "").toLowerCase().includes(q)
    );
  }, [ids, search, boardState.tasksById]);

  const onDragOver = useCallback((e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    async (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData("application/json");
      if (!raw) return;

      let prevState: any = null;

      try {
        const data = JSON.parse(raw) as { taskId: string; fromColumn: ColumnId };
        const { taskId, fromColumn } = data;

        prevState = JSON.parse(JSON.stringify(boardState));

        const toIndex = (boardState.columnTaskIds?.[columnId] ?? []).length;

        dispatch({
          type: "MOVE_TASK",
          payload: { taskId, fromColumn, toColumn: columnId, toIndex },
        });

        await simulateMoveApi();
      } catch {
        if (prevState) dispatch({ type: "REPLACE_STATE", payload: prevState });
      }
    },
    [dispatch, boardState, columnId]
  );

  const dashed =
    columnId === "todo"
      ? "border-blue-300 bg-blue-50/40"
      : columnId === "inProgress"
      ? "border-yellow-300 bg-yellow-50/40"
      : "border-green-300 bg-green-50/40";

  return (
  <section
    className="rounded-xl p-5 shadow-sm"
    style={{ background: "var(--panel)", border: "1px solid var(--border)" }}
    onDragOver={onDragOver}
    onDrop={onDrop}
  >
    <div className="flex items-start justify-between">
      <div>
        <h2 className="text-2xl font-extrabold" style={{ color: "var(--text)" }}>
          {title}
        </h2>
        <div className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
          {ids.length} tasks
        </div>
      </div>

      <button
        onClick={() => onNewInColumn(columnId)}
        className="text-3xl leading-none opacity-80 hover:opacity-100"
        style={{ color: "var(--muted)" }}
        title="Add task"
      >
        +
      </button>
    </div>

    <div
      className="mt-4 rounded-lg border-2 border-dashed p-4"
      style={{
        borderColor:
          columnId === "todo" ? "#3b82f6" : columnId === "inProgress" ? "#f59e0b" : "#22c55e",
        background: "rgba(255,255,255,0.02)",
      }}
    >
      <div className="flex flex-col gap-4">
        {filteredIds.map((id) => (
          <TaskCard key={id} taskId={id} columnId={columnId} onEdit={onEditTask} />
        ))}
      </div>
    </div>
  </section>
);

}
