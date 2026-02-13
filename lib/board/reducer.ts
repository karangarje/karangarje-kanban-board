import { BoardState, ColumnId, Task, createEmptyBoard } from "./types";

export type BoardAction =
  | { type: "REPLACE_STATE"; payload: BoardState }
  | { type: "ADD_TASK"; payload: { columnId: ColumnId; title: string } }
  | { type: "UPDATE_TASK_TITLE"; payload: { taskId: string; title: string } }
  | { type: "DELETE_TASK"; payload: { taskId: string } }
  | {
      type: "MOVE_TASK";
      payload: {
        taskId: string;
        fromColumn: ColumnId;
        toColumn: ColumnId;
        toIndex: number; // position in destination column
      };
    }
  | {
      type: "UPSERT_TASK";
      payload: {
        taskId?: string; // if present => edit, else => create
        title: string;
        description: string;
        status: ColumnId;
      };
    };

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case "REPLACE_STATE":
      return action.payload ?? createEmptyBoard();

    case "ADD_TASK": {
      const id = uid();
      const now = Date.now();

      const newTask: Task = {
        id,
        title: action.payload.title,
        description: "", // ✅ default
        status: action.payload.columnId, // ✅ keep in sync
        createdAt: now,
        updatedAt: now,
      };

      const { columnId } = action.payload;

      return {
        ...state,
        tasksById: {
          ...state.tasksById,
          [id]: newTask,
        },
        columnTaskIds: {
          ...state.columnTaskIds,
          [columnId]: [id, ...state.columnTaskIds[columnId]],
        },
      };
    }

    case "UPDATE_TASK_TITLE": {
      const { taskId, title } = action.payload;
      const t = state.tasksById[taskId];
      if (!t) return state;

      return {
        ...state,
        tasksById: {
          ...state.tasksById,
          [taskId]: { ...t, title, updatedAt: Date.now() },
        },
      };
    }

    case "DELETE_TASK": {
      const { taskId } = action.payload;
      if (!state.tasksById[taskId]) return state;

      const nextTasks = { ...state.tasksById };
      delete nextTasks[taskId];

      const nextColumns: BoardState["columnTaskIds"] = {
        todo: state.columnTaskIds.todo.filter((id) => id !== taskId),
        inProgress: state.columnTaskIds.inProgress.filter((id) => id !== taskId),
        done: state.columnTaskIds.done.filter((id) => id !== taskId),
      };

      return { ...state, tasksById: nextTasks, columnTaskIds: nextColumns };
    }

    // ✅ Create OR Edit task from Modal Save
    case "UPSERT_TASK": {
      const now = Date.now();
      const { taskId, title, description, status } = action.payload;

      // EDIT existing task
      if (taskId && state.tasksById[taskId]) {
        const prev = state.tasksById[taskId];
        const prevStatus = prev.status;

        const updatedTask: Task = {
          ...prev,
          title,
          description,
          status,
          updatedAt: now,
        };

        // Status changed -> move between columns
        if (prevStatus !== status) {
          const fromIds = state.columnTaskIds[prevStatus].filter((id) => id !== taskId);
          const toIds = [taskId, ...state.columnTaskIds[status]];

          return {
            ...state,
            tasksById: {
              ...state.tasksById,
              [taskId]: updatedTask,
            },
            columnTaskIds: {
              ...state.columnTaskIds,
              [prevStatus]: fromIds,
              [status]: toIds,
            },
          };
        }

        // Status same -> only update task fields
        return {
          ...state,
          tasksById: {
            ...state.tasksById,
            [taskId]: updatedTask,
          },
        };
      }

      // CREATE new task
      const id = uid();
      const newTask: Task = {
        id,
        title,
        description,
        status,
        createdAt: now,
        updatedAt: now,
      };

      return {
        ...state,
        tasksById: {
          ...state.tasksById,
          [id]: newTask,
        },
        columnTaskIds: {
          ...state.columnTaskIds,
          [status]: [id, ...state.columnTaskIds[status]],
        },
      };
    }

    case "MOVE_TASK": {
      const { taskId, fromColumn, toColumn, toIndex } = action.payload;
      const movedTask = state.tasksById[taskId];
      if (!movedTask) return state;

      const fromIds = state.columnTaskIds[fromColumn];
      const toIds = state.columnTaskIds[toColumn];

      const fromIndex = fromIds.indexOf(taskId);
      if (fromIndex === -1) return state;

      // remove from source
      const nextFrom = [...fromIds.slice(0, fromIndex), ...fromIds.slice(fromIndex + 1)];

      // insert into destination
      const safeIndex = Math.max(0, Math.min(toIndex, toIds.length));

      const nextTo =
        fromColumn === toColumn
          ? (() => {
              // reordering within same column
              const base = nextFrom; // already removed
              return [...base.slice(0, safeIndex), taskId, ...base.slice(safeIndex)];
            })()
          : [...toIds.slice(0, safeIndex), taskId, ...toIds.slice(safeIndex)];

      // ✅ keep status in sync
      const nextTasksById =
        movedTask.status !== toColumn
          ? {
              ...state.tasksById,
              [taskId]: { ...movedTask, status: toColumn, updatedAt: Date.now() },
            }
          : state.tasksById;

      return {
        ...state,
        tasksById: nextTasksById,
        columnTaskIds: {
          ...state.columnTaskIds,
          [fromColumn]: fromColumn === toColumn ? nextTo : nextFrom,
          [toColumn]: nextTo,
        },
      };
    }

    default:
      return state;
  }
}
