"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { Grid } from "@/lib/boggle";
import { Trie } from "@/lib/dictionary";
import { solveBoard, SolvedWord } from "@/lib/solver";
import { recordGameHistory } from "@/lib/game-history";
import { buildDailyMissions } from "@/lib/daily-missions";
import { getBoardActionTip } from "@/lib/daily-tip";
import { INDEXABLE_WORDS } from "@/lib/indexable-words";
import { shareCardImage, generateShareCard } from "@/lib/shareCard";
import { buildBoardUrl } from "@/lib/board-link";
import Confetti from "./Confetti";
import DailyMissionPanel from "./DailyMissionPanel";
import TodayTipCard from "./TodayTipCard";
import { trackEvent } from "@/lib/analytics";
import { loadGameHistory, summarizeGameHistory } from "@/lib/game-history";
import MissedWordPathPreview from "./MissedWordPathPreview";
import ProgressiveHint from "./ProgressiveHint";
import { challengeBoardKey, encodeChallengeEntries, getChallengeName, recordChallengeEntry, saveChallengeName } from "@/lib/friend-challenge";
import PwaInstallPrompt from "./PwaInstallPrompt";

interface FoundWord {
  word: string;
  score: number;
}

type TrainingHint = {
  label: string;
  detail: string;
};

type MissedCategory = {
  id: string;
  label: string;
  count: number;
  total: number;
  detail: string;
};

type Achievement = {
  id: string;
  label: string;
  detail: string;
};

const PREFIX_PATTERNS = [
  "RE",
  "UN",
  "IN",
  "DIS",
  "PRE",
  "OVER",
  "UNDER",
  "INTER",
  "OUT",
  "TRANS",
  "CON",
  "COM",
];

const SUFFIX_PATTERNS = [
  "ING",
  "ED",
  "ER",
  "EST",
  "LY",
  "NESS",
  "TION",
  "MENT",
  "ABLE",
  "ION",
  "TY",
  "S",
];

const INDEXABLE_WORD_SET = new Set(INDEXABLE_WORDS);

function buildMissedBreakdown(words: SolvedWord[]): MissedCategory[] {
  const categories = [
    { id: "qu", label: "Qu", detail: "Special-case Q tiles and their nearby vowels." },
    { id: "prefix", label: "Prefixes", detail: "RE, UN, IN, PRE, and other starts." },
    { id: "suffix", label: "Suffixes", detail: "ING, ED, ER, LY, and other endings." },
    { id: "long", label: "Long words", detail: "5+ letter words that pay off most." },
    { id: "quick", label: "Quick grabs", detail: "Short, easy words you can take early." },
  ];

  const counts = new Map<string, number>(categories.map((category) => [category.id, 0]));

  for (const { word } of words) {
    const upper = word.toUpperCase();
    if (upper.includes("QU")) counts.set("qu", (counts.get("qu") || 0) + 1);
    if (PREFIX_PATTERNS.some((pattern) => upper.startsWith(pattern) || upper.includes(pattern))) {
      counts.set("prefix", (counts.get("prefix") || 0) + 1);
    }
    if (SUFFIX_PATTERNS.some((pattern) => upper.endsWith(pattern))) {
      counts.set("suffix", (counts.get("suffix") || 0) + 1);
    }
    if (upper.length >= 6) {
      counts.set("long", (counts.get("long") || 0) + 1);
    } else if (upper.length <= 4) {
      counts.set("quick", (counts.get("quick") || 0) + 1);
    }
  }

  return categories.map((category) => ({
    ...category,
    count: counts.get(category.id) || 0,
    total: words.length,
  }));
}

interface ResultScreenProps {
  grid: Grid;
  trie: Trie | null;
  foundWords: FoundWord[];
  totalScore: number;
  mode: "play" | "daily";
  sessionMode?: "timed" | "zen";
  dateLabel?: string;
  streak?: number;
  bestCombo?: number;
  onPlayAgain?: () => void;
}

export default function ResultScreen({
  grid,
  trie,
  foundWords,
  totalScore,
  mode,
  sessionMode = "timed",
  dateLabel,
  streak,
  bestCombo,
  onPlayAgain,
}: ResultScreenProps) {
  const [showMissed, setShowMissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [challengeCopied, setChallengeCopied] = useState(false);
  const [reviewCopied, setReviewCopied] = useState(false);
  const [challengeName, setChallengeName] = useState("");
  const [challengeSaved, setChallengeSaved] = useState(false);
  const [fireConfetti, setFireConfetti] = useState(false);
  const [cardLoading, setCardLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const hasDictionary = Boolean(trie);
  const recordedRef = useRef(false);

  // Trigger confetti when result screen mounts with a good score
  useEffect(() => {
    if (foundWords.length > 0) {
      setFireConfetti(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const allWords: SolvedWord[] = useMemo(() => {
    if (!trie) return [];
    return solveBoard(grid, trie);
  }, [grid, trie]);

  const foundSet = useMemo(
    () => new Set(foundWords.map((w) => w.word)),
    [foundWords]
  );

  const missedWords = useMemo(
    () => (hasDictionary ? allWords.filter((w) => !foundSet.has(w.word)) : []),
    [allWords, foundSet, hasDictionary]
  );

  const bestMissedWords = useMemo(
    () => missedWords.slice().sort((a, b) => b.score - a.score).slice(0, 6),
    [missedWords]
  );

  const missedBreakdown = useMemo(
    () => buildMissedBreakdown(missedWords),
    [missedWords]
  );

  const topMissedCategory = useMemo(
    () => [...missedBreakdown].sort((a, b) => b.count - a.count)[0],
    [missedBreakdown]
  );

  const bestFoundWord = useMemo(
    () =>
      [...foundWords].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.word.length - a.word.length;
      })[0],
    [foundWords]
  );

  const longestFoundWord = useMemo(
    () =>
      [...foundWords].sort((a, b) => {
        if (b.word.length !== a.word.length) return b.word.length - a.word.length;
        return b.score - a.score;
      })[0],
    [foundWords]
  );

  const maxPossible = useMemo(
    () => (hasDictionary ? allWords.reduce((s, w) => s + w.score, 0) : 0),
    [allWords, hasDictionary]
  );

  const challengePath = useMemo(
    () =>
      buildBoardUrl("/challenge", grid, {
        score: totalScore,
        found: foundWords.length,
        max: maxPossible,
        mode,
        session: sessionMode,
        date: dateLabel,
      }),
    [grid, totalScore, foundWords.length, maxPossible, mode, sessionMode, dateLabel]
  );
  const solverPath = useMemo(() => buildBoardUrl("/solver", grid), [grid]);
  const challengeUrl = useMemo(() => {
    if (typeof window === "undefined") return challengePath;
    const url = new URL(challengePath, window.location.origin);
    const name = getChallengeName() || "You";
    url.searchParams.set("scores", encodeChallengeEntries([{ name, score: totalScore, found: foundWords.length, playedAt: "shared" }]));
    return url.toString();
  }, [challengePath, totalScore, foundWords.length]);

  const dailyChallengeLabel = mode === "daily" ? `Daily ${dateLabel}` : null;

  useEffect(() => {
    setChallengeName(getChallengeName());
  }, []);

  const saveFriendChallenge = () => {
    const name = challengeName.trim() || "You";
    saveChallengeName(name);
    recordChallengeEntry(challengeBoardKey(grid), {
      name,
      score: totalScore,
      found: foundWords.length,
      playedAt: new Date().toISOString(),
    });
    setChallengeSaved(true);
    setTimeout(() => setChallengeSaved(false), 2200);
    trackEvent("friend_challenge_score_saved", { board_size: grid.length });
  };
  const solverUrl = useMemo(
    () =>
      typeof window !== "undefined"
        ? new URL(solverPath, window.location.origin).toString()
        : solverPath,
    [solverPath]
  );

  const trainingHint = useMemo<TrainingHint | null>(() => {
    if (!hasDictionary || missedWords.length === 0 || !topMissedCategory || topMissedCategory.count === 0) return null;

    if (topMissedCategory.id === "qu") {
      return {
        label: "Training focus: Qu",
        detail: "You missed several Qu words. Next round, check every Q tile first.",
      };
    }

    if (topMissedCategory.id === "prefix") {
      return {
        label: "Training focus: Prefixes",
        detail: "You missed words built from shared prefixes. Scan for stems you can extend into whole families.",
      };
    }

    if (topMissedCategory.id === "suffix") {
      return {
        label: "Training focus: Suffixes",
        detail: "You missed words that end in common suffixes. Look for base words that can stretch into endings.",
      };
    }

    if (topMissedCategory.id === "long") {
      return {
        label: "Training focus: Long words",
        detail: "Longer scoring words were left behind. Prioritize 5+ letter paths earlier in the next game.",
      };
    }

    return {
      label: "Training focus: Quick grabs",
      detail: "Several easy words were available. Start the next board with a quick sweep before hunting long words.",
    };
  }, [hasDictionary, missedWords.length, topMissedCategory]);

  const trainingHref = useMemo(() => {
    if (!topMissedCategory) return "/weekly";
    return `/training?focus=${topMissedCategory.id}`;
  }, [topMissedCategory]);

  const percentage = maxPossible > 0 ? Math.round((totalScore / maxPossible) * 100) : 0;
  const personalAverage = useMemo(() => {
    if (typeof window === "undefined") return 0;
    return summarizeGameHistory(loadGameHistory()).averageScore;
  }, []);

  const [displayScore, setDisplayScore] = useState(0);
  useEffect(() => {
    const end = totalScore;
    if (end <= 0) {
      setDisplayScore(0);
      return;
    }
    const duration = 850;
    const startTime = performance.now();
    const update = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const current = Math.floor(end * (1 - Math.pow(2, -10 * progress)));
      setDisplayScore(current);
      if (progress < 1) requestAnimationFrame(update);
      else setDisplayScore(end);
    };
    const id = requestAnimationFrame(update);
    return () => cancelAnimationFrame(id);
  }, [totalScore]);

  const tier = useMemo(() => {
    if (percentage >= 45 || totalScore >= 300) {
      return {
        title: "GRANDMASTER",
        badge: "👑",
        stars: 5,
        color: "text-amber-400 border-amber-500/40 bg-amber-500/10 shadow-amber-500/20",
        desc: "Exceptional board vision! You dominated the deepest word trails.",
      };
    }
    if (percentage >= 30 || totalScore >= 180) {
      return {
        title: "EXPERT",
        badge: "💎",
        stars: 4,
        color: "text-indigo-400 border-indigo-500/40 bg-indigo-500/10 shadow-indigo-500/20",
        desc: "High pattern mastery! Superb word-spotting agility.",
      };
    }
    if (percentage >= 18 || totalScore >= 90) {
      return {
        title: "SHARP EYE",
        badge: "⚡",
        stars: 3,
        color: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10 shadow-emerald-500/20",
        desc: "Great speed! You snatched key combinations and families.",
      };
    }
    if (percentage >= 8 || totalScore >= 35) {
      return {
        title: "EXPLORER",
        badge: "🌟",
        stars: 2,
        color: "text-sky-400 border-sky-500/40 bg-sky-500/10 shadow-sky-500/20",
        desc: "Solid round! Each board sharpens your vocabulary radar.",
      };
    }
    return {
      title: "APPRENTICE",
      badge: "🌱",
      stars: 1,
      color: "text-slate-300 border-border bg-surface shadow-black/10",
      desc: "Good effort! Scan for common prefixes and suffixes next round.",
    };
  }, [percentage, totalScore]);

  const achievements = useMemo<Achievement[]>(() => {
    const items: Achievement[] = [];
    if (hasDictionary && percentage >= 75) {
      items.push({ id: "perfect-scan", label: "Perfect Scan", detail: `${percentage}% of the board score found.` });
    }
    if (longestFoundWord && longestFoundWord.word.length >= 6) {
      items.push({ id: "long-word", label: "Long Word", detail: `${longestFoundWord.word} was your longest find (${longestFoundWord.word.length} letters).` });
    }
    if (foundWords.some((word) => word.word.toUpperCase().includes("QU"))) {
      items.push({ id: "qu-hunter", label: "Qu Hunter", detail: "You found a word using the Qu tile." });
    }
    if (bestCombo && bestCombo >= 4) {
      items.push({ id: "combo", label: `${bestCombo}x Combo`, detail: "You built a strong run of consecutive finds." });
    }
    return items;
  }, [bestCombo, foundWords, hasDictionary, longestFoundWord, percentage]);

  const dailyMissions = useMemo(
    () => (mode === "daily" && hasDictionary ? buildDailyMissions(allWords, foundWords, bestCombo ?? 0) : []),
    [mode, hasDictionary, allWords, foundWords, bestCombo]
  );
  const boardTip = useMemo(() => getBoardActionTip(grid), [grid]);

  // Generate emoji grid for sharing (like Wordle)
  const shareText = useMemo(() => {
    const header =
      mode === "daily"
        ? `WordGrid Daily · ${dateLabel}`
        : sessionMode === "zen"
        ? "WordGrid Zen Practice"
        : "WordGrid Challenge";
    const lines = [
      header,
      `${tier.badge} ${tier.title} · ${totalScore} pts ${"★".repeat(tier.stars)}`,
      hasDictionary
        ? `🎯 Words: ${foundWords.length}/${allWords.length} (${percentage}%) · ⚡ Combo: ${bestCombo ?? 0}x`
        : `🎯 Words found: ${foundWords.length}`,
    ];

    if (achievements.length > 0) {
      lines.push(`🏆 Achievements: ${achievements.map((achievement) => achievement.label).join(", ")}`);
    }

    if (streak && streak >= 2) {
      lines.push(`🔥 ${streak}-day streak`);
    }
    lines.push("");

    // 4x4 clean visual emoji matrix (top 16 words formatted as a 4x4 grid)
    if (hasDictionary && allWords.length > 0) {
      const top16 = allWords.slice(0, 16);
      for (let i = 0; i < top16.length; i += 4) {
        const row = top16.slice(i, i + 4).map((w) => (foundSet.has(w.word) ? "🟩" : "⬜")).join("");
        lines.push(row);
      }
      lines.push("");
    }

    lines.push("Can you beat my score?");
    lines.push(challengeUrl || "https://wordgrid.games/daily/");
    return lines.join("\n");
  }, [mode, sessionMode, dateLabel, tier, totalScore, percentage, foundWords.length, allWords, foundSet, streak, hasDictionary, bestCombo, challengeUrl, achievements]);

  const handleShare = async () => {
    trackEvent("share_result", { mode, result_type: "text", board_size: grid.length });
    try {
      if (navigator.share) {
        await navigator.share({ text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // user cancelled or clipboard failed
    }
  };

  const handleCopyChallenge = async () => {
    trackEvent("share_result", { mode, result_type: "challenge_link", board_size: grid.length });
    try {
      await navigator.clipboard.writeText(challengeUrl);
      setChallengeCopied(true);
      setTimeout(() => setChallengeCopied(false), 2000);
    } catch {
      // clipboard may be unavailable
    }
  };

  const reviewSummary = useMemo(() => {
    const boardSize = grid.length;
    const focusLabel = topMissedCategory?.label || "Mixed";
    const focusCount = topMissedCategory?.count || 0;
    const sessionLabel = mode === "daily" ? "Daily" : sessionMode === "zen" ? "Zen" : "Timed";
    const lines = [
      `WordGrid review`,
      `${sessionLabel} · ${boardSize}x${boardSize} · ${totalScore}${hasDictionary ? ` / ${maxPossible} (${percentage}%)` : ""}`,
      `Found: ${foundWords.length}${hasDictionary ? ` / ${allWords.length}` : ""}`,
    ];

    if (bestCombo && bestCombo > 1) {
      lines.push(`Best combo: x${bestCombo}`);
    }
    if (streak && streak > 1) {
      lines.push(`Streak: ${streak}`);
    }
    lines.push(`Training focus: ${focusLabel}${focusCount ? ` (${focusCount})` : ""}`);

    if (bestMissedWords.length > 0) {
      lines.push(`Best missed: ${bestMissedWords.map((word) => word.word).join(", ")}`);
    }

    lines.push(`Challenge: ${challengeUrl}`);
    return lines.join("\n");
  }, [grid.length, mode, sessionMode, totalScore, hasDictionary, maxPossible, percentage, foundWords.length, allWords.length, bestCombo, streak, topMissedCategory, bestMissedWords, challengeUrl]);

  const handleCopyReview = async () => {
    try {
      await navigator.clipboard.writeText(reviewSummary);
      setReviewCopied(true);
      setTimeout(() => setReviewCopied(false), 2000);
    } catch {
      // clipboard may be unavailable
    }
  };

  const handleShareCard = async () => {
    trackEvent("share_result", { mode, result_type: "image", board_size: grid.length });
    setCardLoading(true);
    try {
        await shareCardImage({
          grid,
          totalScore,
          maxScore: maxPossible,
          foundCount: foundWords.length,
          totalCount: allWords.length,
          percentage,
          mode,
          dateLabel,
          bestCombo,
        });
    } catch {
      // fallback to text share
      handleShare();
    } finally {
      setCardLoading(false);
    }
  };

  const handlePreviewCard = async () => {
    if (previewUrl) {
      setPreviewUrl(null);
      return;
    }
    setCardLoading(true);
    try {
        const blob = await generateShareCard({
        grid,
        totalScore,
        maxScore: maxPossible,
        foundCount: foundWords.length,
        totalCount: allWords.length,
        percentage,
        mode,
        dateLabel,
        bestCombo,
      });
      if (blob) {
        setPreviewUrl(URL.createObjectURL(blob));
      }
    } finally {
      setCardLoading(false);
    }
  };

  useEffect(() => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    recordGameHistory({
      mode,
      sessionMode,
      score: totalScore,
      foundCount: foundWords.length,
      totalCount: allWords.length,
      maxScore: maxPossible,
      percentage,
      bestCombo: bestCombo ?? 0,
      streak,
      dateLabel,
      boardSize: grid.length,
      focusLabel: topMissedCategory?.label,
      focusCount: topMissedCategory?.count,
    });
  }, [mode, sessionMode, totalScore, foundWords.length, allWords.length, maxPossible, percentage, bestCombo, streak, dateLabel, grid.length, topMissedCategory]);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
      <Confetti fire={fireConfetti} />

      {/* Hero Endgame Trophy Showcase */}
      <section className="relative overflow-hidden rounded-3xl border border-border/80 bg-gradient-to-b from-surface via-surface/60 to-bg p-6 sm:p-8 text-center shadow-2xl backdrop-blur-md">
        {/* Ambient Top Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-40 bg-primary/20 blur-3xl rounded-full" />

        {/* Mode Label */}
        <div className="text-xs font-bold uppercase tracking-widest text-text-muted mb-2">
          {mode === "daily" ? `Daily Challenge · ${dateLabel}` : sessionMode === "zen" ? "Zen Practice Complete" : "Round Finished"}
        </div>

        {/* Tier Medal Pill */}
        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-black tracking-wider uppercase shadow-md ${tier.color}`}>
          <span className="text-base">{tier.badge}</span>
          <span>{tier.title}</span>
          <span className="text-amber-400 font-normal tracking-tight">{"★".repeat(tier.stars)}</span>
        </div>

        {/* Rolling Score Counter */}
        <div className="mt-4 flex flex-col items-center">
          <div className="flex items-baseline gap-2">
            <span className="text-6xl sm:text-7xl font-black tabular-nums tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent drop-shadow-md">
              {displayScore}
            </span>
            <span className="text-xl sm:text-2xl font-bold text-primary">pts</span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-md">
            {tier.desc}
          </p>
        </div>

        {/* Triad Performance Metrics */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4 max-w-xl mx-auto text-left">
          <div className="rounded-2xl border border-border/70 bg-bg/60 p-3 sm:p-4 text-center">
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-text-muted">Found Words</div>
            <div className="mt-1 text-lg sm:text-2xl font-black text-text">{foundWords.length}</div>
            <div className="text-[10px] text-text-dim mt-0.5">{hasDictionary ? `${percentage}% score` : "recorded"}</div>
          </div>

          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 sm:p-4 text-center">
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">👑 MVP Word</div>
            <div className="mt-1 text-base sm:text-xl font-black text-amber-900 dark:text-amber-300 truncate font-mono">
              {bestFoundWord ? bestFoundWord.word : "—"}
            </div>
            <div className="text-[10px] text-amber-700/80 dark:text-amber-400/80 mt-0.5">
              {bestFoundWord ? `+${bestFoundWord.score} pts` : "No scored word"}
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-bg/60 p-3 sm:p-4 text-center">
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-text-muted">⚡ Best Combo</div>
            <div className="mt-1 text-lg sm:text-2xl font-black text-primary">
              {(bestCombo ?? 0) > 0 ? `x${bestCombo}` : "—"}
            </div>
            <div className="text-[10px] text-text-dim mt-0.5">Consecutive run</div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {onPlayAgain && (
            <button
              onClick={onPlayAgain}
              className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold text-base shadow-xl shadow-primary/30 transition hover:scale-105 active:scale-95"
            >
              {mode === "daily" ? "Play Random Board" : "Play Again"}
            </button>
          )}

          <button
            onClick={handleShareCard}
            disabled={cardLoading}
            className="flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-hover text-text font-bold text-sm transition active:scale-95 shadow-md"
          >
            <span>📤</span>
            <span>{cardLoading ? "Generating..." : "Share Card"}</span>
          </button>

          {trainingHint && (
            <a
              href={trainingHref}
              onClick={() => trackEvent("training_recommendation_open", { focus: topMissedCategory?.id ?? "general", destination: trainingHref })}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl border border-border bg-surface hover:bg-surface-hover text-text font-bold text-sm transition active:scale-95"
            >
              <span>🎯</span>
              <span>Sprint Drill</span>
            </a>
          )}
        </div>
      </section>

      <PwaInstallPrompt />

      {achievements.length > 0 && (
        <section className="w-full rounded-2xl border border-primary/20 bg-primary/10 p-4 sm:p-5">
          <div className="text-xs font-semibold uppercase tracking-wide text-primary">
            Board achievements
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((achievement) => (
              <div key={achievement.id} className="rounded-xl bg-bg/50 p-3">
                <div className="font-semibold text-text">{achievement.label}</div>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">{achievement.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border border-border bg-surface/35 p-5 shadow-lg shadow-black/5 sm:p-6">
            <div className="flex items-center justify-between pb-4 border-b border-border/60">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">Board Potential</span>
              <span className="text-xs font-bold text-primary">
                {hasDictionary ? `${percentage}% achieved (${maxPossible} max)` : ""}
              </span>
            </div>

            {mode === "daily" && dailyMissions.length > 0 && (
              <div className="mt-5">
                <DailyMissionPanel
                  missions={dailyMissions}
                  title="Daily Missions"
                  subtitle="How well you matched today's board-specific goals."
                />
              </div>
            )}

            {mode === "daily" && hasDictionary && (
              <div className="mt-5 rounded-2xl border border-border bg-bg/60 p-4">
                <div className="text-xs uppercase tracking-wide text-text-dim">
                  Daily recap
                </div>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  <div>
                    <div className="text-sm font-semibold text-text">Best grabs</div>
                    <p className="mt-1 text-sm text-text-muted">
                      {bestFoundWord
                        ? `${bestFoundWord.word} leads your score.`
                        : "No scored word yet."}
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-text">Missed shape</div>
                    <p className="mt-1 text-sm text-text-muted">
                      {topMissedCategory
                        ? `You left ${topMissedCategory.count} ${topMissedCategory.label.toLowerCase()}.`
                        : "You caught most of the obvious board shape."}
                    </p>
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-text">Next step</div>
                    <p className="mt-1 text-sm text-text-muted">
                      Open the solver and then review a matching word list to lock in the pattern.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {hasDictionary && (
              <div className="mt-5">
                <div className="h-3 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary-hover transition-all duration-700"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-border bg-bg/70 p-3 text-center">
                <div className="text-2xl font-bold text-success">{foundWords.length}</div>
                <div className="text-xs uppercase tracking-wide text-text-dim">Found</div>
              </div>
              <div className="rounded-2xl border border-border bg-bg/70 p-3 text-center">
                <div className="text-2xl font-bold text-danger">{missedWords.length}</div>
                <div className="text-xs uppercase tracking-wide text-text-dim">Missed</div>
              </div>
              <div className="rounded-2xl border border-border bg-bg/70 p-3 text-center">
                <div className="text-2xl font-bold text-text">{allWords.length}</div>
                <div className="text-xs uppercase tracking-wide text-text-dim">Total</div>
              </div>
              <div className="rounded-2xl border border-border bg-bg/70 p-3 text-center">
                <div className="text-2xl font-bold text-primary">
                  {bestCombo && bestCombo > 0 ? `x${bestCombo}` : "—"}
                </div>
                <div className="text-xs uppercase tracking-wide text-text-dim">Best Combo</div>
              </div>
            </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleShareCard}
              disabled={cardLoading}
              className="min-w-[140px] flex-1 rounded-xl bg-primary px-6 py-3 text-lg font-semibold transition hover:bg-primary-hover active:scale-[0.98] disabled:opacity-50"
            >
              {cardLoading ? "Generating…" : "Share Image"}
            </button>
            <button
              onClick={handleShare}
              className="rounded-xl bg-surface px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-surface-hover"
            >
              {copied ? "Copied!" : "Share Text (Emoji)"}
            </button>
            <button
              onClick={handleCopyChallenge}
              className="rounded-xl bg-surface px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-surface-hover"
            >
              {challengeCopied ? "Link Copied!" : "Challenge Link"}
            </button>
            <button
              onClick={handleCopyReview}
              className="rounded-xl bg-surface px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-surface-hover"
            >
              {reviewCopied ? "Review Copied!" : "Review Text"}
            </button>
            <a
              href={solverUrl}
              className="rounded-xl bg-surface px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-surface-hover"
            >
              Open Solver
            </a>
            <a
              href="/stats/"
              className="rounded-xl bg-surface px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-surface-hover"
            >
              Stats
            </a>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4 sm:p-5">
            <div className="text-xs font-semibold uppercase tracking-wide text-primary">Challenge a friend</div>
            <p className="mt-1 text-sm text-text-muted">Save your score, then send the challenge link so a friend can play the exact same board.</p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={challengeName}
                onChange={(event) => setChallengeName(event.target.value)}
                maxLength={24}
                placeholder="Your name"
                aria-label="Your challenge name"
                className="min-w-0 flex-1 rounded-xl border border-border bg-bg/70 px-3 py-2 text-sm outline-none focus:border-primary"
              />
              <button onClick={saveFriendChallenge} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-hover">
                {challengeSaved ? "Score saved" : "Save score"}
              </button>
            </div>
          </div>

          <div className="w-full">
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-text-muted">
              Your Words ({foundWords.length})
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {foundWords
                .slice()
                .sort((a, b) => b.score - a.score)
                .map((w, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-success-bg/40 px-2.5 py-1 font-mono text-sm text-success"
                  >
                    {w.word} <span className="text-xs text-success">{w.score}</span>
                  </span>
                ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <TodayTipCard
            tip={boardTip}
            grid={grid}
            primaryHref="/guides/word-pattern-library/"
            primaryLabel="Study this pattern"
            secondaryHref="/play/"
            secondaryLabel="Practice another round"
            tertiaryHref="/solver/"
            tertiaryLabel="Review in solver"
            compact
          />

          {hasDictionary && (
            <div className="w-full rounded-2xl border border-border bg-surface/40 p-4 sm:p-5">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-text-muted">
                Game Review
              </h3>
              <div className="grid gap-3">
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {missedBreakdown.map((item) => {
                    const pct = missedWords.length > 0 ? Math.round((item.count / missedWords.length) * 100) : 0;
                    return (
                      <div key={item.id} className="rounded-xl bg-bg/60 p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-xs uppercase tracking-wide text-text-dim">{item.label}</div>
                            <div className="mt-1 text-lg font-bold text-primary">{item.count}</div>
                          </div>
                          <div className="rounded-full bg-surface px-2 py-1 text-xs font-semibold text-text-muted">
                            {pct}%
                          </div>
                        </div>
                        <p className="mt-2 text-xs text-text-muted leading-relaxed">
                          {item.detail}
                        </p>
                        <div className="mt-3 h-2 rounded-full bg-surface overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-primary via-indigo-400 to-success"
                            style={{ width: `${Math.max(8, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-surface/60 p-3">
                    <div className="text-xs uppercase tracking-wide text-text-muted">
                      Best found
                    </div>
                    <div className="mt-1 font-semibold text-success">
                      {bestFoundWord ? `${bestFoundWord.word} (${bestFoundWord.score})` : "—"}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface/60 p-3">
                    <div className="text-xs uppercase tracking-wide text-text-muted">
                      Longest found
                    </div>
                    <div className="mt-1 font-semibold text-primary">
                      {longestFoundWord ? `${longestFoundWord.word} (${longestFoundWord.word.length})` : "—"}
                    </div>
                  </div>
                  <div className="rounded-xl bg-surface/60 p-3">
                    <div className="text-xs uppercase tracking-wide text-text-muted">
                      Best missed
                    </div>
                    <div className="mt-1 font-semibold text-danger">
                      {bestMissedWords[0] ? `${bestMissedWords[0].word} (${bestMissedWords[0].score})` : "—"}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-surface/60 p-3">
                  <div className="mb-1 text-xs uppercase tracking-wide text-text-muted">
                    Best missed words
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {bestMissedWords.length > 0 ? (
                      bestMissedWords.map((w) => {
                        const wordLower = w.word.toLowerCase();
                        const content = (
                          <>
                            {w.word}
                            <span className="ml-1 text-xs text-danger/70">{w.score}</span>
                          </>
                        );

                        return INDEXABLE_WORD_SET.has(wordLower) ? (
                          <a
                            key={w.word}
                            href={`/words/${wordLower}/`}
                            className="rounded-md bg-danger-bg/30 px-2.5 py-1 font-mono text-sm text-danger transition hover:bg-danger-bg/50"
                          >
                            {content}
                          </a>
                        ) : (
                          <span
                            key={w.word}
                            className="rounded-md bg-danger-bg/30 px-2.5 py-1 font-mono text-sm text-danger"
                          >
                            {content}
                          </span>
                        );
                      })
                    ) : (
                      <span className="text-sm text-text-muted">No missed words to review.</span>
                    )}
                  </div>
                </div>
                {bestMissedWords.length > 0 && (
                  <div className="rounded-xl bg-surface/60 p-3">
                    <div className="mb-2 text-xs uppercase tracking-wide text-text-muted">Progressive hint</div>
                    <p className="mb-2 text-xs text-text-muted">Start with length, then reveal the first letter only if you need it.</p>
                    <ProgressiveHint word={bestMissedWords[0]} />
                  </div>
                )}
                <div className="rounded-xl bg-surface/60 p-3">
                  <div className="mb-1 text-xs uppercase tracking-wide text-text-muted">
                    Next focus
                  </div>
                  {trainingHint ? (
                    <div className="space-y-1">
                      <div className="font-semibold text-primary">{trainingHint.label}</div>
                      <p className="text-sm leading-relaxed text-text-muted">
                        {trainingHint.detail}
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-text-muted">
                      Great scan. Try the next board and keep building speed.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {hasDictionary && trainingHint && (
            <div className="w-full border-l-2 border-primary bg-primary/5 px-4 py-3">
              <div className="text-xs font-semibold uppercase tracking-wide text-primary">Next practice</div>
              <div className="mt-1 font-semibold text-text">{trainingHint.label}</div>
              <p className="mt-1 text-sm text-text-muted leading-relaxed">{trainingHint.detail}</p>
            </div>
          )}

          {hasDictionary && bestMissedWords.length > 0 && (
            <MissedWordPathPreview grid={grid} words={bestMissedWords} />
          )}

          {previewUrl && (
            <div className="w-full">
              <div className="mb-1 text-xs text-text-dim">Preview (long-press to save):</div>
              {/* Blob preview URLs are a good fit for a plain img tag here. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Share card preview"
                className="w-full rounded-xl border border-border"
              />
              <button
                onClick={() => setPreviewUrl(null)}
                className="mt-1 text-xs text-text-dim hover:text-text-muted"
              >
                Close preview
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Missed words */}
      {hasDictionary && missedWords.length > 0 && (
        <div className="w-full">
          <button
            onClick={() => setShowMissed(!showMissed)}
            className="mb-2 text-sm font-semibold uppercase tracking-wide text-text-muted transition hover:text-text"
          >
            {showMissed ? "▼" : "▶"} Missed Words ({missedWords.length})
          </button>
          {showMissed && (
            <div className="flex flex-wrap gap-1.5">
              {missedWords.map((w, i) => {
                const wordLower = w.word.toLowerCase();
                const content = (
                  <>
                    {w.word} <span className="text-xs text-danger/60">{w.score}</span>
                  </>
                );

                return INDEXABLE_WORD_SET.has(wordLower) ? (
                  <a
                    key={i}
                    href={`/words/${wordLower}/`}
                    className="rounded-md bg-danger-bg/30 px-2.5 py-1 font-mono text-sm text-danger/80 transition hover:bg-danger-bg/50 hover:text-danger"
                  >
                    {content}
                  </a>
                ) : (
                  <span
                    key={i}
                    className="rounded-md bg-danger-bg/30 px-2.5 py-1 font-mono text-sm text-danger/80"
                  >
                    {content}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      )}

      <section className="w-full rounded-2xl border border-border bg-surface/40 p-4 sm:p-5">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-text-muted">
          Keep playing
        </h3>
        <p className="mt-2 text-sm text-text-muted">
          Review this board, compare a shared challenge, or start the next daily puzzle.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={solverUrl}
            onClick={() => trackEvent("result_next_action", { action: "solver", mode, board_size: grid.length })}
            className="rounded-xl bg-primary px-5 py-3 font-semibold transition hover:bg-primary-hover"
          >
            Review in Solver
          </a>
          <a
            href={challengeUrl}
            onClick={() => trackEvent("result_next_action", { action: mode === "daily" ? "daily_challenge" : "challenge", mode, board_size: grid.length })}
            className="rounded-xl bg-surface px-5 py-3 font-semibold transition hover:bg-surface-hover"
          >
            {dailyChallengeLabel ? "Challenge Today's Daily" : "Open Challenge"}
          </a>
          {mode !== "daily" && (
            <a
              href="/daily/"
              onClick={() => trackEvent("result_next_action", { action: "daily", mode, board_size: grid.length })}
              className="rounded-xl bg-surface px-5 py-3 font-semibold transition hover:bg-surface-hover"
            >
              Play Today&apos;s Daily
            </a>
          )}
          {mode === "daily" && (
            <Link
              href="/daily/archive/"
              onClick={() => trackEvent("result_next_action", { action: "daily_archive", mode, board_size: grid.length })}
              className="rounded-xl bg-surface px-5 py-3 font-semibold transition hover:bg-surface-hover"
            >
              Replay a Daily Board
            </Link>
          )}
          <a
            href="/stats/"
            onClick={() => trackEvent("result_next_action", { action: "stats", mode, board_size: grid.length })}
            className="rounded-xl bg-surface px-5 py-3 font-semibold transition hover:bg-surface-hover"
          >
            View Stats
          </a>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        {onPlayAgain && (
          <button
            onClick={onPlayAgain}
            className="rounded-xl bg-primary px-6 py-3 font-semibold transition hover:bg-primary-hover"
          >
            {mode === "daily" ? "Play Random" : "New Game"}
          </button>
        )}
        {/* A full navigation also resets the completed game when already on /. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="rounded-xl bg-surface px-6 py-3 font-semibold transition hover:bg-surface-hover"
        >
          Home
        </a>
        {mode === "daily" && (
          <a
            href="/daily/"
            onClick={() => trackEvent("result_next_action", { action: "daily_return", mode, board_size: grid.length })}
            className="rounded-xl bg-surface px-6 py-3 font-semibold transition hover:bg-surface-hover"
          >
            Return Tomorrow
          </a>
        )}
      </div>
    </div>
  );
}
