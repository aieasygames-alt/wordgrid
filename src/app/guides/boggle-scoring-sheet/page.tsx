import type { Metadata } from "next";
import Link from "next/link";
import { GuideDesktopShell } from "@/components/GuideDesktopShell";
import GuideImage from "@/components/GuideImage";
import BoggleScoreCalculator from "@/components/BoggleScoreCalculator";

export const metadata: Metadata = {
  title: "Boggle Scoring Chart & Score Calculator (4×4 Classic, 5×5 Big & WordGrid)",
  description:
    "Official-style Classic 4x4 Boggle points (3–4 letters = 1 pt, 5 = 2, 6 = 3, 7 = 5, 8+ = 11), Big Boggle 5x5, WordGrid Online rules, plus a free multi-player score calculator with duplicate cancellation.",
  alternates: { canonical: "/guides/boggle-scoring-sheet/" },
  keywords: [
    "boggle scoring",
    "boggle points",
    "boggle point system",
    "boggle scoring chart",
    "boggle score calculator",
    "7 letter word boggle points",
    "boggle scoring sheet",
    "big boggle scoring",
  ],
  openGraph: {
    title: "Boggle Scoring Chart & Score Calculator (Classic, Big & WordGrid)",
    description:
      "Compare Classic 4x4 Boggle, Big Boggle 5x5, and WordGrid Online scoring side by side and calculate multiplayer rounds with duplicate cancellation.",
    images: ["/images/seo/boggle-scoring-sheet.webp"],
  },
};

const BASE_URL = "https://wordgrid.games";

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Boggle Scoring Chart & Score Calculator",
  description:
    "Classic 4x4 Boggle points, Big Boggle 5x5 rules, WordGrid Online scoring, and a free multiplayer score calculator with automatic duplicate word cancellation.",
  author: { "@type": "Organization", name: "WordGrid" },
  publisher: { "@type": "Organization", name: "WordGrid" },
  datePublished: "2026-06-29",
  dateModified: "2026-12-31",
  mainEntityOfPage: `${BASE_URL}/guides/boggle-scoring-sheet/`,
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is the Classic Boggle scoring chart?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "In classic 4x4 tabletop Boggle, 3- and 4-letter words score 1 point, 5 letters score 2 points, 6 letters score 3 points, 7 letters score 5 points, and 8 or more letters score 11 points. Big Boggle (5x5 / 6x6) uses the same point values but requires at least 4 letters.",
      },
    },
    {
      "@type": "Question",
      name: "How many points is a 7-letter word in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A 7-letter word is worth 5 points in both Classic 4x4 tabletop Boggle and Big Boggle 5x5. WordGrid's browser game uses a 3-6 letter gameplay dictionary, so 7+ letter words are outside online WordGrid rounds.",
      },
    },
    {
      "@type": "Question",
      name: "Do duplicate words cancel out in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. In multiplayer tabletop Boggle, if two or more players write down the exact same word in a round, that word is crossed off and scores 0 points for everyone who found it. Use the calculator above to cancel duplicates automatically.",
      },
    },
    {
      "@type": "Question",
      name: "How does WordGrid Online scoring differ from Classic Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "WordGrid Online uses a faster-scaling point table across its 3-6 letter dictionary: 3 letters = 1 point, 4 letters = 2 points, 5 letters = 4 points, and 6 letters = 6 points. Classic tabletop Boggle scales more gradually and includes 7-letter (5 pts) and 8+ letter (11 pts) words.",
      },
    },
    {
      "@type": "Question",
      name: "How do you calculate Boggle scores?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Cross out any words shared by two or more players, remove invalid or too-short words, then add points for each remaining word based on its length. For example, in Classic 4x4 Boggle: cat (1) + play (1) + quick (2) + garden (3) = 7 points.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Word Grid", item: `${BASE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Guides", item: `${BASE_URL}/guides/` },
    { "@type": "ListItem", position: 3, name: "Boggle Scoring Sheet" },
  ],
};

export default function BoggleScoringSheetGuide() {
  return (
    <main className="min-h-screen px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <GuideDesktopShell>
        <header className="mb-8">
          <nav className="text-sm text-text-dim flex items-center gap-2 mb-4">
            <Link href="/" className="hover:text-text">Word Grid</Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-text">Guides</Link>
          </nav>
          <h1 className="text-4xl font-bold mb-2">
            Boggle Scoring Chart &amp; Score Calculator
          </h1>
          <p className="text-text-muted">
            Classic 4×4 Boggle, Big Boggle 5×5, and WordGrid Online points · Updated December 2026
          </p>
        </header>

        <BoggleScoreCalculator />

        <section className="mb-8 rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
          <h2 className="text-2xl font-semibold text-primary mb-3">
            Boggle Points Chart: Classic 4×4 vs Big 5×5 vs WordGrid Online
          </h2>
          <p className="text-sm text-text-muted leading-relaxed mb-4">
            Use the tabletop columns for physical Boggle games and the WordGrid Online column when playing in this browser.
            WordGrid&apos;s current online dictionary covers 3–6 letter words, while tabletop Classic and Big Boggle also score 7-letter and 8+ letter finds.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-text-muted">
                  <th className="py-2 pr-4">Word Length</th>
                  <th className="py-2 pr-4">Classic 4×4 Boggle</th>
                  <th className="py-2 pr-4">Big Boggle (5×5 / 6×6)</th>
                  <th className="py-2 pr-4">WordGrid Online</th>
                  <th className="py-2">Example</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["3 letters", "1 pt", "0 pts (4 min)", "1 pt", "CAT, THE, RUN"],
                  ["4 letters", "1 pt", "1 pt", "2 pts", "PLAY, WORD, GAME"],
                  ["5 letters", "2 pts", "2 pts", "4 pts", "SCORE, QUICK, BOARD"],
                  ["6 letters", "3 pts", "3 pts", "6 pts", "PLAYER, GARDEN"],
                  ["7 letters", "5 pts", "5 pts", "Not in 3–6 list", "Playing, Starter"],
                  ["8+ letters", "11 pts", "11 pts", "Not in 3–6 list", "Treasure, Gardens"],
                ].map(([len, classic, big, wordgrid, example]) => (
                  <tr key={len} className="border-b border-surface">
                    <td className="py-2.5 pr-4 font-semibold">{len}</td>
                    <td className="py-2.5 pr-4 font-semibold text-primary">{classic}</td>
                    <td className="py-2.5 pr-4">{big}</td>
                    <td className="py-2.5 pr-4">{wordgrid}</td>
                    <td className="py-2.5 text-xs text-text-dim">{example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-text-dim">
            Note: WordGrid uses its own browser scoring table (1 / 2 / 4 / 6) and a 3–6 letter gameplay list, separate from classic tabletop Boggle rules.
          </p>
        </section>

        <section className="no-print mb-6 rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Link href="/play/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Play now</div>
              <p className="mt-1 text-sm text-text-muted">Test the WordGrid scoring scale in a live round.</p>
            </Link>
            <Link href="/guides/boggle-dictionary/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Word checker</div>
              <p className="mt-1 text-sm text-text-muted">Verify disputed words in batches.</p>
            </Link>
            <Link href="/guides/boggle-generator/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Board generator</div>
              <p className="mt-1 text-sm text-text-muted">Create custom or printable boards.</p>
            </Link>
            <Link href="/guides/boggle-rules-beginners/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Boggle rules</div>
              <p className="mt-1 text-sm text-text-muted">Check diagonal paths and duplicate rules.</p>
            </Link>
          </div>
        </section>

        <div className="space-y-6 text-text">
          <section>
            <p className="leading-relaxed">
              In tabletop games, players check <strong>Boggle points</strong> after
              the timer ends and cross out any words found by more than one player.
              In Classic 4×4 Boggle, every 3- or 4-letter word is 1 point, 5 letters
              score 2, 6 letters score 3, 7 letters score 5, and 8+ letters jump to 11.
            </p>
            <p className="leading-relaxed mt-3">
              In <strong>WordGrid Online</strong>, longer finds scale faster:
              3 letters score 1 point, 4 letters score 2, 5 letters score 4, and
              6 letters score 6. Use the ruleset toggle in the calculator above to
              match whichever version you are playing.
            </p>
            <GuideImage
              src="/images/seo/boggle-scoring-sheet.webp"
              alt="Boggle scoring sheet showing points by word length"
              caption="Longer words always climb faster—especially 7- and 8-letter finds in tabletop Boggle and 5–6 letter words in WordGrid."
              priority
            />
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Duplicate Cancellation &amp; Qu Tile Rules
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="bg-surface/50 rounded-xl p-4 border border-border">
                <h3 className="font-semibold mb-2">Multiplayer duplicate rule</h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  After the timer stops, players read their lists aloud. Any word
                  written by two or more players is crossed out and scores 0 points
                  for everyone who listed it. Uncommon words win rounds.
                </p>
              </div>
              <div className="bg-surface/50 rounded-xl p-4 border border-border">
                <h3 className="font-semibold mb-2">Counting the Qu tile</h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  The Qu tile occupies one square on the grid, but counts as
                  <strong> two letters</strong> (Q and U) when scoring word length.
                  So QUICK is scored as 5 letters even though it uses four tiles.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Score Calculation Examples
            </h2>
            <div className="space-y-4">
              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Example 1: Classic 4×4 Tabletop Round</h3>
                <ul className="space-y-1 text-sm">
                  <li>CAT (3 letters) = 1 point</li>
                  <li>PLAY (4 letters) = 1 point</li>
                  <li>QUICK (5 letters, using the Qu tile) = 2 points</li>
                  <li>GARDEN (6 letters) = 3 points</li>
                  <li><strong>Total: 7 points</strong> (before duplicate cancellation)</li>
                </ul>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Example 2: WordGrid Online Round</h3>
                <ul className="space-y-1 text-sm">
                  <li>PLAY (4 letters) = 2 points</li>
                  <li>BOARD (5 letters) = 4 points</li>
                  <li>PLAYER (6 letters) = 6 points</li>
                  <li>GARDEN (6 letters) = 6 points</li>
                  <li><strong>Total: 18 points</strong></li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              How to Maximize Your Score
            </h2>
            <div className="space-y-4">
              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Strategy 1: Hunt for extensions</h3>
                <p className="text-sm leading-relaxed">
                  When you spot a base word such as PLAY, scan nearby tiles for
                  PLAYS, PLAYED, and PLAYER. One extra letter can turn a common
                  duplicate into a unique, higher-scoring find.
                </p>
              </div>
              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Strategy 2: Prioritize length</h3>
                <p className="text-sm leading-relaxed">
                  In WordGrid Online, one 5-letter word (4 pts) equals four
                  3-letter words. In Classic Boggle, one 7-letter word (5 pts) or
                  an 8-letter word (11 pts) can decide an entire round.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {faqSchema.mainEntity.map((item, idx) => (
                <details key={item.name} className="bg-surface/50 rounded-xl p-4" open={idx === 0}>
                  <summary className="font-semibold cursor-pointer">
                    {item.name}
                  </summary>
                  <p className="text-text-muted mt-2 text-sm leading-relaxed">
                    {item.acceptedAnswer.text}
                  </p>
                </details>
              ))}
            </div>
          </section>

          <div className="no-print mt-8 p-6 bg-indigo-900/30 rounded-xl border border-indigo-800/50">
            <h2 className="text-xl font-semibold text-primary mb-2">
              Practice Your Scoring Strategy
            </h2>
            <p className="text-text mb-4">
              Try a fresh board right now, hunt for longer word extensions, and
              review missed paths with the solver afterward.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/play/"
                className="px-6 py-3 bg-primary hover:bg-primary-hover transition rounded-xl font-semibold text-white"
              >
                Play
              </Link>
              <Link
                href="/daily/"
                className="px-6 py-3 bg-surface hover:bg-surface-hover transition rounded-xl font-semibold"
              >
                Daily
              </Link>
            </div>
          </div>

          <div className="no-print mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold mb-3">Keep Reading</h2>
            <div className="space-y-3">
              <Link
                href="/guides/boggle-rules-beginners/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Rules for Beginners →
                </div>
                <div className="text-sm text-text-muted">
                  Confirm diagonal paths, the Qu tile, and duplicate rules.
                </div>
              </Link>
              <Link
                href="/guides/boggle-dictionary/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Dictionary &amp; Word Checker →
                </div>
                <div className="text-sm text-text-muted">
                  Check disputed words in batches and see point values.
                </div>
              </Link>
              <Link
                href="/guides/boggle-rules-printable/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Rules Printable →
                </div>
                <div className="text-sm text-text-muted">
                  Keep the quick rules and scoring reference together.
                </div>
              </Link>
              <Link
                href="/guides/word-grid-strategies/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Score Improvement Strategy →
                </div>
                <div className="text-sm text-text-muted">
                  Choose higher-value routes and build a repeatable review habit.
                </div>
              </Link>
              <Link
                href="/guides/"
                className="block text-sm text-text-dim hover:text-text"
              >
                Browse all guides →
              </Link>
            </div>
          </div>
        </div>
      </GuideDesktopShell>
    </main>
  );
}
