import { generateSizedGrid, Grid } from "./boggle";

function mulberry32(seed: number) {
  let state = seed | 0;
  return function () {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function normalizeTileLetter(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z]/g, "").toUpperCase();
  if (!cleaned) return "";
  if (cleaned === "Q" || cleaned.startsWith("QU")) return "Qu";
  return cleaned.slice(0, 1);
}

export function updateGridCell(grid: Grid, row: number, col: number, rawValue: string): Grid {
  const letter = normalizeTileLetter(rawValue);
  return grid.map((r, rIdx) =>
    r.map((cell, cIdx) => (rIdx === row && cIdx === col ? { ...cell, letter } : cell))
  );
}

export function tokenizeWordForGrid(word: string): string[] | null {
  const cleaned = word.trim().toUpperCase();
  if (!/^[A-Z]+$/.test(cleaned) || cleaned.length < 3) return null;

  const tokens: string[] = [];
  for (let i = 0; i < cleaned.length; i++) {
    if (cleaned[i] === "Q") {
      if (cleaned[i + 1] === "U") {
        tokens.push("Qu");
        i++;
      } else {
        // Boggle boards use Qu tiles, so a standalone Q cannot be placed cleanly.
        return null;
      }
    } else {
      tokens.push(cleaned[i]);
    }
  }
  return tokens;
}

export function parseBoardLetters(input: string, size: number): Grid | null {
  const totalCells = size * size;
  const trimmed = input.trim();
  if (!trimmed) return null;

  let tokens: string[] = [];
  if (/[\s,;.]/.test(trimmed)) {
    const parts = trimmed.split(/[\s,;.]+/).filter(Boolean);
    for (const part of parts) {
      const normalized = normalizeTileLetter(part);
      if (!normalized) return null;
      tokens.push(normalized);
    }
  } else {
    const upper = trimmed.toUpperCase();
    if (!/^[A-Z]+$/.test(upper)) return null;
    for (let i = 0; i < upper.length; i++) {
      if (upper[i] === "Q") {
        if (upper[i + 1] === "U") {
          tokens.push("Qu");
          i++;
        } else {
          tokens.push("Qu");
        }
      } else {
        tokens.push(upper[i]);
      }
    }
  }

  if (tokens.length !== totalCells) return null;

  return Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => ({
      row,
      col,
      letter: tokens[row * size + col],
    }))
  );
}

const DIRECTIONS: Array<[number, number]> = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1],
];

function shuffleInPlace<T>(items: T[], rand: () => number): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function canTraceWordOnGrid(grid: Grid, word: string): boolean {
  const tokens = tokenizeWordForGrid(word);
  if (!tokens) return false;
  const size = grid.length;
  const visited = Array.from({ length: size }, () => Array(size).fill(false));

  const dfs = (row: number, col: number, index: number): boolean => {
    if (grid[row][col].letter !== tokens[index]) return false;
    if (index === tokens.length - 1) return true;
    visited[row][col] = true;
    for (const [dr, dc] of DIRECTIONS) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr < 0 || nc < 0 || nr >= size || nc >= size || visited[nr][nc]) continue;
      if (dfs(nr, nc, index + 1)) {
        visited[row][col] = false;
        return true;
      }
    }
    visited[row][col] = false;
    return false;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (dfs(r, c, 0)) return true;
    }
  }
  return false;
}

export function buildBoardWithTargetWords(
  words: string[],
  size: number,
  seed: number
): { grid: Grid; placedWords: string[]; unplacedWords: string[] } {
  const rand = mulberry32(seed ^ (size * 7919));
  const filler = generateSizedGrid(seed, size);
  const board: (string | null)[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => null)
  );

  const uniqueInput: string[] = [];
  const seen = new Set<string>();
  for (const raw of words) {
    const cleaned = raw.trim().toUpperCase();
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    uniqueInput.push(cleaned);
  }

  const ordered = uniqueInput
    .map((word) => ({ word, tokens: tokenizeWordForGrid(word) }))
    .sort((a, b) => (b.tokens?.length ?? 0) - (a.tokens?.length ?? 0));

  const placedWords: string[] = [];
  const unplacedWords: string[] = [];

  for (const item of ordered) {
    if (!item.tokens || item.tokens.length > size * size) {
      unplacedWords.push(item.word);
      continue;
    }

    const tokens = item.tokens;
    const candidates: Array<[number, number]> = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c] === null || board[r][c] === tokens[0]) {
          candidates.push([r, c]);
        }
      }
    }
    // Prefer reusing matching letters first, with randomized tie-breaking.
    shuffleInPlace(candidates, rand);
    candidates.sort((a, b) => {
      const aMatch = board[a[0]][a[1]] === tokens[0] ? 0 : 1;
      const bMatch = board[b[0]][b[1]] === tokens[0] ? 0 : 1;
      return aMatch - bMatch;
    });

    const used = Array.from({ length: size }, () => Array(size).fill(false));
    const placedPath: Array<{ row: number; col: number; prev: string | null }> = [];
    let steps = 0;
    const MAX_STEPS = 2500;

    const place = (row: number, col: number, index: number): boolean => {
      if (++steps > MAX_STEPS) return false;
      const existing = board[row][col];
      if (existing !== null && existing !== tokens[index]) return false;

      used[row][col] = true;
      placedPath.push({ row, col, prev: existing });
      board[row][col] = tokens[index];

      if (index === tokens.length - 1) return true;

      const neighbors: Array<[number, number]> = [];
      for (const [dr, dc] of DIRECTIONS) {
        const nr = row + dr;
        const nc = col + dc;
        if (nr < 0 || nc < 0 || nr >= size || nc >= size || used[nr][nc]) continue;
        if (board[nr][nc] === null || board[nr][nc] === tokens[index + 1]) {
          neighbors.push([nr, nc]);
        }
      }
      shuffleInPlace(neighbors, rand);
      neighbors.sort((a, b) => {
        const aMatch = board[a[0]][a[1]] === tokens[index + 1] ? 0 : 1;
        const bMatch = board[b[0]][b[1]] === tokens[index + 1] ? 0 : 1;
        return aMatch - bMatch;
      });

      for (const [nr, nc] of neighbors) {
        if (place(nr, nc, index + 1)) return true;
      }

      placedPath.pop();
      board[row][col] = existing;
      used[row][col] = false;
      return false;
    };

    let ok = false;
    for (const [r, c] of candidates) {
      if (place(r, c, 0)) {
        ok = true;
        break;
      }
    }

    if (ok) {
      placedWords.push(item.word);
    } else {
      unplacedWords.push(item.word);
    }
  }

  const grid: Grid = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => ({
      row,
      col,
      letter: board[row][col] ?? filler[row][col].letter,
    }))
  );

  return { grid, placedWords, unplacedWords };
}
