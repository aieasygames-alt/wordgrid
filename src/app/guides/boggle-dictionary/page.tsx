import type { Metadata } from "next";
import Link from "next/link";
import { GuideDesktopShell } from "@/components/GuideDesktopShell";
import GuideActionBar from "@/components/GuideActionBar";
import BoggleWordChecker from "@/components/BoggleWordChecker";

export const metadata: Metadata = {
  title: "Boggle Dictionary & Word Checker — Check Valid Words & Points",
  description:
    "Check one or multiple Boggle words at once against WordGrid's 55,000+ word dictionary, see Classic 4x4, Big 5x5, and WordGrid points, and settle common tabletop word disputes.",
  alternates: { canonical: "/guides/boggle-dictionary/" },
  keywords: [
    "boggle dictionary",
    "boggle word checker",
    "boggle dictionary checker",
    "boggle valid words",
    "is it a boggle word",
    "boggle word list",
  ],
  openGraph: {
    title: "Boggle Dictionary & Word Checker — Batch Check & Points",
    description:
      "Batch-check up to 25 words against WordGrid's 55,000+ dictionary, compare Classic/Big/WordGrid points, and settle common tabletop Boggle disputes.",
  },
};

const BASE_URL = "https://wordgrid.games";

const faqItems = [
  {
    question: "How do I check if a Boggle word is valid?",
    answer:
      "Use the batch checker above to test one or up to 25 words at once. In WordGrid Online, a word must appear in the built-in 3-6 letter list and follow a legal adjacent path without reusing a tile.",
  },
  {
    question: "Are two-letter words allowed in Boggle?",
    answer:
      "No. Classic 4x4 Boggle and WordGrid Online require at least 3 letters, and Big Boggle (5x5 / 6x6) requires at least 4 letters. Two-letter words like QI or AT do not score.",
  },
  {
    question: "How many words are in the WordGrid dictionary?",
    answer:
      "WordGrid validates rounds against a built-in gameplay list of more than 55,000 words covering 3 to 6 letters. It is a game-specific list, so rare abbreviations or general-dictionary entries may not be included.",
  },
  {
    question: "Are plurals, verb tenses, and proper nouns allowed?",
    answer:
      "Common plurals and verb tenses (such as cats, played, or runs) are allowed as long as the full path exists on the board. Proper nouns, abbreviations, contractions, and hyphenated words are not allowed.",
  },
] as const;

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "Boggle Dictionary & Word Checker: Check Valid Words & Points",
  description:
    "Batch Boggle word checker with Classic 4x4, Big 5x5, and WordGrid Online point values plus common tabletop word dispute rules.",
  author: { "@type": "Organization", name: "WordGrid" },
  publisher: { "@type": "Organization", name: "WordGrid" },
  dateModified: "2026-12-31",
  mainEntityOfPage: `${BASE_URL}/guides/boggle-dictionary/`,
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

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "WordGrid", item: `${BASE_URL}/` },
    { "@type": "ListItem", position: 2, name: "Guides", item: `${BASE_URL}/guides/` },
    { "@type": "ListItem", position: 3, name: "Boggle Dictionary" },
  ],
};

export default function BoggleDictionaryGuide() {
  return (
    <main className="min-h-screen px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <GuideDesktopShell>
        <header className="mb-8">
          <nav className="mb-4 flex items-center gap-2 text-sm text-text-dim">
            <Link href="/" className="hover:text-text">WordGrid</Link>
            <span>/</span>
            <Link href="/guides/" className="hover:text-text">Guides</Link>
          </nav>
          <h1 className="mb-2 text-4xl font-bold">Boggle dictionary and word checker</h1>
          <p className="text-text-muted">
            Check one or up to 25 words at once, compare Classic 4×4, Big 5×5, and WordGrid point values, and settle common tabletop disputes.
          </p>
        </header>

        <div className="mb-8 max-w-3xl">
          <BoggleWordChecker />
        </div>

        <GuideActionBar
          primary={{ href: "/guides/boggle-scoring-sheet/", label: "Score calculator", detail: "Cancel duplicates across players." }}
          secondary={{ href: "/play/", label: "Play a board", detail: "Start Timed or Zen practice." }}
          tertiary={{ href: "/solver/", label: "Review a board", detail: "Find missed routes after play." }}
          quaternary={{ href: "/words/", label: "Browse words", detail: "Study current word lists." }}
        />

        <div className="max-w-3xl space-y-8 text-text">
          <section className="rounded-2xl border border-border bg-surface/50 p-5">
            <h2 className="mb-3 text-2xl font-semibold text-primary">Common Boggle word disputes</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-bg/60 p-4 border border-border/70">
                <h3 className="font-semibold text-text">Two-letter words</h3>
                <p className="mt-1 text-sm text-text-muted">
                  <strong>Not allowed</strong> in Classic 4×4 Boggle or WordGrid Online (3-letter minimum). Big 5×5 Boggle requires 4 letters minimum.
                </p>
              </div>
              <div className="rounded-xl bg-bg/60 p-4 border border-border/70">
                <h3 className="font-semibold text-text">Plurals &amp; verb tenses</h3>
                <p className="mt-1 text-sm text-text-muted">
                  <strong>Allowed.</strong> Singular, plural, past tense, and -ing forms all count as separate words when each has a valid path on the board.
                </p>
              </div>
              <div className="rounded-xl bg-bg/60 p-4 border border-border/70">
                <h3 className="font-semibold text-text">Proper nouns &amp; abbreviations</h3>
                <p className="mt-1 text-sm text-text-muted">
                  <strong>Not allowed.</strong> Capitalized names, brands, places, and acronyms are excluded unless they also exist as common dictionary words.
                </p>
              </div>
              <div className="rounded-xl bg-bg/60 p-4 border border-border/70">
                <h3 className="font-semibold text-text">The Qu tile rule</h3>
                <p className="mt-1 text-sm text-text-muted">
                  Qu sits on <strong>one square</strong> and counts as <strong>two letters</strong> (Q and U). You cannot split Q from U or skip past the tile.
                </p>
              </div>
              <div className="rounded-xl bg-bg/60 p-4 border border-border/70 sm:col-span-2">
                <h3 className="font-semibold text-text">Hyphenated words &amp; contractions</h3>
                <p className="mt-1 text-sm text-text-muted">
                  <strong>Not allowed.</strong> Words requiring apostrophes or hyphens are excluded from standard Boggle dictionaries and WordGrid rounds.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-3 leading-relaxed">
            <p>
              This <strong>Boggle word checker</strong> uses the built-in WordGrid gameplay dictionary of more than 55,000 words (3–6 letters) and displays Classic 4×4, Big 5×5, and WordGrid Online point values side by side.
            </p>
            <p>
              Remember: dictionary membership alone does not score a word. It must also trace through horizontally, vertically, or diagonally adjacent tiles without reusing any tile.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">A useful post-game routine</h2>
            <ol className="ml-4 list-decimal space-y-3 leading-relaxed">
              <li>Finish your round before checking questionable words.</li>
              <li>Paste disputed words into the batch checker above to verify membership and point values.</li>
              <li>Open the <Link href="/guides/boggle-scoring-sheet/" className="text-primary hover:underline">Boggle score calculator</Link> to cancel duplicates across players.</li>
              <li>Study common patterns in the <Link href="/guides/boggle-word-lists/" className="text-primary hover:underline">Boggle word lists</Link> before your next game.</li>
            </ol>
          </section>

          <section>
            <h2 className="mb-3 text-2xl font-semibold text-primary">Questions about the WordGrid dictionary</h2>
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
