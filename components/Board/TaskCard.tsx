"use client";

import React, { memo, useCallback } from "react";
import { ColumnId } from "@/lib/board/types";
import { useBoardDispatch, useBoardState } from "@/lib/board/BoardProvider";

function TaskCardBase({
  taskId,
  columnId,
  onEdit,
}: {
  taskId: string;
  columnId: ColumnId;
  onEdit: (taskId: string) => void;
}) {
  const { tasksById } = useBoardState();
  const dispatch = useBoardDispatch();

  const task = tasksById[taskId];
  if (!task) return null;

  const del = useCallback(() => {
    dispatch({ type: "DELETE_TASK", payload: { taskId } });
  }, [dispatch, taskId]);

  const onDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.dataTransfer.setData(
        "application/json",
        JSON.stringify({ taskId, fromColumn: columnId })
      );
      e.dataTransfer.effectAllowed = "move";
    },
    [taskId, columnId]
  );

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="rounded-md p-5 shadow-sm transition hover:shadow-md"
      style={{
        background: "var(--panel)",
        border: "1px solid var(--border)",
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="truncate text-xl font-bold" style={{ color: "var(--text)" }}>
            {task.title}
          </div>

          {task.description ? (
            <div className="mt-2 line-clamp-2 text-base" style={{ color: "var(--muted)" }}>
              {task.description}
            </div>
          ) : null}
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => onEdit(taskId)}
            title="Edit"
            className="opacity-80 hover:opacity-100"
            style={{ color: "var(--muted)" }}
          >
            ✏️
          </button>

          <button
            onClick={del}
            title="Delete"
            className="opacity-80 hover:opacity-100"
            style={{ color: "var(--muted)" }}
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  );
}

export default memo(TaskCardBase);
