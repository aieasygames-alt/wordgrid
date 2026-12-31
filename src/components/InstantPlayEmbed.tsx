"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import GameBoard from "@/components/GameBoard";
import ResultScreen from "@/components/ResultScreen";
import { generateGrid, Grid } from "@/lib/boggle";
import { Trie } from "@/lib/dictionary";
import { trackEvent } from "@/lib/analytics";

interface FoundWord {
  word: string;
  score: number;
}

interface GameResult {
  words: FoundWord[];
  total: number;
  grid: Grid;
  trie: Trie | null;
  bestCombo: number;
}

export default function InstantPlayEmbed({ source }: { source: string }) {
  // Keep SSR and initial client render identical; randomize after mount.
  const [seed, setSeed] = useState(20260907);
  const [duration, setDuration] = useState<180 | 0>(180);
  const [result, setResult] = useState<GameResult | null>(null);

  useEffect(() => {
    setSeed(Math.floor(Math.random() * 2 ** 31));
  }, []);

  const grid = useMemo(() => generateGrid(seed), [seed]);

  const handleComplete = useCallback(
    (words: FoundWord[], total: number, trie: Trie | null, bestCombo: number) => {
      setResult({ words, total, grid, trie, bestCombo });
    },
    [grid]
  );

  const newBoard = useCallback(() => {
    setResult(null);
    setSeed(Math.floor(Math.random() * 2 ** 31));
  }, []);

  return (
    <section
      aria-label="Play a live 4 by 4 word grid board"
      className="no-print mb-8 rounded-3xl border border-primary/30 bg-surface/50 p-4 sm:p-6 shadow-xl shadow-black/10"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Instant Browser Board
          </p>
          <h2 className="mt-0.5 text-xl font-bold text-text">
            Play a Live 4×4 Board Right Here
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Round timer" className="flex rounded-xl border border-border bg-bg p-0.5">
            <button
              type="button"
              aria-pressed={duration === 180}
              onClick={() => {
                setDuration(180);
                setResult(null);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                duration === 180 ? "bg-primary text-white" : "text-text-muted hover:text-text"
              }`}
            >
              Timed
            </button>
            <button
              type="button"
              aria-pressed={duration === 0}
              onClick={() => {
                setDuration(0);
                setResult(null);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                duration === 0 ? "bg-primary text-white" : "text-text-muted hover:text-text"
              }`}
            >
              Zen
            </button>
          </div>
          <button
            type="button"
            onClick={newBoard}
            className="rounded-xl border border-primary/40 px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/10"
          >
            ↻ New Board
          </button>
          <Link
            href="/play/?size=5"
            className="rounded-xl border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text-muted transition hover:bg-surface-hover hover:text-text"
          >
            Try 5×5 →
          </Link>
        </div>
      </div>

      {result ? (
        <ResultScreen
          grid={result.grid}
          trie={result.trie}
          foundWords={result.words}
          totalScore={result.total}
          mode="play"
          bestCombo={result.bestCombo}
          onPlayAgain={newBoard}
        />
      ) : (
        <GameBoard
          key={`${seed}-${duration}`}
          grid={grid}
          initialDuration={duration}
          startPaused
          onStart={() => trackEvent("guide_instant_play_start", { source, mode: duration === 0 ? "zen" : "timed" })}
          onComplete={handleComplete}
        />
      )}
    </section>
  );
}
