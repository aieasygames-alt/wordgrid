import type { Metadata } from "next";
import Link from "next/link";

const BASE_URL = "https://wordgrid.games";

export const metadata: Metadata = {
  title: "Contact WordGrid",
  description:
    "Contact WordGrid for dictionary corrections, bug and accessibility reports, leaderboard removal, or privacy inquiries.",
  alternates: { canonical: `${BASE_URL}/contact/` },
};

export default function ContactPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Contact WordGrid</h1>
      <p className="mt-2 text-sm text-text-dim">Last updated: January 1, 2027</p>

      <div className="mt-6 space-y-6 leading-relaxed text-text-muted">
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-primary">
            Email
          </div>
          <p className="mt-2 text-lg font-bold text-text">
            <a className="text-primary hover:underline" href="mailto:hello@wordgrid.games">
              hello@wordgrid.games
            </a>
          </p>
          <p className="mt-2 text-sm text-text-muted">
            If your browser does not open a mail app automatically, copy the address above into
            your preferred email client. We review legitimate site-related messages regularly and
            aim to reply within a few business days.
          </p>
        </div>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-text">What you can contact us about</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface/50 p-4">
              <h3 className="font-semibold text-text">Dictionary &amp; word corrections</h3>
              <p className="mt-1 text-sm">
                Report missing common words, questionable entries, or scoring mismatches. Include
                the game mode (Daily, Play, or Complete) and the word in question.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface/50 p-4">
              <h3 className="font-semibold text-text">Bug &amp; accessibility reports</h3>
              <p className="mt-1 text-sm">
                Share the page URL, device/browser version, and steps to reproduce any layout,
                touch, keyboard, or screen-reader issue.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface/50 p-4">
              <h3 className="font-semibold text-text">Leaderboard removal &amp; privacy</h3>
              <p className="mt-1 text-sm">
                Request removal of a public Complete or Challenge leaderboard display name, or ask
                questions about cookies, analytics, and advertising disclosures.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface/50 p-4">
              <h3 className="font-semibold text-text">Classroom &amp; tabletop tools</h3>
              <p className="mt-1 text-sm">
                Suggest improvements for the printable board generator, score calculator, batch
                word checker, or strategy guides.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-semibold text-text">Privacy note</h2>
          <p>
            Please do not include passwords, payment details, or sensitive personal information in
            your message. For details on how WordGrid handles browser storage, optional analytics,
            and advertising, see our{" "}
            <Link href="/privacy/" className="font-semibold text-primary hover:underline">Privacy Policy</Link>,{" "}
            <Link href="/terms/" className="font-semibold text-primary hover:underline">Terms of Use</Link>, and{" "}
            <Link href="/about/" className="font-semibold text-primary hover:underline">About page</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
