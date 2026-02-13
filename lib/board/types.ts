export type ColumnId = "todo" | "inProgress" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  status: ColumnId;
  createdAt: number;
  updatedAt: number;
};

export type BoardState = {
  tasksById: Record<string, Task>;
  columnTaskIds: Record<ColumnId, string[]>;
};

export const COLUMNS: { id: ColumnId; title: string }[] = [
  { id: "todo", title: "Todo" },
  { id: "inProgress", title: "In Progress" },
  { id: "done", title: "Done" },
];


export const BOARD_STORAGE_KEY = "kanban.board.v1";

export const createEmptyBoard = (): BoardState => ({
  tasksById: {},
  columnTaskIds: {
    todo: [],
    inProgress: [],
    done: [],
  },
});
