import type { Metadata } from "next";
import Link from "next/link";
import GuideImage from "@/components/GuideImage";
import GuideActionBar from "@/components/GuideActionBar";

export const metadata: Metadata = {
  title: "Boggle Solver Guide — Find All Words Fast",
  description:
    "Learn how to use a Boggle solver after a round to find every word, compare scores, and study missed patterns.",
  alternates: { canonical: "/guides/boggle-solver/" },
  keywords: [
    "word grid solver", "boggle solver", "boggle word finder", "boggle cheat", "boggle helper",
    "boggle grid solver", "boggle anagram solver", "boggle word search",
    "solve boggle puzzle", "boggle solution finder",
  ],
  openGraph: {
    title: "Boggle Solver Guide — Find All Words Fast",
    description:
      "A practical guide to using the solver after a round for fast review and pattern study.",
    images: ["/images/seo/word-grid-solver-workflow.webp"],
  },
};

const BASE_URL = "https://wordgrid.games";

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Word Grid Solver",
  url: `${BASE_URL}/guides/boggle-solver/`,
  applicationCategory: "Game",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  description:
    "Free online Word Grid Solver that finds all valid words in any Boggle-style square grid. Instant solutions with scoring breakdowns and word counts.",
  datePublished: "2026-06-29",
  dateModified: "2026-08-05",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How does a Boggle solver work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "WordGrid's solver accepts 4×4, 5×5, and 6×6 square grids. It checks adjacent paths against the current WordGrid dictionary, requires at least 3 letters, and does not reuse tiles. Results show valid words and their current WordGrid scores.",
      },
    },
    {
      "@type": "Question",
      name: "Is using a Boggle solver cheating?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Using a Boggle solver during competitive play is considered cheating. However, solvers are valuable learning tools when used after a game to see what words you missed, analyze grid patterns, and improve vocabulary. Many players use solvers to review the Daily board and identify missed opportunities for skill development.",
      },
    },
    {
      "@type": "Question",
      name: "How many words can a Boggle solver find?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The number of words depends on the letters and board size. WordGrid's solver supports 4×4, 5×5, and 6×6 grids, and lists every route that is valid in the current WordGrid dictionary.",
      },
    },
    {
      "@type": "Question",
      name: "What is the best Boggle solver?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A useful solver should be accurate, fast, and clear about the rules it applies. WordGrid's free solver uses the current WordGrid dictionary and scoring, supports 4×4, 5×5, and 6×6 boards, and is best used after a round to study missed routes.",
      },
    },
    {
      "@type": "Question",
      name: "Can I use a Boggle solver to practice?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, Boggle solvers are excellent practice tools. Use them to: 1) Review the Daily board after playing to see missed words, 2) Analyze grid patterns and letter combinations, 3) Learn new vocabulary from solver results, 4) Study word extensions and patterns you didn't spot, 5) Identify your weak scanning areas (diagonals, specific letter clusters). Solvers accelerate skill development when used as learning tools.",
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
    { "@type": "ListItem", position: 3, name: "Boggle Solver" },
  ],
};

export default function BoggleSolverGuide() {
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

      <article className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div>
        <header className="mb-8">
          <nav className="text-sm text-text-dim flex items-center gap-2 mb-4">
            <Link href="/" className="hover:text-text">Word Grid</Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-text">Guides</Link>
          </nav>
          <h1 className="text-4xl font-bold mb-2">
            Boggle Solver Guide: Find All Words in a Word Grid
          </h1>
          <p className="text-text-muted">8 min read &middot; Updated July 2026</p>
        </header>

        <GuideActionBar
          primary={{ href: "/solver/", label: "Open solver", detail: "Enter a 4×4, 5×5, or 6×6 board." }}
          secondary={{ href: "/play/", label: "Play first", detail: "Finish a clean practice board." }}
          tertiary={{ href: "/daily/", label: "Try Daily", detail: "Review today's shared board." }}
          quaternary={{ href: "/guides/boggle-dictionary/", label: "Check dictionary", detail: "Learn what the solver accepts." }}
        />

        <section className="mb-6 rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Link href="/solver/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Open solver</div>
              <p className="mt-1 text-sm text-text-muted">Use the live tool now.</p>
            </Link>
            <Link href="/play/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Play first</div>
              <p className="mt-1 text-sm text-text-muted">Finish a board before review.</p>
            </Link>
            <Link href="/words/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Words</div>
              <p className="mt-1 text-sm text-text-muted">Search the missed answers.</p>
            </Link>
            <Link href="/guides/most-common-boggle-words/" className="rounded-2xl bg-bg/60 p-4 hover:bg-bg/80 transition">
              <div className="font-semibold text-primary">Common words</div>
              <p className="mt-1 text-sm text-text-muted">Focus your review on frequent finds.</p>
            </Link>
          </div>
        </section>

        <div className="space-y-6 text-text max-w-3xl">
          <section>
            <p className="leading-relaxed">
              A <strong>Boggle solver</strong> finds every possible word in a
              square word grid instantly. Paste any Boggle-style board and get
              a complete word list with scoring breakdown — perfect for
              analyzing games after you play, learning what you missed, and
              improving your skills.
            </p>
            <p className="leading-relaxed mt-3">
              If you want the tool itself, open the{" "}
              <Link href="/solver/" className="text-primary hover:underline">
                free online Boggle solver
              </Link>
              . This guide explains when to use it, what the results mean, and
              how to turn a solved board into better scanning habits.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <Link href="/solver/" className="rounded-xl border border-primary/20 bg-primary/10 px-4 py-3 font-semibold text-primary hover:bg-primary/15 transition">
                Open live solver
              </Link>
              <Link href="/play/" className="rounded-xl bg-surface/70 px-4 py-3 font-semibold hover:bg-surface transition">
                Play first
              </Link>
              <Link href="/daily/" className="rounded-xl bg-surface/70 px-4 py-3 font-semibold hover:bg-surface transition">
                Try Daily
              </Link>
            </div>
            <p className="leading-relaxed mt-3">
              <Link href="/solver/" className="text-primary hover:underline">
                Open the live solver
              </Link>{" "}
              to review a finished board, or{" "}
              <Link href="/play/" className="text-primary hover:underline">
                play first
              </Link>{" "}
              if you want a clean round before analysis.
            </p>
            <p className="leading-relaxed mt-3">
              The strongest workflow is simple: learn the{" "}
              <Link href="/guides/boggle-rules-beginners/" className="text-primary hover:underline">
                rules
              </Link>
              , understand{" "}
              <Link href="/guides/boggle-scoring-sheet/" className="text-primary hover:underline">
                scoring
              </Link>
              , then use the solver after the clock ends.
            </p>
            <p className="leading-relaxed mt-3">
              <Link href="/solver/" className="text-primary hover:underline">
                Live solver →
              </Link>
            </p>
            <p className="leading-relaxed mt-3">
              If you want to build the right habit first, start with{" "}
              <Link href="/guides/most-common-boggle-words/" className="text-primary hover:underline">
                Most Common Boggle Words
              </Link>{" "}
              or{" "}
              <Link href="/guides/word-grid-strategies/" className="text-primary hover:underline">
                Word Grid Strategies
              </Link>
              .
            </p>
            <GuideImage
              src="/images/seo/word-grid-solver-workflow.webp"
              alt="Word grid solver workflow from entering a board to reviewing missed words"
              caption="Use the solver after a round to turn missed answers into repeatable scanning habits."
              priority
            />
          </section>

          <section className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
            <h2 className="text-2xl font-semibold text-primary mb-3">Review loop</h2>
            <p className="text-sm text-text-muted leading-relaxed">
              The best solver habit is simple: play first, solve later, then study
              the words and patterns you keep missing.
            </p>
          </section>

          <section>
            <p className="leading-relaxed">
              If you are still learning the game, start with{" "}
              <Link href="/guides/boggle-rules-beginners/" className="text-primary hover:underline">
                Boggle Rules for Beginners
              </Link>
              . If you want the high-frequency words that matter most while
              solving, open{" "}
              <Link href="/guides/most-common-boggle-words/" className="text-primary hover:underline">
                Most Common Boggle Words
              </Link>
              .
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              How to Use a Boggle Solver
            </h2>
            <ol className="space-y-3 ml-4 list-decimal">
              <li>
                <strong>Play your game first.</strong> Finish a Timed or Zen
                practice board on your own before you review it.
              </li>
              <li>
                <strong>Note your grid.</strong> Write down or screenshot the
                letter arrangement.
              </li>
              <li>
                <strong>Enter letters into the solver.</strong> Input your grid
                row by row.
              </li>
              <li>
                <strong>Review the results.</strong> See all possible words,
                their scores, and what you missed.
              </li>
              <li>
                <strong>Learn from missed words.</strong> Study patterns,
                letter combinations, and vocabulary you didn't spot.
              </li>
            </ol>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Solver Review Loop
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["Play", "/play/", "Finish a clean board without looking up answers."],
                ["Score", "/guides/boggle-scoring-sheet/", "Check whether missed words were low-value or high-value."],
                ["Check", "/guides/boggle-dictionary/", "Confirm what counts as a valid Boggle word."],
                ["Solve", "/solver/", "Find every word and choose one pattern to practice next."],
              ].map(([title, href, copy]) => (
                <Link key={title} href={href} className="rounded-xl border border-border bg-surface/50 p-4 hover:bg-surface transition">
                  <h3 className="font-semibold text-primary">{title}</h3>
                  <p className="mt-1 text-sm text-text-muted leading-relaxed">{copy}</p>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              What a Boggle Solver Shows You
            </h2>
            <div className="space-y-4">
              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Complete Word List</h3>
                <p className="text-sm leading-relaxed">
                  Every valid WordGrid word found from the submitted board,
                  organized by length and point value for easy analysis. The total
                  depends on the letters and board size.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Scoring Breakdown</h3>
                <p className="text-sm leading-relaxed">
                  Total possible points, point distribution by word length, and
                  what percentage of available points you achieved. Shows
                  whether you missed high-value words or just many words.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Missed Word Analysis</h3>
                <p className="text-sm leading-relaxed">
                  Words you didn't find, categorized by why you missed them
                  (diagonals, letter clusters, long words, extensions). This
                  identifies specific areas to improve.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Pattern Insights</h3>
                <p className="text-sm leading-relaxed">
                  Common letter combinations, high-value word locations, and
                  scanning path suggestions. Helps you understand grid structure
                  and optimal search patterns.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Best Way to Use a Solver
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link href="/guides/boggle-rules-beginners/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Know the rules first</div>
                <p className="mt-1 text-sm text-text-muted">
                  Confirm what counts as adjacent, how Qu works, and why repeated tiles are not allowed.
                </p>
              </Link>
              <Link href="/guides/boggle-scoring-sheet/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">See where the points were</div>
                <p className="mt-1 text-sm text-text-muted">
                  Use the scoring guide to separate missed high-value words from harmless misses.
                </p>
              </Link>
              <Link href="/guides/boggle-dictionary/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Check vocabulary patterns</div>
                <p className="mt-1 text-sm text-text-muted">
                  Build the word families and valid-word instincts that help you miss fewer answers next time.
                </p>
              </Link>
              <Link href="/guides/boggle-word-lists/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Study word lists</div>
                <p className="mt-1 text-sm text-text-muted">
                  Pair solver results with common words by letter and high-value endings.
                </p>
              </Link>
              <Link href="/solver/" className="block rounded-xl border border-primary/20 bg-primary/10 p-4 hover:bg-primary/15 transition">
                <div className="font-semibold text-primary">Use the live solver</div>
                <p className="mt-1 text-sm text-text-muted">
                  Paste a board, see every valid word, and turn the result into a practice review.
                </p>
              </Link>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Using Solvers for Skill Development
            </h2>
            <p className="leading-relaxed mb-3">
              Boggle solvers are powerful learning tools when used correctly:
            </p>
            <div className="space-y-4">
              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Daily Review</h3>
                <p className="text-sm leading-relaxed">
                  After each Daily, use a solver to see what you missed.
                  Review the complete word list and study missed patterns.
                  Track your improvement over time by comparing your percentage
                  of possible words found.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Pattern Recognition Training</h3>
                <p className="text-sm leading-relaxed">
                  Study solver results to learn common letter clusters (TH, HE,
                  IN, ER) and word endings (-TION, -NESS, -MENT). Over time,
                  you'll start spotting these patterns during games instead of
                  missing them.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Diagonal Scanning Practice</h3>
                <p className="text-sm leading-relaxed">
                  Solvers reveal which diagonal words you missed. Use the routes
                  to identify this weakness and improve your scanning coverage.
                </p>
              </div>

              <div className="bg-surface/50 rounded-xl p-4">
                <h3 className="font-semibold mb-2">Vocabulary Building</h3>
                <p className="text-sm leading-relaxed">
                  Solver results include valid words you might not know. Review
                  these to expand your vocabulary. Focus on high-frequency
                  game words that appear regularly in grids.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              How Boggle Solvers Work
            </h2>
            <div className="bg-surface/50 rounded-xl p-4 border-l-4 border-primary">
              <p className="text-sm leading-relaxed mb-3">
                <strong>The algorithm:</strong>
              </p>
              <ol className="space-y-2 list-decimal ml-4 text-sm">
                <li>
                  <strong>Grid input:</strong> Accept square grids of letters
                </li>
                <li>
                  <strong>Path generation:</strong> Create all possible paths
                  following Boggle adjacency rules (8 directions, no repeated tiles)
                </li>
                <li>
                  <strong>Word extraction:</strong> Extract letter sequences from
                  valid paths (3+ letters minimum)
                </li>
                <li>
                  <strong>Dictionary validation:</strong> Check each sequence
                  against a comprehensive English dictionary
                </li>
                <li>
                  <strong>Scoring calculation:</strong> Apply current WordGrid
                  scoring: 3 letters = 1 point, 4 = 2, 5 = 4, and 6 = 6.
                </li>
                <li>
                  <strong>Result organization:</strong> Sort by length, score, and
                  alphabetically for easy review
                </li>
              </ol>
              <p className="text-xs text-text-muted mt-3">
                Advanced solvers can process 1,000+ paths per second, checking
                millions of letter combinations in under a second.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Solver Ethics and Fair Play
            </h2>
            <div className="space-y-4">
              <div className="bg-red-900/20 rounded-xl p-4 border border-red-800/30">
                <h3 className="font-semibold mb-2">❌ Not Fair: During Play</h3>
                <p className="text-sm leading-relaxed">
                  Using a solver while playing is cheating. It defeats the
                  purpose of the game, violates the spirit of fair competition,
                  and doesn't help you improve. You won't build skills if you
                  rely on answers.
                </p>
              </div>

              <div className="bg-green-900/20 rounded-xl p-4 border border-green-800/30">
                <h3 className="font-semibold mb-2">✅ Fair: After Games</h3>
                <p className="text-sm leading-relaxed">
                  Using solvers after completing games is excellent practice.
                  Review what you missed, study patterns, and learn vocabulary.
                  This accelerates skill development and is how most competitive
                  players improve.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              What Makes a Good Boggle Solver
            </h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <h3 className="font-semibold mb-2">Essential Features</h3>
                <ul className="space-y-1">
                  <li>• Accurate dictionary</li>
                  <li>• Current scoring rules</li>
                  <li>• Complete word list</li>
                  <li>• Fast processing</li>
                  <li>• Easy input method</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Learning Features</h3>
                <ul className="space-y-1">
                  <li>• Missed word analysis</li>
                  <li>• Pattern breakdown</li>
                  <li>• Scoring insights</li>
                  <li>• Vocabulary highlights</li>
                  <li>• Export results</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              <details className="bg-surface/50 rounded-xl p-4" open>
                <summary className="font-semibold cursor-pointer">
                  How does a Boggle solver work?
                </summary>
                <p className="text-text-muted mt-2 text-sm leading-relaxed">
                  A Boggle solver takes a square grid and systematically checks
                  all possible letter combinations against the current WordGrid
                  dictionary. It follows adjacent paths, requires at least 3
                  letters, and does not reuse tiles. It supports 4×4, 5×5, and
                  6×6 grids.
                </p>
              </details>
              <details className="bg-surface/50 rounded-xl p-4">
                <summary className="font-semibold cursor-pointer">
                  Is using a Boggle solver cheating?
                </summary>
                <p className="text-text-muted mt-2 text-sm leading-relaxed">
                  Using a solver during competitive play is cheating. However,
                  solvers are valuable learning tools when used after a game to
                  see what you missed, analyze patterns, and improve vocabulary.
                  Many players use solvers to review the Daily board.
                </p>
              </details>
              <details className="bg-surface/50 rounded-xl p-4">
                <summary className="font-semibold cursor-pointer">
                  How many words can a Boggle solver find?
                </summary>
                <p className="text-text-muted mt-2 text-sm leading-relaxed">
                  The result count depends on the letters and board size. The
                  WordGrid solver supports 4×4, 5×5, and 6×6 grids and identifies
                  every route valid in the current WordGrid dictionary.
                </p>
              </details>
              <details className="bg-surface/50 rounded-xl p-4">
                <summary className="font-semibold cursor-pointer">
                  Can I use a Boggle solver to practice?
                </summary>
                <p className="text-text-muted mt-2 text-sm leading-relaxed">
                  Yes, Boggle solvers are excellent practice tools. Use them to
                  review the Daily board, analyze grid patterns, learn new
                  vocabulary, study word extensions, and identify weak scanning
                  areas. Solvers accelerate skill development when used as learning
                  tools.
                </p>
              </details>
            </div>
          </section>

          <div className="mt-8 p-6 bg-indigo-900/30 rounded-xl border border-indigo-800/50">
            <h2 className="text-xl font-semibold text-primary mb-2">
              Play First, Solve Later
            </h2>
            <p className="text-text mb-4">
              Build your skills by playing honestly. Use solvers after games to
              analyze and improve. Start a game now.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                href="/play/"
                className="px-6 py-3 bg-primary hover:bg-primary-hover transition rounded-xl font-semibold"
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

          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold mb-3">Next Pages</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/guides/boggle-generator/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Generator
                </div>
                <div className="text-sm text-text-muted mt-1">
                  Create practice boards before you test yourself with a solver.
                </div>
              </Link>
              <Link
                href="/guides/word-grid-vs-boggle/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Word Grid vs Boggle
                </div>
                <div className="text-sm text-text-muted mt-1">
                  Useful if you want the browser-game context around the solver.
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold mb-3">Related Tools</h2>
            <div className="space-y-3">
              <Link
                href="/guides/boggle-rules-beginners/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Rules for Beginners →
                </div>
                <div className="text-sm text-text-muted">
                  Start with the rules that the solver is checking against.
                </div>
              </Link>
              <Link
                href="/guides/boggle-scoring-sheet/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Scoring Sheet →
                </div>
                <div className="text-sm text-text-muted">
                  Compare missed words with the exact point table.
                </div>
              </Link>
              <Link
                href="/guides/most-common-boggle-words/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Most Common Boggle Words →
                </div>
                <div className="text-sm text-text-muted">
                  Pair solver review with high-frequency vocabulary.
                </div>
              </Link>
              <Link
                href="/guides/boggle-generator/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Generator →
                </div>
                <div className="text-sm text-text-muted">
                  Create custom Boggle grids for practice.
                </div>
              </Link>
              <Link
                href="/guides/boggle-dictionary/"
                className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4"
              >
                <div className="font-semibold text-primary">
                  Boggle Dictionary →
                </div>
                <div className="text-sm text-text-muted">
                  Word lists and vocabulary reference.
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
          </div>

          <aside className="space-y-4 lg:sticky lg:top-8">
            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-xl shadow-black/10">
              <h2 className="text-2xl font-bold">Solver at a glance</h2>
              <p className="mt-3 text-sm text-text-muted leading-relaxed">
                Keep the solver page wide on desktop so the board input, results, and
                analysis all stay visible together.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-text">Open next</h2>
              <div className="mt-4 grid gap-2">
                <Link href="/play/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Play first
                </Link>
                <Link href="/daily/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Daily board
                </Link>
                <Link href="/guides/most-common-boggle-words/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Word patterns
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-text">Learning loop</h2>
              <p className="mt-3 text-sm text-text-muted leading-relaxed">
                Play a round, solve the board, review what you missed, then try the
                next grid with a sharper scan.
              </p>
            </div>
          </aside>
        </div>
      </article>
    </main>
  );
}
