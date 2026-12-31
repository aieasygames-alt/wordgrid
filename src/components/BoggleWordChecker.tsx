"use client";

import { FormEvent, useEffect, useState } from "react";
import { loadDictionary } from "@/lib/dictionary";
import { scoreWordByRuleset } from "@/lib/boggle-scoring";
import { trackEvent } from "@/lib/analytics";

type CheckStatus = "valid" | "invalid" | "too_short" | "outside_range" | "format";

interface CheckedWordResult {
  word: string;
  status: CheckStatus;
  classicPts: number;
  bigPts: number;
  wordgridPts: number;
}

const MAX_BATCH = 25;
const QUICK_EXAMPLES = ["QUIZ", "EQUAL", "QI", "AUR", "QUARTZ"];

function parseBatch(raw: string): { words: string[]; truncated: boolean } {
  const parts = raw
    .split(/[\s,;]+/)
    .map((part) => part.trim().toUpperCase())
    .filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const part of parts) {
    if (seen.has(part)) continue;
    seen.add(part);
    unique.push(part);
  }
  return {
    words: unique.slice(0, MAX_BATCH),
    truncated: unique.length > MAX_BATCH,
  };
}

export default function BoggleWordChecker({ compact = false }: { compact?: boolean }) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<CheckedWordResult[]>([]);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    loadDictionary().catch(() => {
      // Submit exposes an actionable error if loading fails.
    });
  }, []);

  async function runCheck(rawInput: string) {
    const { words, truncated: wasTruncated } = parseBatch(rawInput);
    setTruncated(wasTruncated);
    setError(null);

    if (!words.length) {
      setResults([]);
      return;
    }

    trackEvent("word_check_submit", { word_length: words[0].length, count: words.length });
    setLoading(true);
    try {
      const dictionary = await loadDictionary();
      const nextResults: CheckedWordResult[] = words.map((word) => {
        if (!/^[A-Z]+$/.test(word)) {
          return { word, status: "format", classicPts: 0, bigPts: 0, wordgridPts: 0 };
        }
        const classicPts = scoreWordByRuleset(word, "classic");
        const bigPts = scoreWordByRuleset(word, "big");
        const wordgridPts = scoreWordByRuleset(word, "wordgrid");

        if (word.length < 3) {
          return { word, status: "too_short", classicPts, bigPts, wordgridPts };
        }
        if (word.length > 6) {
          return { word, status: "outside_range", classicPts, bigPts, wordgridPts: 0 };
        }
        const valid = dictionary.contains(word);
        return {
          word,
          status: valid ? "valid" : "invalid",
          classicPts,
          bigPts,
          wordgridPts: valid ? wordgridPts : 0,
        };
      });

      setResults(nextResults);
      const validCount = nextResults.filter((item) => item.status === "valid").length;
      trackEvent("word_check_result", {
        result: words.length === 1 ? nextResults[0].status : `batch:${validCount}/${words.length}`,
        word_length: words[0].length,
        count: words.length,
      });
    } catch {
      setError("The word list could not load. Please try again.");
      trackEvent("word_check_result", { result: "error", count: words.length });
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runCheck(value);
  }

  function handleQuickCheck(word: string) {
    setValue(word);
    void runCheck(word);
  }

  return (
    <section
      className={`rounded-2xl border border-border bg-surface/50 ${compact ? "p-4 sm:p-5" : "p-5 sm:p-6"}`}
      aria-labelledby="word-checker-title"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 id="word-checker-title" className={`${compact ? "text-lg" : "text-xl"} font-semibold text-text`}>
            Check one or multiple Boggle words
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-text-muted">
            Paste up to {MAX_BATCH} words separated by spaces, commas, or new lines to check WordGrid&apos;s 55,000+ list and compare Classic 4×4, Big 5×5, and WordGrid points.
          </p>
        </div>
        <span className="text-xs font-semibold uppercase tracking-wide text-text-dim">
          Batch up to {MAX_BATCH}
        </span>
      </div>

      <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start" onSubmit={handleSubmit}>
        <label className="sr-only" htmlFor={compact ? "boggle-word-checker-compact" : "boggle-word-checker"}>
          Words to check
        </label>
        {compact ? (
          <input
            id="boggle-word-checker-compact"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2.5 font-mono text-sm uppercase text-text outline-none transition placeholder:font-sans placeholder:normal-case placeholder:text-text-dim focus:border-primary focus:ring-2 focus:ring-primary/30"
            placeholder="e.g. QUIZ, EQUAL, AUR, GARDEN"
            autoComplete="off"
            spellCheck="false"
            maxLength={400}
          />
        ) : (
          <textarea
            id="boggle-word-checker"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            rows={2}
            className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-3 py-2.5 font-mono text-sm uppercase text-text outline-none transition placeholder:font-sans placeholder:normal-case placeholder:text-text-dim focus:border-primary focus:ring-2 focus:ring-primary/30"
            placeholder="Type one or more words, e.g. QUIZ, EQUAL, QI, AUR, GARDEN"
            autoComplete="off"
            spellCheck="false"
            maxLength={600}
          />
        )}
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-white transition hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? "Checking…" : "Check words"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-text-dim">Quick dispute checks:</span>
        {QUICK_EXAMPLES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => handleQuickCheck(example)}
            className="rounded-full border border-border bg-bg px-2.5 py-0.5 font-mono text-xs font-semibold text-text-muted transition hover:border-primary/50 hover:text-primary"
          >
            {example}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-3 rounded-lg bg-danger-bg px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}

      {truncated && (
        <p className="mt-3 text-xs text-accent">
          Only the first {MAX_BATCH} unique words were checked.
        </p>
      )}

      {results.length > 0 && (
        <ul className="mt-4 space-y-2" role="status" aria-live="polite">
          {results.map((item) => {
            const badge =
              item.status === "valid"
                ? { label: "In WordGrid list", cls: "bg-success-bg/70 text-success border-success/30" }
                : item.status === "invalid"
                ? { label: "Not in WordGrid list", cls: "bg-danger-bg/60 text-danger border-danger/30" }
                : item.status === "too_short"
                ? { label: "Too short (<3 letters)", cls: "bg-surface text-text-muted border-border" }
                : item.status === "outside_range"
                ? { label: "7+ letters (outside 3–6 online list)", cls: "bg-surface text-accent border-accent/30" }
                : { label: "Letters only (A–Z)", cls: "bg-surface text-text-muted border-border" };

            return (
              <li
                key={item.word}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-bg/70 px-3.5 py-2.5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-text">{item.word}</span>
                  <span className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${badge.cls}`}>
                    {badge.label}
                  </span>
                </div>
                {(item.status === "valid" || item.status === "outside_range") && (
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                    <span className="rounded bg-surface px-2 py-0.5 text-text-muted">
                      Classic: {item.classicPts}p
                    </span>
                    <span className="rounded bg-surface px-2 py-0.5 text-text-muted">
                      Big 5×5: {item.bigPts}p
                    </span>
                    {item.status === "valid" && (
                      <span className="rounded bg-primary/15 px-2 py-0.5 text-primary">
                        WordGrid: {item.wordgridPts}p
                      </span>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-3 text-xs leading-relaxed text-text-dim">
        A word still must trace through adjacent tiles without reusing a tile. Qu counts as one tile (two letters). Tabletop 7+ letter words are scored above for reference, while WordGrid Online checks its built-in 3–6 letter dictionary.
      </p>
    </section>
  );
}
