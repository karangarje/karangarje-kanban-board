"use client";

import { BoardProvider } from "@/lib/board/BoardProvider";
import Board from "@/components/Board/Board";

export default function Home() {
  return (
    <BoardProvider>
      {/* full screen page */}
      <main className="min-h-screen w-full bg-[var(--page)] text-[var(--text)]">
        <Board />
      </main>
    </BoardProvider>
  );
}
