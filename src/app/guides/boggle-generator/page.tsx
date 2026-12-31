import type { Metadata } from "next";
import Link from "next/link";
import { GuideDesktopShell } from "@/components/GuideDesktopShell";
import GuideActionBar from "@/components/GuideActionBar";
import BoardGenerator from "@/components/BoardGenerator";

export const metadata: Metadata = {
  title: "Free Boggle Board Generator (4×4, 5×5, 6×6) — Custom, Classroom & Printable",
  description:
    "Generate free 4x4, 5x5, or 6x6 Boggle boards online. Customize letters, embed vocabulary words, project with a classroom timer, print worksheets, or play instantly.",
  alternates: { canonical: "/guides/boggle-generator/" },
  keywords: [
    "boggle generator",
    "boggle board generator",
    "boggle maker",
    "classroom boggle generator",
    "custom boggle board",
    "printable boggle generator",
    "boggle 5x5 generator",
    "boggle 6x6 generator",
  ],
  openGraph: {
    title: "Free Boggle Board Generator (4×4, 5×5, 6×6) — Custom & Printable",
    description:
      "Create random or custom Boggle boards, embed theme words, open a full-screen classroom timer, print worksheets, and inspect the WordGrid answer key.",
  },
};

const BASE_URL = "https://wordgrid.games";

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Free Boggle Board Generator: Custom, Classroom & Printable",
  description:
    "Generate 4x4, 5x5, or 6x6 Boggle boards with custom letters, embedded vocabulary words, classroom presentation timer, printable worksheets, and an optional answer key.",
  author: { "@type": "Organization", name: "WordGrid" },
  publisher: { "@type": "Organization", name: "WordGrid" },
  dateModified: "2026-12-31",
  mainEntityOfPage: `${BASE_URL}/guides/boggle-generator/`,
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do I generate a new Boggle board?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Choose 4x4, 5x5, or 6x6 in the generator above and select Generate new board. You can play that exact layout immediately in Timed or Zen mode, share a link, project it on screen, or print a worksheet.",
      },
    },
    {
      "@type": "Question",
      name: "Can I customize letters or embed my own vocabulary words?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Use Edit tiles to click and change any square (Q automatically formats as Qu) or paste a full letter sequence. You can also enter up to 5 target words in the Embed custom words field and build a board that contains valid adjacent paths for them.",
      },
    },
    {
      "@type": "Question",
      name: "Can teachers project or print the generated board?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes. Select Present / Timer to open a full-screen classroom board with a countdown timer and Hide/Show letters toggle. Select Print Worksheet for a clean printable grid with blank writing lines.",
      },
    },
    {
      "@type": "Question",
      name: "How does the Answer Key work?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Click Answer Key to solve the current grid against WordGrid's built-in 3-6 letter dictionary. For longer custom or tabletop words beyond 6 letters, use the embedded words check to confirm your custom list.",
      },
    },
  ],
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "WordGrid", item: `${BASE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Guides", item: `${BASE_URL}/guides/` },
    { "@type": "ListItem", position: 3, name: "Boggle Generator" },
  ],
};

export default function BoggleGeneratorGuide() {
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
        <header className="mb-8 no-print">
          <nav className="mb-4 flex items-center gap-2 text-sm text-text-dim">
            <Link href="/" className="hover:text-text">WordGrid</Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-text">Guides</Link>
          </nav>
          <h1 className="mb-2 text-4xl font-bold">
            Free Boggle board generator: custom, classroom &amp; printable
          </h1>
          <p className="text-text-muted">
            Build a 4×4, 5×5, or 6×6 board, embed themed words, project a classroom timer, or print worksheets.
          </p>
        </header>

        <BoardGenerator />

        <div className="no-print">
          <GuideActionBar
            primary={{ href: "/play/", label: "Start a board", detail: "Choose Timed or Zen practice." }}
            secondary={{ href: "/guides/boggle-scoring-sheet/", label: "Score calculator", detail: "Tally multiplayer rounds." }}
            tertiary={{ href: "/solver/", label: "Open solver", detail: "Review a finished grid." }}
            quaternary={{ href: "/guides/boggle-rules-printable/", label: "Printable rules", detail: "Keep rules and scoring handy." }}
          />
        </div>

        <div className="no-print max-w-3xl space-y-8 text-text">
          <section className="space-y-3 leading-relaxed">
            <p>
              Use this <strong>Boggle board generator</strong> for solo practice,
              family game nights, or classroom warm-ups. Preview a fresh 4×4, 5×5,
              or 6×6 layout, then launch the exact letters in Timed or Zen mode—or
              send a link so everyone plays the same grid.
            </p>
            <p>
              Teachers and party hosts can embed up to 5 target vocabulary or
              holiday words, switch into full-screen Present mode with a countdown
              clock and Hide/Show reveal toggle, and print clean worksheets with
              writing lines.
            </p>
          </section>

          <section className="rounded-xl border border-border bg-surface/50 p-5">
            <h2 className="mb-3 text-2xl font-semibold text-primary">What you can build today</h2>
            <ul className="space-y-2 leading-relaxed">
              <li>Fresh 4×4, 5×5, and 6×6 boards with one-click Play Timed, Play Zen, and Share links.</li>
              <li>Custom tile editing and bulk letter pasting (Q formats automatically as Qu).</li>
              <li>Embedded custom words (up to 5 per board) with honest placed/unplaced feedback.</li>
              <li>Full-screen classroom Present / Timer mode with Hide/Show letters.</li>
              <li>Printable worksheet layout with blank writing lines and optional Answer Key.</li>
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">
              Note: Online gameplay and the built-in Answer Key use WordGrid&apos;s 3–6 letter dictionary.
              Custom words you embed can be longer than 6 letters for printed or classroom tabletop rounds.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">Quick ideas for classroom &amp; party rounds</h2>
            <ol className="ml-4 list-decimal space-y-3 leading-relaxed">
              <li>Enter 3–5 spelling or seasonal words in the custom words box and build a board.</li>
              <li>Open <strong>Present / Timer</strong>, pick a countdown length, and keep letters hidden until everyone is ready.</li>
              <li>After time expires, toggle <strong>Answer Key</strong> or check disputed words in the <Link href="/guides/boggle-dictionary/" className="text-primary hover:underline">Boggle word checker</Link>.</li>
              <li>Use the <Link href="/guides/boggle-scoring-sheet/" className="text-primary hover:underline">score calculator</Link> to cancel duplicates across players automatically.</li>
            </ol>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">Questions about generating boards</h2>
            <div className="space-y-3">
              {faqSchema.mainEntity.map((item) => (
                <details key={item.name} className="rounded-xl bg-surface/50 p-4 first:open">
                  <summary className="cursor-pointer font-semibold">{item.name}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-text-muted">{item.acceptedAnswer.text}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </GuideDesktopShell>
    </main>
  );
}
