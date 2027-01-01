import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://wordgrid.games";

export const metadata: Metadata = {
  title: "About WordGrid",
  description:
    "Learn about WordGrid: our free browser word-grid modes, tabletop companion tools, curated dictionaries, scoring transparency, and privacy-first design.",
  alternates: { canonical: `${BASE_URL}/about/` },
};

export default function AboutPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">About WordGrid</h1>
      <p className="mt-2 text-sm text-text-dim">Last updated: January 1, 2027</p>

      <div className="mt-6 space-y-6 leading-relaxed text-text-muted">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">What WordGrid is</h2>
          <p>
            WordGrid is a free browser-based adjacent-letter word puzzle game and practical
            companion for tabletop word-grid players, classrooms, and families. There is no
            download, no account sign-up, and no paywall required to play or use our study tools.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">Game modes and practical tools</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <Link href="/daily/" className="font-semibold text-primary hover:underline">Daily</Link>
              : One shared 4×4 board each day with a three-minute timer and local streak tracking.
            </li>
            <li>
              <Link href="/complete/" className="font-semibold text-primary hover:underline">Complete</Link>
              : An untimed full-board collection challenge with progressive hints and an optional daily leaderboard.
            </li>
            <li>
              <Link href="/play/" className="font-semibold text-primary hover:underline">Play</Link> and{" "}
              <Link href="/zen/" className="font-semibold text-primary hover:underline">Zen</Link>
              : Unlimited 4×4, 5×5, and 6×6 boards for timed sprints or relaxed pattern practice.
            </li>
            <li>
              <Link href="/weekly/" className="font-semibold text-primary hover:underline">Weekly</Link> and{" "}
              <Link href="/training/" className="font-semibold text-primary hover:underline">Training</Link>
              : Focused drills for prefixes, suffixes, Qu tiles, and longer words.
            </li>
            <li>
              Tabletop tools: Our interactive{" "}
              <Link href="/guides/boggle-scoring-sheet/" className="font-semibold text-primary hover:underline">Boggle Score Calculator</Link>,{" "}
              <Link href="/guides/boggle-generator/" className="font-semibold text-primary hover:underline">Custom &amp; Classroom Board Generator</Link>,{" "}
              <Link href="/guides/boggle-dictionary/" className="font-semibold text-primary hover:underline">Batch Word Checker</Link>, and post-game{" "}
              <Link href="/solver/" className="font-semibold text-primary hover:underline">Solver</Link>{" "}
              help resolve disputes, run classroom warm-ups, and review missed routes after a round.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">Dictionaries and scoring transparency</h2>
          <p>
            Timed, Zen, Daily, and Solver modes validate against WordGrid&apos;s curated English
            word list of more than 55,000 words (3 to 6 letters), scoring 3-letter words at 1 point,
            4-letter words at 2, 5-letter words at 4, and 6-letter words at 6. Complete uses a
            separate, independently assembled editorial list of 4+ letter words designed for full
            board discovery.
          </p>
          <p>
            Because physical tabletop games use different length rules, our guides and score
            calculator clearly separate <strong>WordGrid online scoring</strong> from{" "}
            <strong>Classic 4×4 Boggle</strong> and <strong>Big Boggle (5×5 / 6×6)</strong> rules
            (including 7-letter words for 5 points, 8+ letter words for 11 points, and duplicate
            cancellation).
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">Privacy and offline-first design</h2>
          <p>
            Personal progress—including streaks, settings, Complete collections, and recent round
            history—stays in your browser storage. Once set up online, core modes and dictionaries
            are cached by a Service Worker for offline play. See our{" "}
            <Link href="/privacy/" className="font-semibold text-primary hover:underline">Privacy Policy</Link>{" "}
            and{" "}
            <Link href="/terms/" className="font-semibold text-primary hover:underline">Terms of Use</Link>{" "}
            for full details on local storage, optional analytics consent, and advertising disclosures.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">Independent project</h2>
          <p>
            The product name is <strong>WordGrid</strong>. References to Boggle describe the
            familiar adjacent-letter word-grid game format and tabletop rules; WordGrid is an
            independent site and is not affiliated with or endorsed by Hasbro.
          </p>
          <p>
            Have a correction, accessibility note, or question? Visit our{" "}
            <Link href="/contact/" className="font-semibold text-primary hover:underline">Contact page</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
