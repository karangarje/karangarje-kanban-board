import { BOARD_STORAGE_KEY, BoardState, ColumnId, createEmptyBoard } from "./types";

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function createSampleBoard(count = 50): BoardState {
  const state = createEmptyBoard();
  const now = Date.now();

  const cols: ColumnId[] = ["todo", "inProgress", "done"];

  for (let i = 1; i <= count; i++) {
    const id = uid();
    const status = cols[i % 3];

    state.tasksById[id] = {
      id,
      title: `Sample Task ${i}`,
      description: `This is a sample task description for task ${i}`,
      status,
      createdAt: now - i * 1000,
      updatedAt: now - i * 1000,
    };

    state.columnTaskIds[status].push(id);
  }

  return state;
}

function isValidBoard(x: any): x is BoardState {
  return (
    x &&
    typeof x === "object" &&
    x.tasksById &&
    x.columnTaskIds &&
    Array.isArray(x.columnTaskIds.todo) &&
    Array.isArray(x.columnTaskIds.inProgress) &&
    Array.isArray(x.columnTaskIds.done)
  );
}

export function loadBoard(): BoardState {
  if (typeof window === "undefined") return createEmptyBoard();

  try {
    const raw = localStorage.getItem(BOARD_STORAGE_KEY);

    // ✅ first time -> seed sample
    if (!raw) {
      const seeded = createSampleBoard(50);
      localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const parsed = JSON.parse(raw);

    // ✅ invalid/old format -> re-seed
    if (!isValidBoard(parsed)) {
      const seeded = createSampleBoard(50);
      localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }

    return parsed as BoardState;
  } catch {
    // ✅ corrupted localStorage -> re-seed
    const seeded = createSampleBoard(50);
    try {
      localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(seeded));
    } catch {}
    return seeded;
  }
}

export function saveBoard(state: BoardState) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}
