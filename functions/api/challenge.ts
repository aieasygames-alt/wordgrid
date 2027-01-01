interface D1Result<T> { results?: T[] }
interface D1Statement { bind: (...values: unknown[]) => D1Statement; all: <T>() => Promise<D1Result<T>>; run: () => Promise<unknown> }
interface D1Database { prepare: (query: string) => D1Statement }
interface Env { DB?: D1Database }
interface PagesContext<E> { request: Request; env: E }
type PagesFunction<E> = (context: PagesContext<E>) => Response | Promise<Response>;

type ScoreRow = { name: string; score: number; found: number; created_at: string };

const MAX_BODY = 2048;
const RATE_LIMIT_PER_MINUTE = 15;
const BOARD_KEY_PATTERNS = [
  /^(?:[A-Z]|QU)(?:\.(?:[A-Z]|QU)){15}$/,
  /^(?:[A-Z]|QU)(?:\.(?:[A-Z]|QU)){24}$/,
  /^(?:[A-Z]|QU)(?:\.(?:[A-Z]|QU)){35}$/,
];
const NAME_PATTERN = /^[A-Za-z0-9 _-]{1,24}$/;

function isValidBoardKey(board: string): boolean {
  return BOARD_KEY_PATTERNS.some((pattern) => pattern.test(board));
}

function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}

async function readBody(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length")) > MAX_BODY) throw new Error("size");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("json");
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > MAX_BODY) {
      await reader.cancel();
      throw new Error("size");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

async function digest(value: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function fetchEntries(db: D1Database, board: string): Promise<ScoreRow[]> {
  const result = await db
    .prepare("SELECT name, score, found, created_at FROM challenge_scores WHERE board = ? ORDER BY score DESC, found DESC LIMIT 50")
    .bind(board)
    .all<ScoreRow>();
  return result.results || [];
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const board = new URL(request.url).searchParams.get("board") || "";
  if (!isValidBoardKey(board)) return json({ error: "Invalid board" }, 400);
  if (!env.DB) return json({ entries: [], remote: false });
  try {
    return json({ entries: await fetchEntries(env.DB, board), remote: true });
  } catch {
    return json({ error: "Leaderboard temporarily unavailable" }, 503);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const url = new URL(request.url);
  if (
    request.headers.get("origin") !== url.origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    return json({ error: "Same-origin submission required" }, 403);
  }
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return json({ error: "Send JSON" }, 415);
  }
  if (!env.DB) return json({ error: "Remote scoreboard unavailable" }, 503);

  // Cloudflare supplies this header. Missing identity fails closed rather than bypassing limits.
  const ip = request.headers.get("cf-connecting-ip");
  if (!ip) return json({ error: "Unable to verify request source" }, 503);

  try {
    const minute = Math.floor(Date.now() / 60000);
    const bucket = await digest(`challenge:${minute}:${ip}`);
    const limitResult = await env.DB
      .prepare("INSERT INTO complete_rate_limits (bucket, expires_at, requests) VALUES (?, ?, 1) ON CONFLICT(bucket) DO UPDATE SET requests = requests + 1 WHERE requests < ? RETURNING requests")
      .bind(bucket, (minute + 2) * 60, RATE_LIMIT_PER_MINUTE)
      .all<{ requests: number }>();
    if (!limitResult.results?.length) {
      return json({ error: "Too many submissions. Please wait a minute." }, 429, { "Retry-After": "60" });
    }
    await env.DB
      .prepare("DELETE FROM complete_rate_limits WHERE expires_at < ?")
      .bind(Math.floor(Date.now() / 1000))
      .run();
  } catch {
    return json({ error: "Leaderboard temporarily unavailable" }, 503);
  }

  let raw: unknown;
  try {
    raw = await readBody(request);
  } catch (reason) {
    const tooLarge = reason instanceof Error && reason.message === "size";
    return json({ error: tooLarge ? "Submission too large" : "Invalid JSON" }, tooLarge ? 413 : 400);
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return json({ error: "Invalid submission" }, 400);
  }

  const body = raw as Record<string, unknown>;
  const board = typeof body.board === "string" ? body.board.trim().toUpperCase() : "";
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const score = Number(body.score);
  const found = body.found === undefined ? 0 : Number(body.found);

  if (
    !isValidBoardKey(board) ||
    !NAME_PATTERN.test(name) ||
    !Number.isInteger(score) ||
    !Number.isInteger(found) ||
    score < 0 ||
    score > 3000 ||
    found < 0 ||
    found > 500 ||
    (found > 0 && score > found * 11)
  ) {
    return json({ error: "Invalid score submission" }, 400);
  }

  try {
    await env.DB
      .prepare("INSERT INTO challenge_scores (board, name, score, found, created_at) VALUES (?, ?, ?, ?, datetime('now'))")
      .bind(board, name, score, found)
      .run();
    return json({ entries: await fetchEntries(env.DB, board), remote: true });
  } catch {
    return json({ error: "Leaderboard temporarily unavailable" }, 503);
  }
};
