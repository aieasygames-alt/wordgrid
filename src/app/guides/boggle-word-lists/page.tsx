import type { Metadata } from "next";
import Link from "next/link";
import { GuideDesktopShell } from "@/components/GuideDesktopShell";
import GuideActionBar from "@/components/GuideActionBar";
import WordListPractice from "@/components/WordListPractice";
import BoggleWordChecker from "@/components/BoggleWordChecker";
import { isCurrentWord } from "@/lib/current-word-list";

export const metadata: Metadata = {
  title: "Boggle Word Lists & Cheat Sheet — Valid 3–6 Letter Words",
  description:
    "Browse valid WordGrid and Boggle word lists by length and pattern: 3-letter anchors, 4-letter builders, 5–6 letter high scorers, Qu words, plus a built-in quick word checker.",
  alternates: { canonical: "/guides/boggle-word-lists/" },
  keywords: [
    "boggle words",
    "boggle word list",
    "boggle words list",
    "good boggle words",
    "boggle dictionary word list",
    "word grid word list",
  ],
  openGraph: {
    title: "Boggle Word Lists & Quick Cheat Sheet",
    description:
      "Study verified 3–6 letter Boggle words right on the page, check disputed words, and launch focused pattern drills.",
  },
};

const studyLists = [
  ["3-letter words", "/words/3-letter-boggle-words/", "1-point anchors that help you begin a scan."],
  ["4-letter words", "/words/4-letter-boggle-words/", "2-point extensions built from familiar short routes."],
  ["5-letter words", "/words/5-letter-boggle-words/", "4-point targets worth a deliberate second pass."],
  ["High-scoring words", "/words/high-scoring-boggle-words/", "Current 5- and 6-letter targets worth 4 or 6 points."],
  ["Words with Qu", "/words/words-with-qu/", "Practice the Qu tile and its common branches."],
  ["Words ending in S", "/words/words-ending-in-s/", "Spot plural and verb extensions when S is adjacent."],
  ["Words ending in ING", "/words/words-ending-in-ing/", "Study playable ING patterns from the current list."],
  ["Common practice words", "/words/common-boggle-words/", "Use a focused starting list for route-recognition drills."],
] as const;

const RAW_CHEAT_SHEET = [
  {
    title: "3-Letter Anchors (1 pt)",
    note: "Fast base finds that often extend into longer paths.",
    href: "/words/3-letter-boggle-words/",
    words: ["the", "and", "are", "ear", "eat", "era", "tar", "art", "rat", "sat", "cat", "car", "bar", "par", "tan", "ten", "net", "set", "red", "run", "fun", "top", "map", "lap"],
  },
  {
    title: "4-Letter Builders (1 pt Classic / 2 pts WordGrid)",
    note: "Common stems with easy S, D, or R extensions.",
    href: "/words/4-letter-boggle-words/",
    words: ["star", "part", "cart", "dart", "rate", "late", "tale", "sale", "real", "read", "dear", "near", "tear", "east", "seat", "beat", "heat", "play", "plan", "line", "time", "word", "game", "hand"],
  },
  {
    title: "5–6 Letter High Scorers (2–3 pts Classic / 4–6 pts WordGrid)",
    note: "Prioritize these to jump ahead and dodge common duplicates.",
    href: "/words/high-scoring-boggle-words/",
    words: ["board", "earth", "great", "heart", "learn", "plane", "plant", "plate", "score", "share", "smart", "stare", "steam", "stone", "store", "train", "water", "action", "garden", "planet", "player", "plates", "search", "square"],
  },
  {
    title: "Qu Tile Words (counts as 2 letters)",
    note: "Check nearby U-free vowel branches whenever you see Qu.",
    href: "/words/words-with-qu/",
    words: ["qua", "quad", "quail", "quake", "quart", "queen", "query", "quest", "quick", "quiet", "quilt", "quirk", "quite", "quota", "quote", "quiz", "equal", "equip", "squid", "liquid", "square", "squeak", "squire", "unique"],
  },
] as const;

const faqItems = [
  {
    question: "Are these Boggle word lists verified?",
    answer:
      "Yes. Every word in the cheat sheet and linked lists is filtered against WordGrid's current built-in dictionary of more than 55,000 words (3 to 6 letters).",
  },
  {
    question: "Which word length should I study first?",
    answer:
      "Begin with 3- and 4-letter anchors to spot routes faster. Then focus on extending those stems into 5- and 6-letter words, which score much higher and are less likely to be cancelled as duplicates.",
  },
  {
    question: "Does learning a word list guarantee it will score?",
    answer:
      "No. A listed word must still trace through adjacent, non-repeating tiles on the board you are playing.",
  },
  {
    question: "How do I check a word that is not on this page?",
    answer:
      "Use the embedded Boggle word checker on this page or open the full dictionary checker guide to verify up to 25 words at once.",
  },
] as const;

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Boggle Word Lists & Cheat Sheet: Current WordGrid Study Lists",
  description:
    "A scannable cheat sheet and index of verified 3–6 letter Boggle and WordGrid word lists with a quick built-in word checker.",
  author: { "@type": "Organization", name: "WordGrid" },
  publisher: { "@type": "Organization", name: "WordGrid" },
  dateModified: "2026-12-31",
  mainEntityOfPage: "https://wordgrid.games/guides/boggle-word-lists/",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqItems.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function BoggleWordListsGuide() {
  const cheatSheet = RAW_CHEAT_SHEET.map((group) => ({
    ...group,
    words: group.words.filter((word) => isCurrentWord(word)),
  }));

  return (
    <main className="min-h-screen px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <GuideDesktopShell>
        <header className="mb-8">
          <nav className="mb-4 flex items-center gap-2 text-sm text-text-dim">
            <Link href="/" className="hover:text-text">WordGrid</Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-text">Guides</Link>
          </nav>
          <h1 className="mb-2 text-4xl font-bold">Boggle word lists &amp; quick cheat sheet</h1>
          <p className="text-text-muted">
            Verified 3–6 letter study lists and high-value patterns filtered against the live WordGrid dictionary.
          </p>
        </header>

        {/* Scannable cheat sheet right at the top */}
        <section aria-labelledby="cheat-sheet-heading" className="mb-8">
          <h2 id="cheat-sheet-heading" className="mb-3 text-2xl font-semibold text-primary">
            Quick high-value Boggle words cheat sheet
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {cheatSheet.map((group) => (
              <div key={group.title} className="rounded-2xl border border-border bg-surface/50 p-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-bold text-text">{group.title}</h3>
                  <Link href={group.href} className="text-xs font-semibold text-primary hover:underline whitespace-nowrap">
                    Full list →
                  </Link>
                </div>
                <p className="mt-1 text-xs text-text-muted">{group.note}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.words.map((word) => (
                    <span
                      key={word}
                      className="rounded-md border border-border/80 bg-bg px-2 py-0.5 font-mono text-xs font-semibold uppercase text-text"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Embedded compact checker to serve boggle dictionary queries landing here */}
        <div className="mb-8 max-w-3xl">
          <BoggleWordChecker compact />
        </div>

        <GuideActionBar
          primary={{ href: "/words/", label: "Browse all words", detail: "Open the current word-list hub." }}
          secondary={{ href: "/play/", label: "Play a board", detail: "Try a pattern in Timed or Zen." }}
          tertiary={{ href: "/solver/", label: "Review a board", detail: "Find missed routes after play." }}
          quaternary={{ href: "/guides/boggle-scoring-sheet/", label: "Score calculator", detail: "Tally points and duplicates." }}
        />

        <div className="max-w-3xl space-y-8 text-text">
          <section className="space-y-3 leading-relaxed">
            <p>
              These <strong>Boggle word lists</strong> are practical study paths,
              each filtered against WordGrid&apos;s built-in 3–6 letter dictionary.
              Learn one pattern at a time, play a board, then open the{" "}
              <Link href="/solver/" className="text-primary hover:underline">solver</Link>{" "}
              to check which matching routes you missed.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">Study by length or pattern</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {studyLists.map(([title, href, description]) => (
                <Link key={href} href={href} className="rounded-xl border border-border bg-surface/50 p-4 transition hover:bg-surface">
                  <h3 className="font-semibold text-primary">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text-muted">{description}</p>
                </Link>
              ))}
            </div>
          </section>

          <WordListPractice />

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">Questions about word lists</h2>
            <div className="space-y-3">
              {faqItems.map(({ question, answer }) => (
                <details key={question} className="rounded-xl bg-surface/50 p-4 first:open">
                  <summary className="cursor-pointer font-semibold">{question}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">{answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </GuideDesktopShell>
    </main>
  );
}
