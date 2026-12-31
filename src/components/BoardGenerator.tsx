"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { generateSizedGrid, Grid } from "@/lib/boggle";
import { buildBoardUrl } from "@/lib/board-link";
import {
  buildBoardWithTargetWords,
  parseBoardLetters,
  updateGridCell,
} from "@/lib/custom-board";
import { loadDictionary } from "@/lib/dictionary";
import { solveBoard, SolvedWord } from "@/lib/solver";
import { sounds } from "@/lib/sounds";
import { trackEvent } from "@/lib/analytics";

const PRESENT_DURATIONS = [
  { label: "1m", seconds: 60 },
  { label: "2m", seconds: 120 },
  { label: "3m", seconds: 180 },
  { label: "5m", seconds: 300 },
] as const;

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function BoardGenerator() {
  const [size, setSize] = useState(4);
  const [grid, setGrid] = useState<Grid>(() => generateSizedGrid(574624, 4));
  const [status, setStatus] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [pasteInput, setPasteInput] = useState("");
  const [customWordsInput, setCustomWordsInput] = useState("");
  const [embeddedResult, setEmbeddedResult] = useState<{
    placed: string[];
    unplaced: string[];
  } | null>(null);

  // Classroom / party presentation timer overlay
  const [presentOpen, setPresentOpen] = useState(false);
  const [presentDuration, setPresentDuration] = useState(180);
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);
  const [hideLetters, setHideLetters] = useState(false);

  // Optional Answer Key (3–6 letter WordGrid dictionary)
  const [answerKeyOpen, setAnswerKeyOpen] = useState(false);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [answerError, setAnswerError] = useState<string | null>(null);
  const [answerWords, setAnswerWords] = useState<SolvedWord[] | null>(null);

  const boardSignature = useMemo(
    () => grid.flat().map((cell) => cell.letter).join("."),
    [grid]
  );

  // Clear stale answer key whenever board letters change
  useEffect(() => {
    setAnswerWords(null);
    setAnswerError(null);
  }, [boardSignature]);

  // Countdown tick for classroom presentation timer
  useEffect(() => {
    if (!presentOpen || !timerRunning) return;
    if (secondsLeft <= 0) {
      setTimerRunning(false);
      sounds.gameEnd();
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => window.clearTimeout(id);
  }, [presentOpen, timerRunning, secondsLeft]);

  // Esc key closes presentation overlay
  useEffect(() => {
    if (!presentOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPresentOpen(false);
        setTimerRunning(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [presentOpen]);

  const playUrl = (mode: "timed" | "zen") =>
    buildBoardUrl("/play/", grid, { mode, source: "generator" });

  function generate(nextSize = size) {
    setSize(nextSize);
    setGrid(generateSizedGrid(crypto.getRandomValues(new Uint32Array(1))[0], nextSize));
    setEmbeddedResult(null);
    setStatus(`New ${nextSize} × ${nextSize} board ready. Both play buttons use these exact letters.`);
    trackEvent("generator_generate", { board_size: nextSize });
  }

  function applyPastedLetters() {
    const parsed = parseBoardLetters(pasteInput, size);
    if (!parsed) {
      setStatus(`Enter exactly ${size * size} letters (use Qu as one tile) for a ${size} × ${size} board.`);
      return;
    }
    setGrid(parsed);
    setEmbeddedResult(null);
    setStatus(`Applied custom ${size} × ${size} letters to the board.`);
    trackEvent("generator_custom_paste", { board_size: size });
  }

  function handleBuildWithWords() {
    const words = customWordsInput
      .split(/[\s,;]+/)
      .map((word) => word.trim())
      .filter(Boolean)
      .slice(0, 5);
    if (!words.length) {
      setStatus("Enter 1 to 5 words separated by commas or spaces.");
      return;
    }
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const result = buildBoardWithTargetWords(words, size, seed);
    setGrid(result.grid);
    setEmbeddedResult({ placed: result.placedWords, unplaced: result.unplacedWords });
    if (result.unplacedWords.length === 0) {
      setStatus(`Placed all ${result.placedWords.length} custom word(s) on this ${size} × ${size} board.`);
    } else {
      setStatus(
        `Placed ${result.placedWords.length} word(s). Could not fit: ${result.unplacedWords.join(", ")}. Try a larger grid or shorter words.`
      );
    }
    trackEvent("generator_embed_words", {
      board_size: size,
      requested: words.length,
      placed: result.placedWords.length,
    });
  }

  async function toggleAnswerKey() {
    if (answerKeyOpen) {
      setAnswerKeyOpen(false);
      return;
    }
    setAnswerKeyOpen(true);
    if (answerWords) return;

    setAnswerLoading(true);
    setAnswerError(null);
    try {
      const trie = await loadDictionary();
      const solved = solveBoard(grid, trie);
      setAnswerWords(solved);
      trackEvent("generator_answer_key", { board_size: size, count: solved.length });
    } catch {
      setAnswerError("Could not load the word list to build the answer key. Please try again.");
    } finally {
      setAnswerLoading(false);
    }
  }

  async function share() {
    const url = new URL(playUrl("zen"), location.origin).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Play this WordGrid board", url });
        setStatus("Share sheet completed.");
        trackEvent("generator_share_success", { board_size: size, method: "share" });
      } else {
        await navigator.clipboard.writeText(url);
        setStatus("Board link copied. It opens these letters in Zen mode.");
        trackEvent("generator_share_success", { board_size: size, method: "clipboard" });
      }
    } catch (error) {
      setStatus(
        error instanceof Error && error.name === "AbortError"
          ? "Sharing cancelled."
          : "Sharing unavailable. Open the board and copy its address instead."
      );
    }
  }

  const groupedAnswers = useMemo(() => {
    if (!answerWords) return [];
    const map = new Map<number, string[]>();
    for (const item of answerWords) {
      const list = map.get(item.word.length) ?? [];
      list.push(item.word);
      map.set(item.word.length, list);
    }
    return [...map.entries()].sort((a, b) => b[0] - a[0]);
  }, [answerWords]);

  const openPresentMode = () => {
    setSecondsLeft(presentDuration);
    setTimerRunning(false);
    setHideLetters(false);
    setPresentOpen(true);
    trackEvent("generator_present_mode", { board_size: size });
  };

  return (
    <>
      <section
        aria-labelledby="generator-title"
        className="no-print mb-8 rounded-3xl border border-primary/30 bg-surface/60 p-5 sm:p-7"
      >
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Custom, Classroom &amp; Printable Maker
            </p>
            <h2 id="generator-title" className="mt-2 text-2xl font-bold">
              Generate. Customise. Present. Print.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-text-muted">
              Choose a size, shuffle random dice, edit individual tiles, or embed up to 5 classroom/party words.
            </p>

            {/* Size selector */}
            <div role="group" aria-label="Board size" className="mt-5 flex flex-wrap gap-2">
              {[4, 5, 6].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={size === value}
                  onClick={() => generate(value)}
                  className={`rounded-xl border px-4 py-2 text-sm font-bold transition ${
                    size === value
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border hover:bg-surface"
                  }`}
                >
                  {value} × {value}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => generate()}
                className="flex-1 rounded-xl border border-primary/40 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary/10"
              >
                ↻ Generate new board
              </button>
              <button
                type="button"
                onClick={() => setIsEditing((prev) => !prev)}
                aria-pressed={isEditing}
                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                  isEditing
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-bg text-text hover:bg-surface"
                }`}
              >
                {isEditing ? "Done editing" : "Edit tiles"}
              </button>
            </div>

            {/* Embed custom words */}
            <div className="mt-4 rounded-2xl border border-border bg-bg/60 p-3.5">
              <label
                htmlFor="embed-custom-words"
                className="block text-xs font-bold uppercase tracking-wide text-text-muted"
              >
                Embed custom words (classroom / theme, max 5)
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="embed-custom-words"
                  type="text"
                  value={customWordsInput}
                  onChange={(event) => setCustomWordsInput(event.target.value)}
                  placeholder="e.g. WINTER, SNOW, GIFT"
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface/60 px-3 py-2 font-mono text-sm uppercase text-text outline-none placeholder:font-sans placeholder:normal-case placeholder:text-text-dim focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleBuildWithWords}
                  className="rounded-lg bg-primary/15 px-3.5 py-2 text-xs font-bold text-primary transition hover:bg-primary/25 border border-primary/30 whitespace-nowrap"
                >
                  Build board with words
                </button>
              </div>
              {embeddedResult && (
                <p className="mt-2 text-xs text-text-muted">
                  {embeddedResult.placed.length > 0 && (
                    <span className="text-success font-semibold">
                      Placed: {embeddedResult.placed.join(", ")}
                    </span>
                  )}
                  {embeddedResult.unplaced.length > 0 && (
                    <span className="ml-2 text-danger font-semibold">
                      Unplaced: {embeddedResult.unplaced.join(", ")}
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Bulk paste letters */}
            {isEditing && (
              <div className="mt-3 rounded-2xl border border-border bg-bg/60 p-3.5">
                <label
                  htmlFor="paste-board-letters"
                  className="block text-xs font-bold uppercase tracking-wide text-text-muted"
                >
                  Or paste {size * size} letters (use Qu for a Qu tile)
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="paste-board-letters"
                    type="text"
                    value={pasteInput}
                    onChange={(event) => setPasteInput(event.target.value)}
                    placeholder={size === 4 ? "T A P S R E I N G L D O Qu W H Y" : `Enter ${size * size} letters`}
                    className="min-w-0 flex-1 rounded-lg border border-border bg-surface/60 px-3 py-2 font-mono text-sm uppercase text-text outline-none focus:border-primary"
                  />
                  <button
                    type="button"
                    onClick={applyPastedLetters}
                    className="rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-text hover:bg-surface-hover"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}

            {/* Primary play CTAs */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Link
                href={playUrl("timed")}
                onClick={() => trackEvent("generator_play", { board_size: size, mode: "timed" })}
                className="rounded-xl bg-primary px-3 py-3 text-center text-sm font-bold text-white hover:bg-primary-hover"
              >
                Play timed
              </Link>
              <Link
                href={playUrl("zen")}
                onClick={() => trackEvent("generator_play", { board_size: size, mode: "zen" })}
                className="rounded-xl border border-border bg-bg px-3 py-3 text-center text-sm font-bold hover:bg-surface"
              >
                Play Zen
              </Link>
            </div>

            {/* Classroom / Printable / Answer Key actions */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={openPresentMode}
                className="rounded-xl border border-border bg-bg px-2.5 py-2 text-xs font-semibold text-text transition hover:bg-surface-hover"
              >
                Present / Timer
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEvent("generator_print", { board_size: size });
                  window.print();
                }}
                className="rounded-xl border border-border bg-bg px-2.5 py-2 text-xs font-semibold text-text transition hover:bg-surface-hover"
              >
                Print Worksheet
              </button>
              <button
                type="button"
                onClick={() => void toggleAnswerKey()}
                aria-expanded={answerKeyOpen}
                className="rounded-xl border border-border bg-bg px-2.5 py-2 text-xs font-semibold text-text transition hover:bg-surface-hover"
              >
                {answerKeyOpen ? "Hide Answers" : "Answer Key"}
              </button>
            </div>

            <button
              type="button"
              onClick={() => void share()}
              className="mt-4 text-sm font-semibold text-primary hover:underline"
            >
              Share this board
            </button>
          </div>

          {/* Board preview / editor */}
          <div className="mx-auto w-full max-w-sm rounded-2xl border border-border bg-bg/80 p-3.5 shadow-inner">
            <table
              aria-label={`${size} by ${size} generated board`}
              className="w-full table-fixed border-separate border-spacing-1.5"
            >
              <tbody>
                {grid.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className="aspect-square rounded-lg border border-border bg-surface text-center font-bold shadow-sm"
                      >
                        {isEditing ? (
                          <input
                            type="text"
                            value={cell.letter}
                            maxLength={2}
                            aria-label={`Row ${rIdx + 1} column ${cIdx + 1}`}
                            onChange={(event) => {
                              const next = updateGridCell(grid, rIdx, cIdx, event.target.value);
                              setGrid(next);
                              setEmbeddedResult(null);
                            }}
                            className="h-full w-full aspect-square rounded-lg bg-transparent text-center text-lg sm:text-xl font-bold uppercase text-primary outline-none focus:ring-2 focus:ring-primary"
                          />
                        ) : (
                          <span className="flex aspect-square items-center justify-center text-lg sm:text-xl">
                            {cell.letter || "—"}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-center text-xs text-text-dim">
              {isEditing
                ? "Click any tile to type a letter (Q becomes Qu)"
                : "Adjacent letters · No repeated tiles"}
            </p>
          </div>
        </div>

        {/* Optional Answer Key */}
        {answerKeyOpen && (
          <div className="mt-6 rounded-2xl border border-border bg-bg/70 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-bold text-text">
                Answer Key (WordGrid 3–6 letter dictionary)
              </h3>
              {answerWords && (
                <span className="text-xs font-semibold text-primary">
                  {answerWords.length} words found
                </span>
              )}
            </div>
            {answerLoading && (
              <p className="mt-2 text-sm text-text-muted">Solving this board…</p>
            )}
            {answerError && (
              <p className="mt-2 text-sm text-danger">{answerError}</p>
            )}
            {answerWords && answerWords.length === 0 && (
              <p className="mt-2 text-sm text-text-muted">No matching 3–6 letter dictionary words found on this custom layout.</p>
            )}
            {groupedAnswers.length > 0 && (
              <div className="mt-3 space-y-2.5">
                {groupedAnswers.map(([len, words]) => (
                  <div key={len}>
                    <div className="text-xs font-bold uppercase tracking-wide text-text-dim">
                      {len} letters ({words.length})
                    </div>
                    <p className="mt-1 font-mono text-xs leading-relaxed text-text-muted">
                      {words.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <p role="status" className="mt-4 min-h-5 text-sm text-text-muted">
          {status || "Preview a board above, customize it, or generate a fresh one."}
        </p>
      </section>

      {/* Classroom / Party full-screen Present & Timer overlay */}
      {presentOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Classroom presentation board"
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-between bg-bg p-6 sm:p-10"
        >
          <div className="flex w-full max-w-4xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                Present Mode · {size}×{size}
              </span>
              <span className={`font-mono text-3xl font-black sm:text-4xl ${secondsLeft <= 15 && secondsLeft > 0 ? "text-danger" : "text-text"}`}>
                {formatClock(secondsLeft)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {PRESENT_DURATIONS.map((opt) => (
                <button
                  key={opt.seconds}
                  type="button"
                  onClick={() => {
                    setPresentDuration(opt.seconds);
                    setSecondsLeft(opt.seconds);
                    setTimerRunning(false);
                  }}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    presentDuration === opt.seconds
                      ? "border-primary bg-primary/15 text-primary"
                      : "border-border bg-surface text-text-muted"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (secondsLeft === 0) setSecondsLeft(presentDuration);
                  setTimerRunning((prev) => !prev);
                }}
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-white hover:bg-primary-hover"
              >
                {timerRunning ? "Pause" : secondsLeft === 0 ? "Restart" : "Start"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(presentDuration);
                }}
                className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-bold text-text hover:bg-surface-hover"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setHideLetters((prev) => !prev)}
                className="rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-bold text-text hover:bg-surface-hover"
              >
                {hideLetters ? "Show letters" : "Hide letters"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPresentOpen(false);
                  setTimerRunning(false);
                }}
                className="rounded-lg border border-danger/40 px-3 py-1.5 text-xs font-bold text-danger hover:bg-danger-bg/30"
              >
                Close (Esc)
              </button>
            </div>
          </div>

          <div className="flex w-full flex-1 items-center justify-center py-6">
            <div className="w-full max-w-[min(78vw,60vh)] rounded-3xl border-2 border-border bg-surface/60 p-4 sm:p-6 shadow-2xl">
              <table
                aria-label={`${size} by ${size} classroom board`}
                className="w-full table-fixed border-separate border-spacing-2 sm:border-spacing-3"
              >
                <tbody>
                  {grid.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="aspect-square rounded-2xl border border-border bg-bg text-center font-black shadow-md"
                        >
                          <span className={`flex aspect-square items-center justify-center ${size === 6 ? "text-2xl sm:text-4xl" : "text-3xl sm:text-5xl"}`}>
                            {hideLetters ? "?" : cell.letter || "—"}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <p className="text-sm text-text-muted">
            {secondsLeft === 0
              ? "Time's up! Pencils down and compare your words."
              : "Connect adjacent letters horizontally, vertically, or diagonally. No tile reused in the same word."}
          </p>
        </div>
      )}

      {/* Printable worksheet */}
      <div className="hidden print:block print:p-4">
        <h2 className="text-2xl font-bold text-black">
          WordGrid / Boggle Printable Worksheet ({size}×{size})
        </h2>
        <p className="mt-1 text-xs text-neutral-700">
          Connect adjacent letters (horizontal, vertical, or diagonal). Do not reuse a tile inside the same word.
          {embeddedResult?.placed.length
            ? ` Includes hidden theme words: ${embeddedResult.placed.length}.`
            : ""}
        </p>

        <div className="mt-6 flex flex-col items-center">
          <table className="border-collapse text-black">
            <tbody>
              {grid.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className="h-16 w-16 border-2 border-black text-center text-3xl font-bold"
                    >
                      {cell.letter || " "}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8">
          <p className="text-sm font-bold text-black">Name: ________________________   Score: ________</p>
          <div className="mt-4 grid grid-cols-3 gap-x-8 gap-y-5">
            {Array.from({ length: 24 }).map((_, index) => (
              <div key={index} className="border-b border-black pb-1 text-xs text-neutral-500">
                {index + 1}.
              </div>
            ))}
          </div>
        </div>

        {answerKeyOpen && groupedAnswers.length > 0 && (
          <div className="mt-10 border-t border-black pt-4 text-black">
            <h3 className="text-sm font-bold">
              Answer Key (WordGrid 3–6 letter list · {answerWords?.length ?? 0} words)
            </h3>
            {groupedAnswers.map(([len, words]) => (
              <p key={len} className="mt-1 text-[10px] leading-snug">
                <strong>{len} letters:</strong> {words.join(", ")}
              </p>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
