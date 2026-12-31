import type { Metadata } from "next";
import Link from "next/link";
import GuideImage from "@/components/GuideImage";
import GuideActionBar from "@/components/GuideActionBar";
import TrackedGuideLink from "@/components/TrackedGuideLink";

export const metadata: Metadata = {
  title: "Boggle Rules: How to Play, Diagonal Paths & Scoring Guide",
  description:
    "Learn how to play Boggle in 30 seconds: adjacent & diagonal paths, Qu tile, duplicate word cancellation, 4x4 vs 5x5 rules, and Classic vs WordGrid scoring.",
  alternates: { canonical: "/guides/boggle-rules-beginners/" },
  keywords: [
    "rules of boggle", "boggle rules", "how to play boggle",
    "rules for playing boggle", "boggle rules for beginners",
    "boggle word game rules", "boggle game instructions",
  ],
  openGraph: {
    title: "Boggle Rules for Beginners: How to Play, Score, and Win",
    description:
      "Learn adjacent letter paths, the Qu tile, and WordGrid's 1/2/4/6 scoring with a simple board example. Try a free round in your browser.",
    images: ["/images/seo/boggle-rules-paths.webp"],
  },
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Rules of Boggle: A Complete Beginner's Guide",
  description:
    "A complete walkthrough of the rules of Boggle for beginners, covering the grid, adjacency, word validity, and scoring.",
  author: { "@type": "Organization", name: "WordGrid" },
  publisher: { "@type": "Organization", name: "WordGrid" },
  datePublished: "2026-06-20",
  dateModified: "2026-12-31",
  mainEntityOfPage: "https://wordgrid.games/guides/boggle-rules-beginners/",
};

// FAQ schema targeting question-form long-tail queries seen in Search Console:
// "what are the rules of boggle?", "rules for playing boggle", etc.
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What are the rules of Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The rules of WordGrid are simple: letters are arranged in a square grid. Connect adjacent letters horizontally, vertically, or diagonally to make words. Words must be at least 3 letters long, cannot reuse a tile, and must be in the current dictionary. Choose Timed play for a clock or Zen for unlimited practice.",
      },
    },
    {
      "@type": "Question",
      name: "How do you play Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "To play WordGrid, drag your finger or mouse from one letter to an adjacent letter to spell a word. Letters must be neighbors in any direction. Release to submit. Each word must be 3+ letters, use each tile at most once, and be in the current dictionary.",
      },
    },
    {
      "@type": "Question",
      name: "What are the rules for playing Boggle with the Qu tile?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "In Boggle, Q almost always appears as 'Qu' on a single tile, because English words rarely use Q without a following U. The Qu tile takes up one cell but counts as two letters (Q and U) when you spell a word. You cannot split Q and U into separate tiles.",
      },
    },
    {
      "@type": "Question",
      name: "How long do you have in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "WordGrid offers Timed and Zen practice modes. The Daily board gives everyone the same board for the day.",
      },
    },
    {
      "@type": "Question",
      name: "Can you go diagonal in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. You can connect tiles horizontally, vertically, or diagonally in any of the 8 surrounding directions as long as each tile is used only once per word.",
      },
    },
    {
      "@type": "Question",
      name: "Do duplicate words count in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No, in multiplayer tabletop Boggle any word written by two or more players cancels out and scores 0 points for everyone who listed it. Only unique valid words score points.",
      },
    },
    {
      "@type": "Question",
      name: "What is the minimum word length in Boggle?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The minimum word length in Boggle is 3 letters. Two-letter words like 'AT' or 'GO' do not count, even though they are real English words. The shortest valid word you can submit is 3 letters.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Word Grid", item: "https://wordgrid.games/" },
    { "@type": "ListItem", position: 2, name: "Guides", item: "https://wordgrid.games/guides/" },
    { "@type": "ListItem", position: 3, name: "Boggle Rules for Beginners" },
  ],
};

// Example board for visual illustration
const EXAMPLE_BOARD = [
  ["T", "A", "P", "S"],
  ["R", "E", "I", "N"],
  ["G", "L", "D", "O"],
  ["Qu", "W", "H", "Y"],
];

export default function BoggleRulesGuide() {
  return (
    <main className="min-h-screen px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <article className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <div>
        <header className="mb-8">
          <nav className="text-sm text-text-dim flex items-center gap-2 mb-4">
            <Link href="/" className="hover:text-text">Home</Link>
            <span>/</span>
            <a href="/guides/" className="hover:text-text">Guides</a>
          </nav>
          <h1 className="text-4xl font-bold mb-2">
            Boggle Rules for Beginners: How to Play, Score, and Win
          </h1>
          <p className="text-text-muted">8 min read &middot; Updated December 31, 2026</p>
        </header>

        <section aria-labelledby="quick-rule-answers" className="mb-6 rounded-2xl border border-border bg-surface/50 p-5">
          <h2 id="quick-rule-answers" className="text-xl font-bold text-primary">
            Quick Answers to Common Boggle Rule Questions
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Can you go diagonal?</div>
              <p className="mt-1 text-text-muted">Yes — all 8 surrounding directions are legal.</p>
            </div>
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Do duplicates cancel out?</div>
              <p className="mt-1 text-text-muted">Yes — in multiplayer tabletop, shared words score 0.</p>
            </div>
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Minimum word length</div>
              <p className="mt-1 text-text-muted">3 letters on 4×4 (and WordGrid); 4 letters on 5×5 Big Boggle.</p>
            </div>
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Plurals &amp; verb forms</div>
              <p className="mt-1 text-text-muted">Yes — each valid form counts as its own word.</p>
            </div>
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Proper nouns &amp; acronyms</div>
              <p className="mt-1 text-text-muted">No — names, brands, and abbreviations are excluded.</p>
            </div>
            <div className="rounded-xl bg-bg/60 p-3.5 border border-border/70">
              <div className="font-bold text-text">Can you reuse a tile?</div>
              <p className="mt-1 text-text-muted">No — each die can only be used once per word.</p>
            </div>
          </div>
        </section>

        <section aria-labelledby="rules-quick-start" className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-5">
          <h2 id="rules-quick-start" className="text-xl font-bold">How to play in 30 seconds</h2>
          <p className="mt-2 leading-relaxed">Connect touching tiles in any direction to spell a word, then release to submit. Each tile can be used once per word. WordGrid Timed, Zen, and Daily accept words from the current 3–6 letter word list.</p>
          <div className="mt-4 grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
            <div>
              <div className="grid w-40 grid-cols-4 gap-1" aria-label="Example grid with the path T to A to P in the first row">
                {EXAMPLE_BOARD.flat().map((letter, index) => <span key={index} className={`flex h-9 items-center justify-center rounded-md border font-bold ${index < 3 ? "border-primary bg-primary/20 text-primary" : "border-border bg-surface"}`}>{letter}</span>)}
              </div>
              <p className="mt-2 text-sm font-semibold text-primary">T → A → P = TAP</p>
            </div>
            <div>
              <h3 className="font-semibold">WordGrid scoring</h3>
              <p className="mt-1 text-sm text-text-muted">3 letters: 1 point · 4: 2 · 5: 4 · 6: 6</p>
              <p className="mt-2 text-sm leading-relaxed text-text-muted">Qu is one tile and two letters. WordGrid uses its own word list and points; these differ from traditional Boggle. Complete has separate collection rules.</p>
              <div className="mt-3"><TrackedGuideLink href="/play/" label="Try your first board" detail="" compact /></div>
            </div>
          </div>
        </section>

        <GuideActionBar
          primary={{ href: "/play/", label: "Play the rules", detail: "Try a live board while the basics are fresh." }}
          secondary={{ href: "/guides/boggle-scoring-sheet/", label: "Score calculator", detail: "Classic 4x4, Big 5x5 & WordGrid points." }}
          tertiary={{ href: "/words/", label: "Study words", detail: "Build vocabulary and spot useful patterns." }}
          quaternary={{ href: "/solver/", label: "Review a board", detail: "Use Solver after you finish playing." }}
        />

        <div className="space-y-6 text-text">
          {/* Intro */}
          <section>
            <p className="leading-relaxed">
              If you&apos;re searching for the <strong>rules of Boggle</strong> or
              wondering <strong>how to play Boggle</strong>, this is the fastest
              place to start. The game looks busier than it is: a square grid,
              words built by connecting adjacent letters, and a choice between
              Timed or Zen practice.
            </p>
            <p className="leading-relaxed mt-3">
              Short version: find words of 3+ letters, move only to neighboring
              tiles, never reuse the same tile inside one word, skip proper nouns
              and abbreviations, and score more for longer words.
            </p>
            <p className="leading-relaxed mt-3">
              The good news? The rules are simpler than they look, and the core
              mechanics are the same whether you call it Boggle or word grid.
            </p>
            <p className="leading-relaxed mt-3">
              Once the rules make sense, the best next step is to{" "}
              <a href="/play/" className="text-primary hover:underline">
                play a round
              </a>{" "}
              and then move to{" "}
              <a href="/guides/boggle-scoring-sheet/" className="text-primary hover:underline">
                the scoring sheet
              </a>
              ,{" "}
              <a href="/guides/boggle-dictionary/" className="text-primary hover:underline">
                the dictionary guide
              </a>
              , or{" "}
              <a href="/guides/how-to-find-more-words/" className="text-primary hover:underline">
                how to find more words
              </a>
              .
            </p>
            <GuideImage
              src="/images/seo/boggle-rules-paths.webp"
              alt="Boggle rule diagram showing adjacent letter paths on a 4 by 4 word grid"
              caption="Boggle words are built by tracing adjacent letters horizontally, vertically, or diagonally."
              priority
            />
          </section>

          <section className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
            <h2 className="text-2xl font-semibold text-primary mb-3">
              After you learn the rules
            </h2>
            <p className="text-sm text-text-muted leading-relaxed">
              The fastest way to make the rules stick is to play one board, open
              the solver, and then study the most common words and pattern
              library pages.
            </p>
          </section>

          {/* The Grid */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              The Setup: A 4×4 Grid
            </h2>
            <p className="leading-relaxed">
              Every game starts with a grid of 16 letters arranged in 4 rows
              and 4 columns. In the original board game version, these come from
              shaking 16 dice in a plastic dome. In online versions like
              WordGrid, the letters are generated by a seeded random algorithm —
              but the idea is the same.
            </p>
            <p className="leading-relaxed mt-3">
              Here&apos;s an example of what a grid might look like:
            </p>

            {/* Visual grid */}
            <div className="my-4 inline-block bg-surface/50 rounded-xl p-4">
              <div className="grid grid-cols-4 gap-2">
                {EXAMPLE_BOARD.flat().map((letter, i) => (
                  <div
                    key={i}
                    className="w-12 h-12 flex items-center justify-center bg-surface rounded-lg font-bold text-lg border border-border"
                  >
                    {letter}
                  </div>
                ))}
              </div>
            </div>

            <p className="leading-relaxed">
              Notice the <strong>Qu</strong> tile in the bottom-left. In Boggle,
              Q almost always appears as &ldquo;Qu&rdquo; because English words
              almost never use Q without a U following it. It takes up a single
              cell but counts as two letters when spelling words.
            </p>
          </section>

          {/* How Letters Connect */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              How Letters Connect
            </h2>
            <p className="leading-relaxed">
              This is the core mechanic, and it&apos;s the part that confuses
              people the most. To spell a word, you connect letters that are
              <strong> adjacent</strong> to each other. &ldquo;Adjacent&rdquo;
              means any of the 8 surrounding cells:
            </p>
            <ul className="space-y-1 ml-4 mt-3">
              <li>Left, right, up, down (the 4 direct neighbors)</li>
              <li>The 4 diagonals (top-left, top-right, bottom-left, bottom-right)</li>
            </ul>
            <p className="leading-relaxed mt-3">
              Think of it like a king in chess — it can move to any of the 8
              surrounding squares. You trace a path from letter to letter,
              spelling out a word as you go.
            </p>

            {/* Visual example path */}
            <div className="my-4 bg-surface/50 rounded-xl p-4 border-l-4 border-primary">
              <p className="text-sm leading-relaxed">
                <strong>Example:</strong> Starting from the <strong>T</strong> in
                the top-left of the grid above, you could trace:
              </p>
              <ul className="space-y-1 ml-4 mt-2 text-sm font-mono">
                <li>T &rarr; A &rarr; P = &ldquo;TAP&rdquo;</li>
                <li>T &rarr; A &rarr; P &rarr; S = &ldquo;TAPS&rdquo;</li>
                <li>T &rarr; E &rarr; A &rarr; R = &ldquo;TEAR&rdquo;</li>
                <li>T &rarr; R &rarr; E &rarr; I &rarr; N = &ldquo;TREIN&rdquo; (not valid!)</li>
              </ul>
              <p className="text-sm text-text-muted mt-2">
                The path can zigzag in any direction. But each tile can only be
                used once per word.
              </p>
            </div>
          </section>

          {/* Word Validity */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              What Counts as a Valid Word?
            </h2>
            <p className="leading-relaxed mb-3">
              There are three rules:
            </p>
            <ol className="space-y-3 ml-4 list-decimal">
              <li>
                <strong>Minimum length of 3 letters.</strong> Two-letter words
                like &ldquo;AT&rdquo; or &ldquo;GO&rdquo; don&apos;t count,
                even though they&apos;re real words. The shortest acceptable
                word is 3 letters.
              </li>
              <li>
                <strong>Must be in the dictionary.</strong> Proper nouns
                (&ldquo;Paris&rdquo;, &ldquo;Google&rdquo;), abbreviations
                (&ldquo;TV&rdquo;, &ldquo;ASAP&rdquo;), and foreign words
                generally don&apos;t count. If it wouldn&apos;t be in a standard
                English dictionary, it&apos;s not valid.
              </li>
              <li>
                <strong>No repeating tiles.</strong> You can&apos;t use the same
                letter tile twice in one word. If there&apos;s only one
                &ldquo;T&rdquo; on the board, you can&apos;t spell
                &ldquo;TENT&rdquo; (you&apos;d need two T&apos;s in reachable
                positions).
              </li>
            </ol>
            <p className="leading-relaxed mt-3">
              One thing that trips people up: <em>the same word can&apos;t be
              submitted twice.</em> Once you&apos;ve found &ldquo;STAR&rdquo;,
              submitting it again earns nothing. But different forms of the same
              root — STAR, STARS, START — are all separate words and all valid.
            </p>
          </section>

          {/* Scoring */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              How Scoring Works: Classic Tabletop vs WordGrid Online
            </h2>
            <p className="leading-relaxed mb-3">
              Classic tabletop Boggle and WordGrid Online use different point
              tables. Check whichever column matches your game:
            </p>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 text-text-muted">Word Length</th>
                  <th className="text-left py-2 text-text-muted">Classic 4×4 Tabletop</th>
                  <th className="text-left py-2 text-text-muted">WordGrid Online</th>
                  <th className="text-left py-2 text-text-muted">Example</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["3 letters", "1 pt", "1 pt", "CAT, RUN, THE"],
                  ["4 letters", "1 pt", "2 pts", "PLAY, STAR, WORD"],
                  ["5 letters", "2 pts", "4 pts", "QUEST, TRAIN, BOARD"],
                  ["6 letters", "3 pts", "6 pts", "PLAYER, GARDEN, ACTION"],
                  ["7 letters", "5 pts", "Outside 3–6 list", "Playing, Starter"],
                  ["8+ letters", "11 pts", "Outside 3–6 list", "Treasure, Gardens"],
                ].map(([len, classic, wg, example]) => (
                  <tr key={len} className="border-b border-surface">
                    <td className="py-2 font-semibold">{len}</td>
                    <td className="py-2">{classic}</td>
                    <td className="py-2 text-primary font-semibold">{wg}</td>
                    <td className="py-2 text-text-dim text-xs">{example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="leading-relaxed mt-3">
              In Big Boggle (5×5 / 6×6) tabletop games, the Classic point values
              apply with a 4-letter minimum. WordGrid&apos;s current online
              dictionary contains words through 6 letters.
            </p>
            <p className="leading-relaxed mt-3">
              Need to tally a multiplayer round with automatic duplicate cancellation?
              Open the{" "}
              <a href="/guides/boggle-scoring-sheet/" className="text-primary hover:underline">
                Boggle score calculator &amp; scoring chart
              </a>
              .
            </p>
          </section>

          {/* Time limit */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              The Clock
            </h2>
            <p className="leading-relaxed">
              Timed mode adds a clock when you want a faster scan. Zen mode lets
              you work through the same route rules without a clock.
            </p>
            <p className="leading-relaxed mt-3">
              In WordGrid, you can also choose no-timer &ldquo;Zen&rdquo; practice if
              you just want to relax and find words at your own pace. The Daily
              board gives everyone the same board for the day.
            </p>
          </section>

          {/* Quick strategy tip */}
          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              What to Learn After the Rules
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="/guides/boggle-scoring-sheet/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Boggle Scoring Sheet</div>
                <p className="mt-1 text-sm text-text-muted">
                  Learn the exact point table and why 5+ letter words matter so much.
                </p>
              </a>
              <a href="/guides/boggle-dictionary/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Boggle Dictionary</div>
                <p className="mt-1 text-sm text-text-muted">
                  See what counts as a valid word and which word families show up most.
                </p>
              </a>
              <a href="/guides/boggle-solver/" className="block rounded-xl bg-surface/50 p-4 hover:bg-surface transition">
                <div className="font-semibold text-primary">Boggle Solver Guide</div>
                <p className="mt-1 text-sm text-text-muted">
                  Review missed words after a game and turn them into practice material.
                </p>
              </a>
              <a href="/play/" className="block rounded-xl bg-primary/10 border border-primary/20 p-4 hover:bg-primary/15 transition">
                <div className="font-semibold text-primary">Play a Live Round</div>
                <p className="mt-1 text-sm text-text-muted">
                  Use the rules right away on a timed, Daily, or Zen board.
                </p>
              </a>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold text-primary mb-3">
              One Tip Before You Start
            </h2>
            <p className="leading-relaxed">
              Don&apos;t overthink it. A lot of beginners sit there staring at
              the grid trying to find the perfect 7-letter word. Meanwhile
              they&apos;re missing three easy 3-letter words right in front of
              them.
            </p>
            <p className="leading-relaxed mt-3">
              The best approach for your first few games: grab every short word
              you can see, then go back and look for longer ones. Speed beats
              perfection. You&apos;ll naturally start spotting longer words as
              you play more.
            </p>
            <p className="leading-relaxed mt-3">
              Once you&apos;re comfortable, jump into the game or keep reading:
            </p>
            <ul className="space-y-1 ml-4 mt-2">
              <li>
                <a href="/play/" className="text-primary hover:underline">
                  Play Word Grid Online Free
                </a>{" "}
                — start a practice round immediately
              </li>
              <li>
                <a href="/guides/how-to-find-more-words/" className="text-primary hover:underline">
                  How to Find More Words
                </a>{" "}
                — six specific techniques for spotting words faster
              </li>
              <li>
                <a href="/guides/word-grid-strategies/" className="text-primary hover:underline">
                  Word Grid Strategies
                </a>{" "}
                — scoring math, time management, and word families
              </li>
            </ul>
          </section>

          {/* CTA */}
          <div className="mt-8 p-6 bg-indigo-900/30 rounded-xl border border-indigo-800/50">
            <h2 className="text-xl font-semibold text-primary mb-2">
              Play Your First Game
            </h2>
            <p className="text-text mb-4">
              You know the rules now. The best way to learn is to just play a
              round — you&apos;ll pick it up in about 30 seconds.
            </p>
            <div className="flex gap-3">
              <a
                href="/play/"
                className="px-6 py-3 bg-primary hover:bg-primary-hover transition rounded-xl font-semibold"
              >
                Play a Free Game
              </a>
              <a
                href="/daily/"
                className="px-6 py-3 bg-surface hover:bg-surface-hover transition rounded-xl font-semibold"
              >
                Daily board
              </a>
            </div>
          </div>

          {/* Related */}
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="text-lg font-semibold mb-3">Keep Reading</h2>
            <div className="space-y-3">
              <a href="/guides/play-word-grid-online/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">Play Word Grid Online &rarr;</div>
                <div className="text-sm text-text-muted">The fastest way to move from rules to a live round.</div>
              </a>
              <a href="/guides/how-to-find-more-words/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">How to Find More Words in Word Grid Puzzles &rarr;</div>
                <div className="text-sm text-text-muted">Ready to go beyond the basics? Six proven word-finding techniques.</div>
              </a>
              <a href="/guides/word-grid-strategies/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">Word Grid Strategies &rarr;</div>
                <div className="text-sm text-text-muted">Turn rule knowledge into better scores and timing.</div>
              </a>
              <a href="/guides/boggle-scoring-sheet/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">Boggle Scoring Sheet &rarr;</div>
                <div className="text-sm text-text-muted">Use the current WordGrid point table and same-board comparisons as your next step.</div>
              </a>
              <a href="/guides/boggle-solver/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">Word Grid Solver &rarr;</div>
                <div className="text-sm text-text-muted">Check missed words after a game without interrupting fair play.</div>
              </a>
              <a href="/guides/word-grid-vs-boggle/" className="block bg-surface/50 hover:bg-surface transition rounded-xl p-4">
                <div className="font-semibold text-primary">Word Grid vs Boggle: What&apos;s the Difference? &rarr;</div>
                <div className="text-sm text-text-muted">How modern word grid games compare to the 1972 original.</div>
              </a>
              <a href="/guides/" className="block text-sm text-text-dim hover:text-text">
                Browse all guides &rarr;
              </a>
            </div>
          </div>
        </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-8">
            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-xl shadow-black/10">
              <h2 className="text-2xl font-bold">Rules at a glance</h2>
              <p className="mt-3 text-sm text-text-muted leading-relaxed">
                On desktop, use this rail to keep the core rules visible while you
                read through scoring, the timer, and the Qu tile.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-text">Try it now</h2>
              <div className="mt-4 grid gap-2">
                <a href="/play/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Play now
                </a>
                <a href="/daily/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Daily board
                </a>
                <a href="/guides/how-to-find-more-words/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Find more words
                </a>
                <a href="/guides/boggle-scoring-sheet/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Scoring guide
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6">
              <h2 className="text-lg font-semibold text-text">Related pages</h2>
              <div className="mt-4 grid gap-2">
                <a href="/guides/boggle-dictionary/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Dictionary
                </a>
                <a href="/guides/boggle-solver/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Solver guide
                </a>
                <a href="/guides/word-grid-strategies/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Score higher
                </a>
                <a href="/guides/play-boggle-online-free/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Play online free
                </a>
                <a href="/guides/word-grid-vs-boggle/" className="rounded-xl bg-bg/60 px-4 py-3 font-semibold hover:bg-surface-hover transition">
                  Compare versions
                </a>
              </div>
            </div>
          </aside>
        </div>
      </article>
    </main>
  );
}
