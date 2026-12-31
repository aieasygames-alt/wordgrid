import { scoreWord } from "./boggle";

export type ScoringRuleset = "classic" | "big" | "wordgrid";

export type ScoringLengthKey = 3 | 4 | 5 | 6 | 7 | 8;

export interface RulesetTableRow {
  key: ScoringLengthKey;
  label: string;
  points: number;
  playable: boolean;
}

export interface RulesetConfig {
  id: ScoringRuleset;
  label: string;
  shortLabel: string;
  minLength: number;
  maxGameplayLength: number | null;
  note: string;
  table: RulesetTableRow[];
}

export const RULESET_CONFIG: Record<ScoringRuleset, RulesetConfig> = {
  classic: {
    id: "classic",
    label: "Classic 4×4 Boggle",
    shortLabel: "Classic 4×4",
    minLength: 3,
    maxGameplayLength: null,
    note: "Standard tabletop rules for 4×4 Boggle: 3+ letters score, duplicate words cancel in multiplayer.",
    table: [
      { key: 3, label: "3 letters", points: 1, playable: true },
      { key: 4, label: "4 letters", points: 1, playable: true },
      { key: 5, label: "5 letters", points: 2, playable: true },
      { key: 6, label: "6 letters", points: 3, playable: true },
      { key: 7, label: "7 letters", points: 5, playable: true },
      { key: 8, label: "8+ letters", points: 11, playable: true },
    ],
  },
  big: {
    id: "big",
    label: "Big Boggle (5×5 / 6×6)",
    shortLabel: "Big 5×5",
    minLength: 4,
    maxGameplayLength: null,
    note: "Standard tabletop Big Boggle rules: 4-letter minimum (3-letter words score 0).",
    table: [
      { key: 3, label: "3 letters", points: 0, playable: false },
      { key: 4, label: "4 letters", points: 1, playable: true },
      { key: 5, label: "5 letters", points: 2, playable: true },
      { key: 6, label: "6 letters", points: 3, playable: true },
      { key: 7, label: "7 letters", points: 5, playable: true },
      { key: 8, label: "8+ letters", points: 11, playable: true },
    ],
  },
  wordgrid: {
    id: "wordgrid",
    label: "WordGrid Online",
    shortLabel: "WordGrid",
    minLength: 3,
    maxGameplayLength: 6,
    note: "WordGrid's browser game rewards longer finds more heavily across its 3–6 letter dictionary.",
    table: [
      { key: 3, label: "3 letters", points: 1, playable: true },
      { key: 4, label: "4 letters", points: 2, playable: true },
      { key: 5, label: "5 letters", points: 4, playable: true },
      { key: 6, label: "6 letters", points: 6, playable: true },
      { key: 7, label: "7 letters", points: 0, playable: false },
      { key: 8, label: "8+ letters", points: 0, playable: false },
    ],
  },
};

export function scoreWordByRuleset(word: string, ruleset: ScoringRuleset): number {
  const cleaned = word.replace(/[^a-zA-Z]/g, "").toUpperCase();
  const len = cleaned.length;
  if (len < RULESET_CONFIG[ruleset].minLength) return 0;

  if (ruleset === "wordgrid") {
    return len <= 6 ? scoreWord(cleaned) : 0;
  }

  if (ruleset === "big" && len === 3) return 0;
  if (len === 3 || len === 4) return 1;
  if (len === 5) return 2;
  if (len === 6) return 3;
  if (len === 7) return 5;
  return 11;
}

export function parseWordListInput(raw: string): string[] {
  const tokens = raw.split(/[\s,;]+/);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const token of tokens) {
    const cleaned = token.replace(/[^a-zA-Z]/g, "").toUpperCase();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    result.push(cleaned);
  }

  return result;
}

export type WordScoreStatus = "scored" | "duplicate" | "too_short" | "outside_range";

export interface ScoredWordEntry {
  word: string;
  length: number;
  points: number;
  status: WordScoreStatus;
}

export interface ScoredPlayerResult {
  name: string;
  entries: ScoredWordEntry[];
  total: number;
  scoredCount: number;
  duplicateCount: number;
}

export interface MultiplayerRoundResult {
  players: ScoredPlayerResult[];
  sharedDuplicates: string[];
  winnerIndices: number[];
}

export function scoreMultiplayerRound(
  players: Array<{ name: string; rawWords: string }>,
  ruleset: ScoringRuleset,
  options?: { cancelDuplicates?: boolean }
): MultiplayerRoundResult {
  const shouldCancel = players.length >= 2 && options?.cancelDuplicates !== false;
  const parsedByPlayer = players.map((player) => parseWordListInput(player.rawWords));
  const counts = new Map<string, number>();

  for (const list of parsedByPlayer) {
    for (const word of list) {
      counts.set(word, (counts.get(word) ?? 0) + 1);
    }
  }

  const sharedDuplicates = shouldCancel
    ? [...counts.entries()]
        .filter(([, count]) => count >= 2)
        .map(([word]) => word)
        .sort()
    : [];
  const duplicateSet = new Set(sharedDuplicates);
  const config = RULESET_CONFIG[ruleset];

  const scoredPlayers: ScoredPlayerResult[] = players.map((player, index) => {
    const entries: ScoredWordEntry[] = parsedByPlayer[index].map((word) => {
      const length = word.length;
      if (length < config.minLength) {
        return { word, length, points: 0, status: "too_short" };
      }
      if (config.maxGameplayLength !== null && length > config.maxGameplayLength) {
        return { word, length, points: 0, status: "outside_range" };
      }
      if (shouldCancel && duplicateSet.has(word)) {
        return { word, length, points: 0, status: "duplicate" };
      }
      return {
        word,
        length,
        points: scoreWordByRuleset(word, ruleset),
        status: "scored",
      };
    });

    const total = entries.reduce((sum, entry) => sum + entry.points, 0);
    const scoredCount = entries.filter((entry) => entry.status === "scored").length;
    const duplicateCount = entries.filter((entry) => entry.status === "duplicate").length;

    return {
      name: player.name.trim() || `Player ${index + 1}`,
      entries,
      total,
      scoredCount,
      duplicateCount,
    };
  });

  const maxScore = Math.max(0, ...scoredPlayers.map((player) => player.total));
  const hasAnyWords = scoredPlayers.some((player) => player.entries.length > 0);
  const winnerIndices =
    hasAnyWords && maxScore > 0
      ? scoredPlayers
          .map((player, index) => (player.total === maxScore ? index : -1))
          .filter((index) => index >= 0)
      : [];

  return { players: scoredPlayers, sharedDuplicates, winnerIndices };
}

export function scoreCountTally(
  counts: Record<ScoringLengthKey, number>,
  ruleset: ScoringRuleset
): number {
  return RULESET_CONFIG[ruleset].table.reduce((sum, row) => {
    if (!row.playable) return sum;
    const count = Math.max(0, Math.floor(counts[row.key] || 0));
    return sum + count * row.points;
  }, 0);
}
