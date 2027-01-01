import test from "node:test";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import {
  ARCHIVE_START_DATE,
  getIndexableArchiveDates,
  getPublishedArchiveDates,
  isIndexableArchiveDate,
  isPublishedArchiveDate,
} from "../src/lib/archive-dates";
import { generateSizedGrid, todayDateString } from "../src/lib/boggle";
import { buildBoardUrl, decodeBoard } from "../src/lib/board-link";
import { analyticsBootstrapScript, consentScript, GA_MEASUREMENT_ID, updateAnalyticsConsent } from "../src/lib/analytics-config";
import { crossedCompleteMilestones } from "../src/lib/complete-milestones";
import { getPatternSprint, PatternFocus } from "../src/lib/pattern-sprint";
import { Trie } from "../src/lib/dictionary";
import { solveBoard } from "../src/lib/solver";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { onRequestGet as challengeGet, onRequestPost as challengePost } from "../functions/api/challenge";
import { getWeeklyChallenge } from "../src/lib/weekly-challenge";
import { completeHintProgress, completeHintUnlock, CompletePuzzle } from "../src/lib/complete";
import {
  scoreWordByRuleset,
  parseWordListInput,
  scoreMultiplayerRound,
  scoreCountTally,
} from "../src/lib/boggle-scoring";
import {
  normalizeTileLetter,
  updateGridCell,
  parseBoardLetters,
  canTraceWordOnGrid,
  buildBoardWithTargetWords,
} from "../src/lib/custom-board";
import completeBank from "../public/data/complete/bank-v1.json";

test("daily archive retains old URLs when advancing across the UTC+8 day boundary", () => {
  const first = getPublishedArchiveDates("2026-11-20");
  const next = getPublishedArchiveDates("2026-11-21");
  assert.equal(first.at(-1), ARCHIVE_START_DATE);
  assert.deepEqual(next.slice(1), first);
  assert.ok(next.includes("2026-07-09"));
  assert.equal(todayDateString(new Date("2026-11-20T15:59:59Z")), "2026-11-20");
  assert.equal(todayDateString(new Date("2026-11-20T16:00:00Z")), "2026-11-21");
});

test("archive rejects invalid and unpublished dates, including leap day rollover", () => {
  for (const date of ["2026-02-30", "2026-11-31", "not-a-date", "2026-6-10", "2026-06-09", "2026-11-22"]) {
    assert.equal(isPublishedArchiveDate(date, "2026-11-21"), false, date);
  }
  assert.equal(isPublishedArchiveDate("2028-02-29", "2028-03-01"), true);
  assert.equal(isPublishedArchiveDate("2027-02-29", "2028-03-01"), false);
  assert.deepEqual(getPublishedArchiveDates("bad"), []);
});

test("generated board links retain every previewed tile and mode at all three sizes", () => {
  for (const size of [4, 5, 6]) {
    for (const seed of [574624, ...Array.from({ length: 64 }, (_, index) => index)]) {
      const grid = generateSizedGrid(seed, size);
      for (const mode of ["timed", "zen"]) {
        const url = new URL(buildBoardUrl("/play/", grid, { mode, source: "generator" }), "https://wordgrid.games");
        assert.deepEqual(decodeBoard(url.searchParams.get("board")!), grid, `size ${size}, seed ${seed}`);
        assert.equal(url.searchParams.get("size"), String(size));
        assert.equal(url.searchParams.get("mode"), mode);
      }
    }
  }
});

test("GA consent is queued before configuration, restores only valid saved choices and tolerates blocked storage", () => {
  for (const saved of [null, "granted", "denied", "invalid", "blocked"]) {
    const sandbox = { window: { dataLayer: [] as IArguments[] }, localStorage: { getItem: () => { if (saved === "blocked") throw new Error("blocked"); return saved; } } };
    runInNewContext(consentScript, sandbox);
    const commands = sandbox.window.dataLayer.map((args) => Array.from(args));
    assert.equal(Array.isArray(sandbox.window.dataLayer[0]), false);
    assert.equal(commands[0][0], "consent");
    assert.equal(commands[0][1], "default");
    assert.equal((commands[0][2] as { analytics_storage: string }).analytics_storage, "denied");
    assert.equal(commands.length, saved === "granted" || saved === "denied" ? 2 : 1);
    if (commands.length === 2) assert.equal((commands[1][2] as { analytics_storage: string }).analytics_storage, saved);
  }
});

test("consent updates preserve an installed gtag and use its standard command queue fallback", () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "window");
  const calls: unknown[][] = [];
  const tag = (...args: unknown[]) => { calls.push(args); };
  const analyticsWindow = { gtag: tag as ((...args: unknown[]) => void) | undefined, dataLayer: [] as IArguments[] };
  Object.defineProperty(globalThis, "window", { configurable: true, value: analyticsWindow });
  try {
    updateAnalyticsConsent("granted");
    assert.equal(analyticsWindow.gtag, tag);
    assert.deepEqual(calls, [["consent", "update", { analytics_storage: "granted" }]]);
    analyticsWindow.gtag = undefined;
    updateAnalyticsConsent("denied");
    assert.equal(Array.isArray(analyticsWindow.dataLayer[0]), false);
    assert.deepEqual(Array.from(analyticsWindow.dataLayer[0]), ["consent", "update", { analytics_storage: "denied" }]);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, "window", descriptor);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("analytics bootstrap configures the existing property after consent and excludes local/preview page views", () => {
  for (const hostname of ["wordgrid.games", "www.wordgrid.games", "localhost", "preview.wordgrid.pages.dev"]) {
    const sandbox = { window: { dataLayer: [] as IArguments[] }, location: { hostname, origin: `https://${hostname}`, pathname: "/play/" }, localStorage: { getItem: () => "granted" } };
    runInNewContext(analyticsBootstrapScript, sandbox);
    const commands = sandbox.window.dataLayer.map((args) => Array.from(args));
    assert.equal(commands[1][1], "update");
    const config = commands.find((command) => command[0] === "config");
    if (hostname.endsWith("wordgrid.games")) {
      assert.equal(config?.[1], GA_MEASUREMENT_ID);
      assert.equal(commands[2][0], "js");
    } else assert.equal(config, undefined);
  }
});

test("Complete milestones use exact thresholds and do not replay restored or duplicate progress", () => {
  assert.deepEqual(crossedCompleteMilestones(1, 2, 10), [20]);
  assert.deepEqual(crossedCompleteMilestones(5, 6, 10), [60]);
  assert.deepEqual(crossedCompleteMilestones(9, 10, 10), [100]);
  assert.deepEqual(crossedCompleteMilestones(6, 6, 10), []);
  assert.deepEqual(crossedCompleteMilestones(6, 7, 10), []);
  assert.deepEqual(crossedCompleteMilestones(0, 1, 3), [20]);
  assert.deepEqual(crossedCompleteMilestones(0, 0, 0), []);
});

test("every fixed training board contains multiple playable words matching its focus", () => {
  const trie = new Trie();
  for (const word of readFileSync("public/data/words.txt", "utf8").trim().split(/\s+/)) trie.insert(word);
  const patterns: Record<PatternFocus, RegExp> = { qu: /^QU/, prefix: /^(RE|UN|IN|PRE)/, suffix: /(S|ED|ER|ING)$/, long: /^.{5,6}$/, quick: /^.{3,4}$/ };
  for (const focus of Object.keys(patterns) as PatternFocus[]) {
    const sprint = getPatternSprint(focus);
    const matches = solveBoard(sprint.grid, trie).filter(({ word }) => patterns[focus].test(word));
    assert.ok(matches.length >= 3, `${focus} needs at least three valid pattern routes`);
    if (focus === "qu") assert.ok(sprint.grid.flat().some((cell) => cell.letter === "Qu"));
  }
});

test("new weekly boards have playable theme words and remain stable throughout the week", () => {
  const trie = new Trie();
  for (const word of readFileSync("public/data/words.txt", "utf8").trim().split(/\s+/)) {
    if (word.length >= 3) trie.insert(word);
  }
  for (let week = 0; week < 53; week++) {
    const monday = Date.parse("2026-11-23T00:00:00Z") + week * 7 * 86400000;
    const challenge = getWeeklyChallenge(new Date(monday));
    const solved = solveBoard(challenge.grid, trie);
    const matches = solved.filter(({ word }) => challenge.focus === "qu" ? word.includes("QU") : challenge.focus === "long" ? word.length >= 5 : word.length <= 4);
    assert.ok(matches.length >= 3, `${challenge.id}: ${challenge.focus} needs at least three playable theme words`);
    assert.deepEqual(getWeeklyChallenge(new Date(monday + 7 * 86400000 - 1)), challenge);
  }
  const published = getWeeklyChallenge(new Date("2026-11-21T12:00:00Z"));
  assert.equal(published.id, "2026-11-16");
  assert.equal(published.grid.map(row => row.map(cell => cell.letter).join(" ")).join(" / "), "R Qu B S / O V V W / R I A S / M H P I");
});

test("hint countdown uses whole target words at exact thresholds and ignores bonuses and duplicates", () => {
  const puzzle = completeBank.puzzles.find(puzzle => puzzle.requiredWords.length === 27 && puzzle.bonusWords.length > 0) as CompletePuzzle;
  assert.ok(puzzle);
  assert.deepEqual(completeHintProgress(puzzle, { found: [], revealed: [] }).map(step => step.remaining), [6, 11, 17]);
  const five = [...puzzle.requiredWords.slice(0, 5), puzzle.requiredWords[0], puzzle.bonusWords[0]];
  assert.equal(completeHintUnlock(puzzle, { found: five, revealed: [] }), 0);
  assert.equal(completeHintProgress(puzzle, { found: five, revealed: [] })[0].remaining, 1);
  for (const [found, expectedLevel, expectedRemaining] of [[6, 1, 5], [10, 1, 1], [11, 2, 6], [16, 2, 1], [17, 3, 0]]) {
    const progress = { found: puzzle.requiredWords.slice(0, found), revealed: [] };
    assert.equal(completeHintUnlock(puzzle, progress), expectedLevel);
    const next = completeHintProgress(puzzle, progress).find(step => !step.unlocked);
    assert.equal(next?.remaining ?? 0, expectedRemaining);
  }
  assert.ok(completeHintProgress(puzzle, { found: puzzle.requiredWords, revealed: [] }).every(step => step.unlocked && step.remaining === 0));
});

test("boggle scoring rulesets calculate Classic 4x4, Big 5x5, and WordGrid Online points accurately", () => {
  const expected: Array<[string, number, number, number]> = [
    ["AT", 0, 0, 0],
    ["CAT", 1, 0, 1],
    ["PLAY", 1, 1, 2],
    ["QUICK", 2, 2, 4],
    ["GARDEN", 3, 3, 6],
    ["PLAYING", 5, 5, 0],
    ["TREASURE", 11, 11, 0],
    ["TREASURES", 11, 11, 0],
  ];
  for (const [word, classic, big, wordgrid] of expected) {
    assert.equal(scoreWordByRuleset(word, "classic"), classic, `classic ${word}`);
    assert.equal(scoreWordByRuleset(word, "big"), big, `big ${word}`);
    assert.equal(scoreWordByRuleset(word, "wordgrid"), wordgrid, `wordgrid ${word}`);
  }
  assert.deepEqual(parseWordListInput("cat, CAT\nplay; STAR  play"), ["CAT", "PLAY", "STAR"]);

  const round = scoreMultiplayerRound(
    [
      { name: "Alice", rawWords: "CAT, PLAY, GARDEN, AT" },
      { name: "Bob", rawWords: "PLAY, PLAYING, CAT" },
    ],
    "classic",
    { cancelDuplicates: true }
  );
  assert.deepEqual(round.sharedDuplicates, ["CAT", "PLAY"]);
  assert.equal(round.players[0].total, 3);
  assert.equal(round.players[1].total, 5);
  assert.deepEqual(round.winnerIndices, [1]);

  const noCancel = scoreMultiplayerRound(
    [
      { name: "Alice", rawWords: "PLAY" },
      { name: "Bob", rawWords: "PLAY" },
    ],
    "wordgrid",
    { cancelDuplicates: false }
  );
  assert.deepEqual(noCancel.sharedDuplicates, []);
  assert.deepEqual(noCancel.winnerIndices, [0, 1]);
  assert.equal(noCancel.players[0].total, 2);

  assert.equal(scoreCountTally({ 3: 2, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 }, "classic"), 2 + 1 + 2 + 3 + 5 + 11);
  assert.equal(scoreCountTally({ 3: 2, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 }, "big"), 0 + 1 + 2 + 3 + 5 + 11);
  assert.equal(scoreCountTally({ 3: 2, 4: 1, 5: 1, 6: 1, 7: 1, 8: 1 }, "wordgrid"), 2 + 2 + 4 + 6 + 0 + 0);
});

test("custom board helpers normalize Qu tiles, parse layouts, and trace every placed target word", () => {
  assert.equal(normalizeTileLetter("q"), "Qu");
  assert.equal(normalizeTileLetter("qu"), "Qu");
  assert.equal(normalizeTileLetter("ab"), "A");
  assert.equal(normalizeTileLetter("123"), "");

  const parsed = parseBoardLetters("T A P S R E I N G L D O Q W H Y", 4);
  assert.ok(parsed);
  assert.equal(parsed[3][0].letter, "Qu");
  assert.equal(parseBoardLetters("ABC", 4), null);

  const updated = updateGridCell(parsed, 0, 0, "q");
  assert.equal(updated[0][0].letter, "Qu");

  for (const size of [4, 5, 6]) {
    const words = size === 4 ? ["STAR", "PLAY", "QUIZ"] : ["GARDEN", "WINTER", "QUEST", "BOARD"];
    const result = buildBoardWithTargetWords(words, size, 12345 + size);
    assert.equal(result.grid.length, size);
    assert.ok(result.placedWords.length > 0, `expected placed words for size ${size}`);
    for (const placed of result.placedWords) {
      assert.equal(canTraceWordOnGrid(result.grid, placed), true, `size ${size}: ${placed} must trace`);
    }
  }
});

test("core navigation components emit trailing-slash canonical internal links", () => {
  const files = [
    "src/components/SiteFooter.tsx",
    "src/components/GameHeader.tsx",
    "src/app/HomeClient.tsx",
  ];
  const bareInternalLink = /href="(\/[a-z0-9/_-]+)"/g;
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    const matches = [...source.matchAll(bareInternalLink)].map((m) => m[1]);
    const missingSlash = matches.filter(
      (url) => url !== "/" && !url.endsWith("/") && !url.split("/").at(-1)?.includes(".")
    );
    assert.deepEqual(missingSlash, [], `${file} has internal links missing trailing slash`);
  }
});

test("daily archive indexation uses a rolling 14-day window while retaining historical pages", () => {
  const indexable = getIndexableArchiveDates("2026-11-21");
  const published = getPublishedArchiveDates("2026-11-21");
  assert.equal(indexable.length, 14);
  assert.equal(indexable[0], "2026-11-21");
  assert.equal(indexable.at(-1), "2026-11-08");
  assert.equal(published.at(-1), ARCHIVE_START_DATE);
  assert.ok(published.length > indexable.length);
  assert.equal(isIndexableArchiveDate("2026-11-21", "2026-11-21"), true);
  assert.equal(isIndexableArchiveDate("2026-11-08", "2026-11-21"), true);
  assert.equal(isIndexableArchiveDate("2026-11-07", "2026-11-21"), false);
});

test("pre-AdSense privacy disclosures, sitemap trimming, and boggle-cheat redirect are in place", () => {
  const privacy = readFileSync("src/app/privacy/page.tsx", "utf8");
  for (const required of [
    "Google AdSense",
    "adssettings.google.com",
    "policies.google.com/technologies/partner-sites",
    "aboutads.info/choices",
  ]) {
    assert.ok(privacy.includes(required), `privacy policy missing ${required}`);
  }

  const sitemap = readFileSync("src/app/sitemap.ts", "utf8");
  assert.ok(sitemap.includes("getIndexableArchiveDates"), "sitemap must use getIndexableArchiveDates");
  assert.ok(!sitemap.includes("INDEXABLE_WORDS"), "sitemap must not include INDEXABLE_WORDS");

  const redirects = readFileSync("public/_redirects", "utf8");
  assert.ok(redirects.includes("/boggle-cheat/ /solver/ 301"));
  assert.ok(redirects.includes("/boggle-cheat /solver/ 301"));
  assert.equal(existsSync("src/app/boggle-cheat/page.tsx"), false);
});

test("GameHeader normalizes trailing slashes and JS-prop internal links use trailing slashes", () => {
  const header = readFileSync("src/components/GameHeader.tsx", "utf8");
  assert.ok(header.includes("const normalizePath"), "GameHeader must normalize trailing slashes");
  assert.ok(header.includes("normalizePath(href)"), "GameHeader must normalize href in isActive");

  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  const missing: string[] = [];
  const patterns = [
    /\b(?:href|primaryHref|secondaryHref|tertiaryHref|quaternaryHref|url)\s*:\s*["'](\/[a-z0-9/_-]+)["']/g,
    /\b(?:primaryHref|secondaryHref|tertiaryHref|quaternaryHref)=["'](\/[a-z0-9/_-]+)["']/g,
  ];
  for (const file of walk("src")) {
    const content = readFileSync(file, "utf8");
    for (const re of patterns) {
      for (const match of content.matchAll(re)) {
        const url = match[1];
        if (url !== "/" && !url.endsWith("/") && !url.split("/").at(-1)?.includes(".")) {
          missing.push(`${file}: ${url}`);
        }
      }
    }
  }
  assert.deepEqual(missing, [], `Internal links missing trailing slash: ${missing.join(", ")}`);
});

test("static asset hygiene, favicon.ico, lightweight OG image, and trust pages are in place", () => {
  assert.equal(existsSync("public/favicon.ico"), true);
  const ico = readFileSync("public/favicon.ico");
  assert.deepEqual(Array.from(ico.subarray(0, 4)), [0, 0, 1, 0], "favicon.ico must start with ICO header");
  assert.equal(existsSync("public/_error_headers"), false);

  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.ok(layout.includes("/favicon.ico"));
  assert.ok(layout.includes("/images/seo/wordgrid-og.webp"));
  assert.ok(!layout.includes("/share-card-bg.png"));

  const howToPlay = readFileSync("src/components/HowToPlayModal.tsx", "utf8");
  assert.ok(!howToPlay.includes("6~10+"));
  assert.ok(!howToPlay.includes("bg-slate-900/95"));

  const errorPage = readFileSync("src/app/error.tsx", "utf8");
  assert.ok(!errorPage.includes("we've been"));
  assert.ok(errorPage.includes("/contact/"));

  const llms = readFileSync("public/llms.txt", "utf8");
  assert.ok(llms.includes("/complete/"));
  assert.ok(llms.includes("/guides/boggle-scoring-sheet/"));
});

test("challenge API enforces origin, content type, source IP, body size, board format, score bounds, and rate limit", async () => {
  const rows: Array<{ board: string; name: string; score: number; found: number; created_at: string }> = [];
  const limits = new Map<string, { requests: number; expires_at: number }>();
  const mockDb = {
    prepare: (sql: string) => {
      const makeStatement = (values: unknown[]) => ({
        bind: (...nextValues: unknown[]) => makeStatement(nextValues),
        all: async <T>() => {
          if (sql.includes("INSERT INTO complete_rate_limits")) {
            const [bucket, expiresAt, maxReq] = values as [string, number, number];
            const current = limits.get(bucket);
            if (!current) {
              limits.set(bucket, { requests: 1, expires_at: expiresAt });
              return { results: [{ requests: 1 }] as T[] };
            }
            if (current.requests >= maxReq) return { results: [] as T[] };
            current.requests += 1;
            return { results: [{ requests: current.requests }] as T[] };
          }
          if (sql.includes("SELECT name, score, found, created_at FROM challenge_scores")) {
            const [board] = values as [string];
            return { results: rows.filter((r) => r.board === board) as T[] };
          }
          return { results: [] as T[] };
        },
        run: async () => {
          if (sql.includes("DELETE FROM complete_rate_limits")) {
            const [now] = values as [number];
            for (const [k, v] of limits.entries()) if (v.expires_at < now) limits.delete(k);
          } else if (sql.includes("INSERT INTO challenge_scores")) {
            const [board, name, score, found] = values as [string, string, number, number];
            rows.push({ board, name, score, found, created_at: "2027-01-01 00:00:00" });
          }
          return {};
        },
      });
      return makeStatement([]);
    },
  };

  const validBoard = "A.B.C.D.E.F.G.H.I.J.K.L.M.N.O.QU";
  const postReq = (body: unknown, headers: Record<string, string> = {}) =>
    new Request("https://wordgrid.games/api/challenge", {
      method: "POST",
      headers: {
        origin: "https://wordgrid.games",
        "content-type": "application/json",
        "cf-connecting-ip": "203.0.113.10",
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    });

  // Bad GET board key
  const badGet = await challengeGet({
    request: new Request("https://wordgrid.games/api/challenge?board=invalid"),
    env: { DB: mockDb },
  });
  assert.equal(badGet.status, 400);

  // Cross-origin rejected
  const crossOrigin = await challengePost({
    request: postReq({ board: validBoard, name: "Alice", score: 10, found: 5 }, { origin: "https://evil.example" }),
    env: { DB: mockDb },
  });
  assert.equal(crossOrigin.status, 403);

  // Non-JSON rejected
  const badType = await challengePost({
    request: postReq("plain", { "content-type": "text/plain" }),
    env: { DB: mockDb },
  });
  assert.equal(badType.status, 415);

  // Missing cf-connecting-ip fails closed
  const noIp = await challengePost({
    request: new Request("https://wordgrid.games/api/challenge", {
      method: "POST",
      headers: { origin: "https://wordgrid.games", "content-type": "application/json" },
      body: JSON.stringify({ board: validBoard, name: "Alice", score: 10, found: 5 }),
    }),
    env: { DB: mockDb },
  });
  assert.equal(noIp.status, 503);

  // Oversized payload rejected
  const tooBig = await challengePost({
    request: postReq({ board: validBoard, name: "A".repeat(2500), score: 10, found: 5 }),
    env: { DB: mockDb },
  });
  assert.equal(tooBig.status, 413);

  // Absurd score rejected
  const absurdScore = await challengePost({
    request: postReq({ board: validBoard, name: "Alice", score: 999999, found: 5 }),
    env: { DB: mockDb },
  });
  assert.equal(absurdScore.status, 400);

  // Score exceeding found * 11 rejected
  const impossibleRatio = await challengePost({
    request: postReq({ board: validBoard, name: "Alice", score: 100, found: 2 }),
    env: { DB: mockDb },
  });
  assert.equal(impossibleRatio.status, 400);

  // Valid submission accepted (including found: 0 for score-only shared links)
  const ok1 = await challengePost({
    request: postReq({ board: validBoard, name: "Alice", score: 24, found: 6 }),
    env: { DB: mockDb },
  });
  assert.equal(ok1.status, 200);
  const ok2 = await challengePost({
    request: postReq({ board: validBoard, name: "Bob", score: 18, found: 0 }),
    env: { DB: mockDb },
  });
  assert.equal(ok2.status, 200);
  const data = await ok2.json() as { entries: Array<{ name: string; score: number }> };
  assert.equal(data.entries.length, 2);

  // Rate limit triggers after 15 requests/min from same IP
  let lastStatus = 200;
  for (let i = 0; i < 15; i++) {
    const res = await challengePost({
      request: postReq({ board: validBoard, name: "Spam", score: 1, found: 1 }, { "cf-connecting-ip": "203.0.113.99" }),
      env: { DB: mockDb },
    });
    if (i === 14) assert.equal(res.status, 200);
    lastStatus = res.status;
  }
  assert.equal(lastStatus, 200);
  const limited = await challengePost({
    request: postReq({ board: validBoard, name: "Spam", score: 1, found: 1 }, { "cf-connecting-ip": "203.0.113.99" }),
    env: { DB: mockDb },
  });
  assert.equal(limited.status, 429);
});

test("ResultScreen avoids literal HTML entities, guides support light mode, and ChallengeClient separates feedback states", () => {
  const resultScreen = readFileSync("src/components/ResultScreen.tsx", "utf8");
  assert.ok(!resultScreen.includes("Today&apos;s Daily\""), "JS string literal must not contain &apos;");

  const commonWords = readFileSync("src/app/guides/most-common-boggle-words/page.tsx", "utf8");
  assert.ok(!commonWords.includes("text-white"), "most-common-boggle-words must use theme text tokens");
  assert.ok(!commonWords.includes("bg-slate-900"), "most-common-boggle-words must use theme surface tokens");

  const challengeClient = readFileSync("src/app/challenge/ChallengeClient.tsx", "utf8");
  assert.ok(challengeClient.includes("scoreSaved"));
  assert.ok(challengeClient.includes("linkCopied"));

  const friendChallenge = readFileSync("src/lib/friend-challenge.ts", "utf8");
  assert.ok(friendChallenge.includes("row.created_at"), "remote challenge entries must normalize created_at into playedAt");
});
