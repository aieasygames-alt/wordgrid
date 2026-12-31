import type { Metadata } from "next";
import Link from "next/link";
import TrackedReplayLink from "@/components/TrackedReplayLink";
import { notFound } from "next/navigation";
import {
  formatArchiveDate,
  getDailyArchiveEntry,
} from "@/lib/daily-archive";
import { getPublishedArchiveDates, isIndexableArchiveDate } from "@/lib/archive-dates";
import { buildBoardUrl } from "@/lib/board-link";

const BASE_URL = "https://wordgrid.games";

type PageProps = {
  params: Promise<{
    date: string;
  }>;
};

export function generateStaticParams() {
  return getPublishedArchiveDates().map((date) => ({ date }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { date } = await params;
  const entry = getDailyArchiveEntry(date);
  if (!entry) {
    return {
      title: "Daily Archive",
    };
  }

  return {
    title: `${formatArchiveDate(entry.date)} Daily Board — WordGrid`,
    description:
      `Review the WordGrid daily board for ${formatArchiveDate(entry.date)} with ${entry.totalWords} possible words, ${entry.totalPossibleScore} possible points, and the strongest word paths.`,
    alternates: { canonical: `${BASE_URL}/daily/archive/${entry.date}/` },
    robots: {
      index: isIndexableArchiveDate(entry.date),
      follow: true,
    },
    openGraph: {
      title: `${formatArchiveDate(entry.date)} Daily Board — WordGrid`,
      description: entry.detail,
      url: `${BASE_URL}/daily/archive/${entry.date}/`,
    },
  };
}

export default async function DailyArchiveDetailPage({ params }: PageProps) {
  const { date } = await params;
  const entry = getDailyArchiveEntry(date);
  if (!entry) {
    notFound();
  }

  const archive = getPublishedArchiveDates();
  const index = archive.indexOf(entry.date);
  const newer = index > 0 ? archive[index - 1] : null;
  const older = index >= 0 && index < archive.length - 1 ? archive[index + 1] : null;
  const replayPath = buildBoardUrl("/play/", entry.grid, {
    mode: "timed",
    source: "daily-archive",
    date: entry.date,
  });
  const challengePath = buildBoardUrl("/challenge/", entry.grid, {
    score: entry.totalPossibleScore,
    mode: "daily",
    date: entry.date,
    max: entry.totalPossibleScore,
  });
  const solverPath = buildBoardUrl("/solver/", entry.grid);

  const detailSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${formatArchiveDate(entry.date)} Daily Board`,
    url: `${BASE_URL}/daily/archive/${entry.date}/`,
    description: entry.detail,
    about: [
      `${entry.totalWords} possible words`,
      `${entry.totalPossibleScore} possible points`,
      `${entry.bestWords[0]?.word || "word"} as a high-scoring answer`,
    ],
  };

  return (
    <main className="min-h-screen px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(detailSchema) }}
      />

      <article className="mx-auto max-w-7xl">
        <header className="mb-8">
          <nav className="text-sm text-text-dim flex items-center gap-2 mb-4">
            <Link href="/" className="hover:text-text">
              WordGrid
            </Link>
            <span>/</span>
            <Link href="/daily/archive/" className="hover:text-text">
              Archive
            </Link>
            <span>/</span>
            <span className="text-text">{formatArchiveDate(entry.date)}</span>
          </nav>

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <span className="inline-flex items-center rounded-full border border-border bg-surface/60 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-text-dim">
                Daily board
              </span>
              <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">
                {formatArchiveDate(entry.date)}
              </h1>
              <p className="mt-4 max-w-2xl text-base sm:text-lg text-text-muted leading-relaxed">
                A single daily board with enough context to help you review the
                pattern, compare it to nearby dates, and jump back into the
                live challenge when you want to play.
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-xl shadow-black/10">
              <div className="grid gap-4 sm:grid-cols-3">
                <Metric label="Label" value={entry.label} />
                <Metric label="Words" value={entry.totalWords} />
                <Metric label="Max score" value={entry.totalPossibleScore} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <TrackedReplayLink href={replayPath} date={entry.date} source="archive_detail_header" className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-hover transition font-semibold shadow-lg shadow-primary/20">
                  Replay this board
                </TrackedReplayLink>
                <Link href={challengePath} className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover transition font-semibold">
                  Challenge a friend
                </Link>
                <Link href={solverPath} className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover transition font-semibold">
                  Review in Solver
                </Link>
                <Link href="/daily/archive/" className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover transition font-semibold">
                  Back to archive
                </Link>
              </div>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold">Board grid</h2>
                <p className="mt-1 text-sm text-text-muted">
                  The exact 4x4 board for this day.
                </p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                entry.label === "Qu board"
                  ? "bg-primary/15 text-primary"
                  : entry.label === "Balanced board"
                    ? "bg-success-bg/30 text-success"
                    : "bg-accent/15 text-accent"
              }`}>
                {entry.label}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-3">
              {entry.grid.flat().map((cell, index) => (
                <div
                  key={`${entry.date}-${index}`}
                  className="aspect-square rounded-3xl border border-border bg-bg/80 flex items-center justify-center text-2xl sm:text-3xl font-bold tracking-wide uppercase text-text shadow-inner"
                >
                  {cell.letter}
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-3xl bg-bg/60 p-4 sm:p-5">
              <div className="text-xs uppercase tracking-[0.2em] text-text-dim">Quick read</div>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-text-muted">
                {entry.detail}
              </p>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">Board stats</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <MiniStat label="Unique letters" value={entry.uniqueLetters} />
                <MiniStat label="Repeated letters" value={entry.repeatedLetters} />
                <MiniStat label="Vowel count" value={entry.vowels} />
                <MiniStat label="Qu tiles" value={entry.quCount} />
                <MiniStat label="Possible words" value={entry.totalWords} />
                <MiniStat label="Possible score" value={entry.totalPossibleScore} />
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">Best words</h2>
              <div className="mt-4 grid gap-2">
                {entry.bestWords.slice(0, 8).map((item) => (
                  <div key={item.word} className="flex items-center justify-between rounded-xl bg-bg/60 px-4 py-3">
                    <span className="font-mono font-semibold">{item.word}</span>
                    <span className="text-sm font-semibold text-primary">{item.score} pts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">Word length profile</h2>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">
                Use the distribution to decide whether to practice quick grabs
                or longer scoring paths on the next board.
              </p>
              <div className="mt-4 space-y-2">
                {entry.wordLengthCounts.map((item) => {
                  const width = entry.totalWords > 0 ? Math.max(8, Math.round((item.count / entry.totalWords) * 100)) : 8;
                  return (
                    <div key={item.length} className="flex items-center gap-3 text-sm">
                      <span className="w-12 text-text-muted">{item.length} letters</span>
                      <div className="h-2 flex-1 rounded-full bg-bg/70 overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${width}%` }} />
                      </div>
                      <span className="w-8 text-right font-semibold text-text">{item.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">Longest finds</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {entry.longestWords.map((word) => (
                  <span key={word} className="rounded-xl bg-bg/60 px-3 py-2 font-mono text-sm font-semibold">
                    {word}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">How to approach it</h2>
              <ul className="mt-4 space-y-3 text-sm text-text-muted leading-relaxed">
                <li>Start with the rarest shape on the board: Qu if present, then long consonant clusters.</li>
                <li>Look for extension patterns around the most repeated letters.</li>
                <li>Use the solver when you want the full answer set, then return here to study the board layout.</li>
              </ul>
            </div>

            <div className="rounded-3xl border border-primary/20 bg-primary/10 p-5 sm:p-6">
              <h2 className="text-2xl font-semibold text-primary">Play this exact board</h2>
              <p className="mt-2 text-sm text-text-muted leading-relaxed">
                Replay the archived grid with the standard three-minute timer,
                then compare your score or review every valid word.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <TrackedReplayLink href={replayPath} date={entry.date} source="archive_detail_practice" className="rounded-xl bg-primary px-4 py-2 font-semibold text-white hover:bg-primary-hover transition">
                  Start replay
                </TrackedReplayLink>
                <Link href={solverPath} className="rounded-xl bg-surface px-4 py-2 font-semibold hover:bg-surface-hover transition">
                  Open Solver
                </Link>
              </div>
            </div>

            <div className="rounded-3xl border border-border bg-surface/50 p-5 sm:p-6 shadow-lg shadow-black/10">
              <h2 className="text-2xl font-semibold">Navigate the archive</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {newer && (
                  <Link href={`/daily/archive/${newer}/`} className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover transition font-semibold">
                    Newer board
                  </Link>
                )}
                {older && (
                  <Link href={`/daily/archive/${older}/`} className="px-4 py-2 rounded-xl bg-surface hover:bg-surface-hover transition font-semibold">
                    Older board
                  </Link>
                )}
                <Link href="/stats/" className="px-4 py-2 rounded-xl border border-border bg-transparent hover:bg-surface transition font-semibold text-text-muted hover:text-text">
                  Stats
                </Link>
                <Link href="/solver/" className="px-4 py-2 rounded-xl border border-border bg-transparent hover:bg-surface transition font-semibold text-text-muted hover:text-text">
                  Solver
                </Link>
              </div>
            </div>
          </aside>
        </section>
      </article>
    </main>
  );
}

function Metric({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl bg-bg/60 p-4">
      <div className="text-xs uppercase tracking-wide text-text-dim">{label}</div>
      <div className="mt-1 text-xl font-bold text-primary tracking-tight">{value}</div>
    </div>
  );
}

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl bg-bg/60 p-4">
      <div className="text-xs uppercase tracking-wide text-text-dim">{label}</div>
      <div className="mt-1 text-2xl font-bold text-text tracking-tight">{value}</div>
    </div>
  );
}
