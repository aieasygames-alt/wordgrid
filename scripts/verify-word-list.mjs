import { readFileSync } from "node:fs";

const words = new Set(
  readFileSync(new URL("../public/data/words.txt", import.meta.url), "utf8")
    .trim()
    .split(/\s+/)
    .map((word) => word.toLowerCase())
);

const expectedWords = ["cat", "the", "run", "play", "quick", "garden", "player"];
const commonPracticeWords = [
  "and",
  "are",
  "cat",
  "dog",
  "ear",
  "eat",
  "for",
  "fun",
  "get",
  "map",
  "net",
  "run",
  "sea",
  "set",
  "the",
  "top",
  "able",
  "bank",
  "beat",
  "boat",
  "book",
  "call",
  "care",
  "cold",
  "come",
  "earn",
  "east",
  "find",
  "fish",
  "form",
  "game",
  "word",
  "about",
  "apple",
  "beach",
  "black",
  "board",
  "brain",
  "build",
  "chain",
  "clean",
  "close",
  "daily",
  "earth",
  "great",
  "money",
  "quiet",
  "water",
  "action",
  "garden",
  "player",
  "square",
  "unique",
];
const strategyGuideWords = [
  "cat",
  "cats",
  "dog",
  "dogs",
  "play",
  "plays",
  "played",
  "player",
  "replay",
  "quit",
  "quite",
  "quick",
  "quest",
  "quote",
  "quiz",
  "equal",
  "the",
  "and",
  "ear",
  "eat",
  "east",
  "care",
  "earn",
  "action",
  "garden",
  "square",
];
const missingWords = [...expectedWords, ...commonPracticeWords, ...strategyGuideWords].filter(
  (word) => !words.has(word)
);

if (missingWords.length > 0) {
  throw new Error(`Scoring examples missing from the WordGrid word list: ${missingWords.join(", ")}`);
}

if ([...words].some((word) => word.length > 6)) {
  throw new Error("The scoring page must be updated before the word list expands past 6 letters.");
}

const solverClient = readFileSync(new URL("../src/app/solver/SolverClient.tsx", import.meta.url), "utf8");

if (solverClient.includes('"7"') || solverClient.includes("7+ letters") || solverClient.includes("7 + letters")) {
  throw new Error("The solver must not expose 7+ letter controls or statistics while the current dictionary ends at 6 letters.");
}

const wordListSource = readFileSync(new URL("../src/lib/word-lists.ts", import.meta.url), "utf8");
const currentWordListSource = readFileSync(new URL("../src/lib/current-word-list.ts", import.meta.url), "utf8");

if (!wordListSource.includes("isCurrentWord(word)")) {
  throw new Error("Curated word-list pages must filter examples against the current game dictionary.");
}

if (!currentWordListSource.includes('"public", "data", "words.txt"')) {
  throw new Error("The server word-list source must read the same public dictionary used by the game.");
}

const staticWordListExamples = [
  "quieter",
  "question",
  "finding",
  "playing",
  "writing",
];
const accidentallyPlayable = staticWordListExamples.filter((word) => words.has(word));

if (accidentallyPlayable.length > 0) {
  throw new Error(`Update word-list assertions: these examples are now playable: ${accidentallyPlayable.join(", ")}`);
}

if (!wordListSource.includes("word.length <= 6 && isCurrentWord(word)")) {
  throw new Error("Curated word-list examples must remain within the current 3-6 letter dictionary range.");
}

const commonWordsPage = readFileSync(
  new URL("../src/app/guides/most-common-boggle-words/page.tsx", import.meta.url),
  "utf8"
);
const unlistedExamples = commonPracticeWords.filter((word) => !commonWordsPage.includes(`\"${word.toUpperCase()}\"`));

if (unlistedExamples.length > 0) {
  throw new Error(`Common-words examples missing from the page: ${unlistedExamples.join(", ")}`);
}

const strategyPages = [
  "src/app/guides/boggle-strategy-guide/page.tsx",
  "src/app/guides/boggle-tips-tricks/page.tsx",
  "src/app/guides/advanced-boggle-strategies/page.tsx",
  "src/app/guides/how-to-find-more-words/page.tsx",
  "src/app/guides/word-grid-strategies/page.tsx",
  "src/app/guides/boggle-scoring-sheet/page.tsx",
];
const nonWordTokens = new Set(["JSON", "FAQ"]);

for (const page of strategyPages) {
  const source = readFileSync(new URL(`../${page}`, import.meta.url), "utf8");
  const uppercaseExamples = new Set(source.match(/\b[A-Z]{3,}\b/g) ?? []);
  const missingExamples = [...uppercaseExamples]
    .filter((word) => !nonWordTokens.has(word))
    .map((word) => word.toLowerCase())
    .filter((word) => !words.has(word));

  if (missingExamples.length > 0) {
    throw new Error(`${page} contains examples outside the current word list: ${missingExamples.join(", ")}`);
  }
}

const currentRulesPages = [
  "src/app/guides/boggle-rules-beginners/page.tsx",
  "src/app/guides/boggle-word-game/page.tsx",
  "src/app/guides/play-boggle-online-free/page.tsx",
  "src/app/guides/boggle-scoring-sheet/page.tsx",
  "src/app/guides/play-word-grid-online/page.tsx",
  "src/app/guides/boggle-rules-printable/page.tsx",
  "src/app/guides/boggle-rules-for-kids/page.tsx",
  "src/app/guides/boggle-solver/page.tsx",
  "src/app/guides/word-grid-vs-boggle/page.tsx",
  "src/app/guides/boggle-generator/page.tsx",
  "src/app/guides/boggle-dictionary/page.tsx",
  "src/app/guides/word-grid-strategies/page.tsx",
  "src/app/guides/boggle-word-lists/page.tsx",
  "src/app/guides/boggle-variants/page.tsx",
  "src/app/boggle-timed-game/page.tsx",
];

const unsupportedClaims = [
  "PLAYING",
  "STARTED",
  "QUESTION",
  "FORMATION",
  "5-minute",
  "3-minute",
  "3 minutes",
  "5 minutes",
  "2-letter words",
  "standard Boggle scoring",
  "100-200",
  "80,000-100,000",
  "65% of words",
  "4-minute",
  "7 letters",
  "7+",
  "8+ letters",
];

const tabletopComparisonPages = new Set([
  "src/app/guides/boggle-scoring-sheet/page.tsx",
  "src/app/guides/boggle-rules-beginners/page.tsx",
  "src/app/guides/boggle-word-game/page.tsx",
]);

const tabletopAllowedClaims = new Set([
  "3-minute",
  "3 minutes",
  "7 letters",
  "7+",
  "8+ letters",
  "2-letter words",
]);

for (const page of currentRulesPages) {
  const source = readFileSync(new URL(`../${page}`, import.meta.url), "utf8");
  const isComparison = tabletopComparisonPages.has(page);
  const found = unsupportedClaims.filter((claim) => {
    if (isComparison && tabletopAllowedClaims.has(claim)) return false;
    return source.includes(claim);
  });
  if (found.length > 0) {
    throw new Error(`${page} contains unsupported current-product claims: ${found.join(", ")}`);
  }
  if (isComparison && (!source.includes("3–6") && !source.includes("3-6"))) {
    throw new Error(`${page} must clearly state WordGrid's 3-6 letter dictionary when comparing with tabletop Boggle.`);
  }
}

const dailyPage = readFileSync(new URL("../src/app/daily/page.tsx", import.meta.url), "utf8");
const dailyClient = readFileSync(new URL("../src/app/daily/DailyClient.tsx", import.meta.url), "utf8");

if (!dailyPage.includes("shared 4x4") || !dailyPage.includes("3-minute timer")) {
  throw new Error("Daily metadata must describe the current shared 4x4 board and 3-minute timer.");
}

if (!dailyClient.includes("shared 4x4") || !dailyClient.includes("3-minute")) {
  throw new Error("Daily UI must describe the current shared 4x4 board and 3-minute timer.");
}

const weeklyPage = readFileSync(new URL("../src/app/weekly/page.tsx", import.meta.url), "utf8");
const weeklyClient = readFileSync(new URL("../src/app/weekly/WeeklyClient.tsx", import.meta.url), "utf8");

if (!weeklyPage.includes("shared 4x4") || !weeklyPage.includes("three-minute")) {
  throw new Error("Weekly metadata must describe the current shared 4x4 board and three-minute timer.");
}

if (!weeklyClient.includes("shared 4x4") || !weeklyClient.includes("initialDuration={180}")) {
  throw new Error("Weekly UI must describe and implement the shared 4x4 three-minute challenge.");
}

if (weeklyClient.includes("getWeeklyChallenge()") || !weeklyPage.includes("const challenge = getWeeklyChallenge()")) {
  throw new Error("Weekly must pass one server-generated challenge into the client to avoid a hydration mismatch.");
}

const dailyStatusBar = readFileSync(new URL("../src/components/DailyStatusBar.tsx", import.meta.url), "utf8");

if (!dailyStatusBar.includes("useState<number | null>(null)") || !dailyStatusBar.includes('"--h --m"')) {
  throw new Error("Daily status must defer time-sensitive text until the client mounts.");
}

const zenPage = readFileSync(new URL("../src/app/zen/page.tsx", import.meta.url), "utf8");

if (zenPage.includes("repeat the same board") || zenPage.includes("same layout")) {
  throw new Error("Zen must not promise a repeatable board without a board-sharing workflow.");
}

const challengePage = readFileSync(new URL("../src/app/challenge/page.tsx", import.meta.url), "utf8");
const challengeClient = readFileSync(new URL("../src/app/challenge/ChallengeClient.tsx", import.meta.url), "utf8");
const archiveDetailPage = readFileSync(new URL("../src/app/daily/archive/[date]/page.tsx", import.meta.url), "utf8");

if (!challengePage.includes("same shared board") || !challengePage.includes("isAccessibleForFree")) {
  throw new Error("Challenge metadata must describe the shared-board workflow and free web game.");
}

if (!challengeClient.includes("hasTargetScore") || !challengeClient.includes("Shared board ready")) {
  throw new Error("Challenge UI must distinguish a shared board from a scored challenge.");
}

if (!archiveDetailPage.includes("score: entry.totalPossibleScore")) {
  throw new Error("Archive challenge links must pass a concrete score target for the selected board.");
}

const rulesBeginnersPage = readFileSync(
  new URL("../src/app/guides/boggle-rules-beginners/page.tsx", import.meta.url),
  "utf8"
);
const kidsRulesPage = readFileSync(
  new URL("../src/app/guides/boggle-rules-for-kids/page.tsx", import.meta.url),
  "utf8"
);
const guidesIndexPage = readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8");

if (
  rulesBeginnersPage.includes("official point table") ||
  kidsRulesPage.includes("standard adult rules") ||
  guidesIndexPage.includes("Official point values")
) {
  throw new Error("Guides must label the scoring table as the current WordGrid rules, not official Boggle rules.");
}

const homePage = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const playPage = readFileSync(new URL("../src/app/play/page.tsx", import.meta.url), "utf8");
const playClient = readFileSync(new URL("../src/app/play/PlayClient.tsx", import.meta.url), "utf8");
const indexableWordsSource = readFileSync(new URL("../src/lib/indexable-words.ts", import.meta.url), "utf8");
const sitemapSource = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
const redirectsSource = readFileSync(new URL("../public/_redirects", import.meta.url), "utf8");
const onlinePlayGuide = readFileSync(new URL("../src/components/OnlinePlayGuide.tsx", import.meta.url), "utf8");
const printableRulesGuide = readFileSync(new URL("../src/app/guides/boggle-rules-printable/page.tsx", import.meta.url), "utf8");
const trailingSlashCanonicalPages = [
  "src/app/guides/boggle-dictionary/page.tsx",
  "src/app/guides/boggle-generator/page.tsx",
  "src/app/guides/boggle-rules-beginners/page.tsx",
  "src/app/guides/boggle-rules-for-kids/page.tsx",
  "src/app/guides/boggle-rules-printable/page.tsx",
  "src/app/guides/boggle-scoring-sheet/page.tsx",
  "src/app/guides/boggle-solver/page.tsx",
  "src/app/guides/boggle-variants/page.tsx",
  "src/app/guides/boggle-word-game/page.tsx",
  "src/app/guides/boggle-word-lists/page.tsx",
  "src/app/guides/prefix-strategy/page.tsx",
  "src/app/guides/qu-strategy/page.tsx",
  "src/app/guides/suffix-strategy/page.tsx",
  "src/app/guides/word-grid-strategies/page.tsx",
  "src/app/guides/word-grid-vs-boggle/page.tsx",
  "src/app/guides/word-grid-vs-word-search/page.tsx",
  "src/app/guides/word-pattern-library/page.tsx",
];

if (!homePage.includes("three-minute timed board") || !homePage.includes("completed score as a target")) {
  throw new Error("Home metadata must describe the current timed and shared-challenge workflow.");
}

if (!playPage.includes("4x4, 5x5, or 6x6") || playPage.includes("no ads")) {
  throw new Error("Play metadata must describe the supported sizes without unverified ad claims.");
}

if (!playClient.includes("A three-minute round")) {
  throw new Error("Timed mode copy must describe the current three-minute duration.");
}

const coverageWordSlugs = [
  "bit", "band", "dean", "raw", "each", "ever", "admit", "use", "day", "say", "his", "its", "can", "let",
];
const missingCoverageWords = coverageWordSlugs.filter(
  (word) => !indexableWordsSource.includes(`"${word}"`)
);

if (missingCoverageWords.length > 0) {
  throw new Error(`Coverage URLs must have indexable word pages: ${missingCoverageWords.join(", ")}`);
}

for (const legacyGuide of ["boggle-game-online", "boggle-online-free", "how-to-win-boggle"]) {
  if (sitemapSource.includes(`/guides/${legacyGuide}/`)) {
    throw new Error(`Merged guide must not appear in the sitemap: ${legacyGuide}`);
  }
  if (!redirectsSource.includes(`/guides/${legacyGuide}/`)) {
    throw new Error(`Merged guide must keep its permanent redirect: ${legacyGuide}`);
  }
}

const phoneticRedirectTargets = {
  "/klʌb/": "club",
  "/t͡ʃɛst/": "chest",
  "/ɑːm/": "arm",
  "/fɔːt/": "fort",
  "/kæp/": "cap",
  "/fɪʃ/": "fish",
  "/ɹæn/": "ran",
  "/fɒɡ/": "fog",
  "/tʃəʊz/": "chose",
};

for (const [legacyPath, target] of Object.entries(phoneticRedirectTargets)) {
  if (!redirectsSource.includes(`${legacyPath} /words/${target}/ 301`)) {
    throw new Error(`Phonetic legacy URL must redirect to its matching word page: ${legacyPath}`);
  }
  if (!indexableWordsSource.includes(`"${target}"`)) {
    throw new Error(`Phonetic redirect target must remain indexable: ${target}`);
  }
}

for (const page of trailingSlashCanonicalPages) {
  const source = readFileSync(new URL(`../${page}`, import.meta.url), "utf8");
  const canonical = source.match(/alternates:\s*\{\s*canonical:\s*["`]([^"`]+)["`]/)?.[1];
  if (!canonical?.endsWith("/")) {
    throw new Error(`Canonical URL must use a trailing slash: ${page}`);
  }
}

for (const requiredCopy of [
  "Start your first board in three steps",
  "What to do after you play",
  "Review missed routes",
  "Need the full path, dictionary, and scoring rules before you begin?",
]) {
  if (!onlinePlayGuide.includes(requiredCopy)) {
    throw new Error(`Online play guide must keep its distinct start-and-review intent: ${requiredCopy}`);
  }
}

for (const requiredCopy of [
  "WordGrid Game Reference Card",
  "Before the board",
  "During the board",
  "After the board",
  "Round checklist",
  "Host or group check",
  "Next pattern to practice",
]) {
  if (!printableRulesGuide.includes(requiredCopy)) {
    throw new Error(`Printable guide must keep its game-reference workflow: ${requiredCopy}`);
  }
}

console.log(
  `Verified ${expectedWords.length + commonPracticeWords.length + strategyGuideWords.length} guide examples against ${words.size} WordGrid words.`
);
