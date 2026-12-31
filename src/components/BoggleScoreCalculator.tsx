"use client";

import { useMemo, useRef, useState } from "react";
import {
  RULESET_CONFIG,
  ScoringLengthKey,
  ScoringRuleset,
  scoreCountTally,
  scoreMultiplayerRound,
} from "@/lib/boggle-scoring";
import { trackEvent } from "@/lib/analytics";

type CalculatorTab = "words" | "tally";

interface PlayerInput {
  id: number;
  name: string;
  rawWords: string;
}

const SAMPLE_PLAYERS: PlayerInput[] = [
  {
    id: 1,
    name: "Player 1",
    rawWords: "PLAY\nBOARD\nGARDEN\nQUARTZ\nTREASURE\nSTAR\nCAT",
  },
  {
    id: 2,
    name: "Player 2",
    rawWords: "PLAY\nSTAR\nPLAYER\nPLANETS\nQUICK\nRUN",
  },
];

const EMPTY_COUNTS: Record<ScoringLengthKey, number> = {
  3: 0,
  4: 0,
  5: 0,
  6: 0,
  7: 0,
  8: 0,
};

const LENGTH_KEYS: ScoringLengthKey[] = [3, 4, 5, 6, 7, 8];

export default function BoggleScoreCalculator() {
  const [ruleset, setRuleset] = useState<ScoringRuleset>("classic");
  const [tab, setTab] = useState<CalculatorTab>("words");
  const [players, setPlayers] = useState<PlayerInput[]>([
    { id: 1, name: "Player 1", rawWords: "" },
    { id: 2, name: "Player 2", rawWords: "" },
  ]);
  const [cancelDuplicates, setCancelDuplicates] = useState(true);
  const [counts, setCounts] = useState<Record<ScoringLengthKey, number>>(EMPTY_COUNTS);
  const nextIdRef = useRef(3);
  const trackedRef = useRef(new Set<string>());

  const activeConfig = RULESET_CONFIG[ruleset];

  const trackUsage = (nextRuleset: ScoringRuleset, nextMode: CalculatorTab) => {
    const key = `${nextRuleset}:${nextMode}`;
    if (trackedRef.current.has(key)) return;
    trackedRef.current.add(key);
    trackEvent("score_calculator_used", { ruleset: nextRuleset, mode: nextMode });
  };

  const roundResult = useMemo(
    () => scoreMultiplayerRound(players, ruleset, { cancelDuplicates }),
    [players, ruleset, cancelDuplicates]
  );

  const tallyTotal = useMemo(() => scoreCountTally(counts, ruleset), [counts, ruleset]);

  const handleRulesetChange = (next: ScoringRuleset) => {
    setRuleset(next);
    trackUsage(next, tab);
  };

  const handleTabChange = (next: CalculatorTab) => {
    setTab(next);
    trackUsage(ruleset, next);
  };

  const updatePlayer = (id: number, patch: Partial<Pick<PlayerInput, "name" | "rawWords">>) => {
    setPlayers((current) =>
      current.map((player) => (player.id === id ? { ...player, ...patch } : player))
    );
    if (patch.rawWords && patch.rawWords.trim().length >= 3) {
      trackUsage(ruleset, "words");
    }
  };

  const addPlayer = () => {
    if (players.length >= 4) return;
    const id = nextIdRef.current++;
    setPlayers((current) => [
      ...current,
      { id, name: `Player ${current.length + 1}`, rawWords: "" },
    ]);
  };

  const removePlayer = (id: number) => {
    if (players.length <= 1) return;
    setPlayers((current) => current.filter((player) => player.id !== id));
  };

  const loadSample = () => {
    setPlayers(SAMPLE_PLAYERS.map((player) => ({ ...player })));
    nextIdRef.current = 3;
    setTab("words");
    trackUsage(ruleset, "words");
  };

  const clearAll = () => {
    if (tab === "words") {
      setPlayers((current) => current.map((player) => ({ ...player, rawWords: "" })));
    } else {
      setCounts(EMPTY_COUNTS);
    }
  };

  const adjustCount = (key: ScoringLengthKey, delta: number) => {
    setCounts((current) => ({
      ...current,
      [key]: Math.max(0, current[key] + delta),
    }));
    trackUsage(ruleset, "tally");
  };

  const hasAnyScoredWords = roundResult.players.some((player) => player.entries.length > 0);

  return (
    <>
      <section
        aria-labelledby="score-calculator-heading"
        className="no-print mb-8 rounded-3xl border border-primary/30 bg-surface/60 p-5 sm:p-6 shadow-xl shadow-black/10"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Interactive Score Calculator
            </p>
            <h2 id="score-calculator-heading" className="mt-1 text-2xl font-bold text-text">
              Calculate Boggle Scores Instantly
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              {activeConfig.note}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              trackEvent("score_calculator_used", { ruleset, mode: tab });
              window.print();
            }}
            className="rounded-xl border border-border bg-bg px-3.5 py-2 text-xs font-semibold text-text transition hover:bg-surface-hover"
          >
            Print Score Sheet
          </button>
        </div>

        {/* Ruleset selector */}
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Scoring ruleset">
          {(["classic", "big", "wordgrid"] as ScoringRuleset[]).map((id) => {
            const cfg = RULESET_CONFIG[id];
            const active = ruleset === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => handleRulesetChange(id)}
                className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-border bg-bg/60 text-text-muted hover:bg-surface-hover hover:text-text"
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>

        {/* Mode tabs */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex gap-2" role="tablist" aria-label="Calculator mode">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "words"}
              onClick={() => handleTabChange("words")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                tab === "words"
                  ? "bg-primary text-white"
                  : "bg-bg/60 text-text-muted hover:text-text"
              }`}
            >
              Word List Scorer (1–4 Players)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "tally"}
              onClick={() => handleTabChange("tally")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                tab === "tally"
                  ? "bg-primary text-white"
                  : "bg-bg/60 text-text-muted hover:text-text"
              }`}
            >
              Quick Tally
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {tab === "words" && (
              <button
                type="button"
                onClick={loadSample}
                className="rounded-lg border border-primary/40 px-2.5 py-1 text-xs font-semibold text-primary transition hover:bg-primary/10"
              >
                Load sample round
              </button>
            )}
            <button
              type="button"
              onClick={clearAll}
              className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-text-muted transition hover:bg-surface-hover hover:text-text"
            >
              Clear
            </button>
          </div>
        </div>

        {tab === "words" ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-text">
                <input
                  type="checkbox"
                  checked={players.length >= 2 && cancelDuplicates}
                  disabled={players.length < 2}
                  onChange={(event) => setCancelDuplicates(event.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>
                  Cancel duplicate words across players
                  {players.length < 2 ? " (add a 2nd player to enable)" : ""}
                </span>
              </label>
              <button
                type="button"
                onClick={addPlayer}
                disabled={players.length >= 4}
                className="rounded-lg border border-border bg-bg px-3 py-1.5 text-xs font-semibold text-text transition hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                + Add Player ({players.length}/4)
              </button>
            </div>

            <div className={`grid gap-4 ${players.length === 1 ? "grid-cols-1" : "sm:grid-cols-2"}`}>
              {players.map((player, index) => {
                const scored = roundResult.players[index];
                const isWinner = roundResult.winnerIndices.includes(index);
                return (
                  <div
                    key={player.id}
                    className={`rounded-2xl border p-4 transition ${
                      isWinner
                        ? "border-primary bg-primary/5"
                        : "border-border bg-bg/60"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={player.name}
                        onChange={(event) => updatePlayer(player.id, { name: event.target.value })}
                        aria-label={`Player ${index + 1} name`}
                        maxLength={24}
                        className="w-36 rounded-lg border border-transparent bg-transparent px-1 py-0.5 text-base font-bold text-text outline-none focus:border-primary focus:bg-surface"
                      />
                      <div className="flex items-center gap-2">
                        {isWinner && (
                          <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-white">
                            {roundResult.winnerIndices.length > 1 ? "Tie" : "Winner"}
                          </span>
                        )}
                        <span className="text-xl font-black text-primary">
                          {scored.total} pts
                        </span>
                        {players.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removePlayer(player.id)}
                            aria-label={`Remove ${scored.name}`}
                            className="rounded-md px-1.5 py-0.5 text-xs text-text-dim hover:bg-surface-hover hover:text-text"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <textarea
                      value={player.rawWords}
                      onChange={(event) => updatePlayer(player.id, { rawWords: event.target.value })}
                      rows={4}
                      placeholder="Paste or type words separated by spaces, commas, or new lines…"
                      aria-label={`${scored.name} words`}
                      className="mt-3 w-full rounded-xl border border-border bg-surface/60 px-3 py-2 font-mono text-sm uppercase text-text outline-none transition placeholder:font-sans placeholder:normal-case placeholder:text-text-dim focus:border-primary focus:ring-2 focus:ring-primary/25"
                    />

                    {scored.entries.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {scored.entries.map((entry) => {
                          const chipClass =
                            entry.status === "scored"
                              ? "border-success/30 bg-success-bg/50 text-success"
                              : entry.status === "duplicate"
                              ? "border-danger/30 bg-danger-bg/40 text-danger line-through"
                              : "border-border bg-surface text-text-dim line-through";
                          const suffix =
                            entry.status === "scored"
                              ? `+${entry.points}`
                              : entry.status === "duplicate"
                              ? "dup"
                              : entry.status === "too_short"
                              ? "short"
                              : "7+";
                          return (
                            <span
                              key={entry.word}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-xs ${chipClass}`}
                            >
                              <span>{entry.word}</span>
                              <span className="font-sans text-[10px] opacity-80">{suffix}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <p className="mt-2 text-xs text-text-dim">
                      {scored.scoredCount} scored
                      {scored.duplicateCount > 0 ? ` · ${scored.duplicateCount} cancelled` : ""}
                    </p>
                  </div>
                );
              })}
            </div>

            {roundResult.sharedDuplicates.length > 0 && (
              <div className="rounded-xl border border-danger/30 bg-danger-bg/20 px-4 py-3 text-sm text-text">
                <strong className="text-danger">Cancelled duplicates ({roundResult.sharedDuplicates.length}):</strong>{" "}
                <span className="font-mono">{roundResult.sharedDuplicates.join(", ")}</span>
              </div>
            )}

            {hasAnyScoredWords && ruleset === "wordgrid" && (
              <p className="text-xs text-text-dim">
                Note: WordGrid Online&apos;s gameplay dictionary contains 3–6 letter words. Words with 7+ letters are marked &ldquo;7+&rdquo; and score 0 under WordGrid rules. Switch to Classic 4×4 or Big 5×5 for tabletop scoring.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LENGTH_KEYS.map((key) => {
                const row = activeConfig.table.find((item) => item.key === key)!;
                const count = counts[key];
                const subtotal = row.playable ? count * row.points : 0;
                return (
                  <div
                    key={key}
                    className={`flex items-center justify-between rounded-2xl border p-3.5 ${
                      row.playable
                        ? "border-border bg-bg/60"
                        : "border-border/50 bg-bg/30 opacity-50"
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-text">{row.label}</div>
                      <div className="text-xs text-text-muted">
                        {row.playable ? `${row.points} pt${row.points === 1 ? "" : "s"} each` : "Not scored"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={!row.playable || count === 0}
                        onClick={() => adjustCount(key, -1)}
                        aria-label={`Decrease ${row.label} count`}
                        className="h-8 w-8 rounded-lg border border-border bg-surface text-base font-bold text-text hover:bg-surface-hover disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-base font-bold text-text">
                        {count}
                      </span>
                      <button
                        type="button"
                        disabled={!row.playable}
                        onClick={() => adjustCount(key, 1)}
                        aria-label={`Increase ${row.label} count`}
                        className="h-8 w-8 rounded-lg border border-primary/40 bg-primary/10 text-base font-bold text-primary hover:bg-primary/20 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <span className="w-12 text-right font-mono text-xs font-semibold text-primary">
                      {subtotal}p
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4">
              <span className="text-sm font-semibold text-text">
                Total Score ({activeConfig.shortLabel})
              </span>
              <span className="text-3xl font-black text-primary">{tallyTotal} pts</span>
            </div>
          </div>
        )}
      </section>

      {/* Clean printable tabletop score sheet */}
      <div className="hidden print:block print:mb-8">
        <h2 className="text-2xl font-bold text-black">Boggle Tabletop Score Sheet</h2>
        <p className="mt-1 text-xs text-neutral-700">
          Classic 4×4: 3–4 letters = 1 pt · 5 = 2 · 6 = 3 · 7 = 5 · 8+ = 11 | Big 5×5: 4 letters min. Duplicate words cancel.
        </p>
        <table className="mt-4 w-full border-collapse border border-black text-sm text-black">
          <thead>
            <tr>
              <th className="border border-black px-2 py-2 text-left">Round</th>
              <th className="border border-black px-2 py-2 text-left">Player 1</th>
              <th className="border border-black px-2 py-2 text-left">Player 2</th>
              <th className="border border-black px-2 py-2 text-left">Player 3</th>
              <th className="border border-black px-2 py-2 text-left">Player 4</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5, 6].map((round) => (
              <tr key={round}>
                <td className="border border-black px-2 py-4 font-semibold">Round {round}</td>
                <td className="border border-black px-2 py-4" />
                <td className="border border-black px-2 py-4" />
                <td className="border border-black px-2 py-4" />
                <td className="border border-black px-2 py-4" />
              </tr>
            ))}
            <tr>
              <td className="border border-black px-2 py-3 font-bold">Total</td>
              <td className="border border-black px-2 py-3" />
              <td className="border border-black px-2 py-3" />
              <td className="border border-black px-2 py-3" />
              <td className="border border-black px-2 py-3" />
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
