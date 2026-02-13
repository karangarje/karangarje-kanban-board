"use client";

import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { BoardState } from "./types";
import { boardReducer, BoardAction } from "./reducer";
import { loadBoard, saveBoard } from "./storage";

const BoardStateContext = createContext<BoardState | null>(null);
const BoardDispatchContext = createContext<React.Dispatch<BoardAction> | null>(null);

export function BoardProvider({ children }: { children: React.ReactNode }) {
  // ✅ load initial state ONLY once (prevents saving empty state)
  const [state, dispatch] = useReducer(boardReducer, undefined, () => loadBoard());

  // ✅ persist after state changes
  useEffect(() => {
    saveBoard(state);
  }, [state]);

  const stateValue = useMemo(() => state, [state]);

  return (
    <BoardStateContext.Provider value={stateValue}>
      <BoardDispatchContext.Provider value={dispatch}>
        {children}
      </BoardDispatchContext.Provider>
    </BoardStateContext.Provider>
  );
}

export function useBoardState() {
  const ctx = useContext(BoardStateContext);
  if (!ctx) throw new Error("useBoardState must be used inside BoardProvider");
  return ctx;
}

export function useBoardDispatch() {
  const ctx = useContext(BoardDispatchContext);
  if (!ctx) throw new Error("useBoardDispatch must be used inside BoardProvider");
  return ctx;
}
