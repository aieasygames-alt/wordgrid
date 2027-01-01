import type { MetadataRoute } from "next";
import { getIndexableArchiveDates } from "@/lib/archive-dates";
import { WORD_LIST_PAGES } from "@/lib/word-lists";

export const dynamic = "force-static";

const BASE_URL = "https://wordgrid.games";
const SITE_UPDATED = new Date("2026-09-27");
const GUIDE_UPDATED = new Date("2026-09-27");
const GUIDE_PREVIOUS = new Date("2026-07-24");
const GUIDE_PATTERN_UPDATED = new Date("2026-07-09");
const GUIDE_WORD_LIST_UPDATED = new Date("2026-07-13");
const WORDS_UPDATED = new Date("2026-07-24");
const NOVEMBER_UPDATED = new Date("2026-11-21");
const DECEMBER_UPDATED = new Date("2026-12-31");
const JANUARY_2027_UPDATED = new Date("2027-01-01");
const UPDATED_URLS = new Set([
  "/play/", "/daily/", "/complete/", "/complete/archive/", "/training/",
  "/guides/most-common-boggle-words/",
]);
const JANUARY_2027_UPDATED_URLS = new Set([
  "/about/",
  "/contact/",
  "/privacy/",
  "/words/",
  "/solver/",
  "/guides/",
  "/daily/archive/",
]);
const DECEMBER_UPDATED_URLS = new Set([
  "/",
  "/guides/boggle-scoring-sheet/",
  "/guides/boggle-generator/",
  "/guides/boggle-dictionary/",
  "/guides/boggle-word-lists/",
  "/guides/boggle-rules-beginners/",
  "/guides/boggle-word-game/",
  "/guides/play-boggle-online-free/",
  "/guides/play-word-grid-online/",
  "/guides/boggle-tips-tricks/",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const indexableArchiveDates = getIndexableArchiveDates();
  const latestArchiveDate = indexableArchiveDates[0];
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE_URL}/about/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.35 },
    { url: `${BASE_URL}/contact/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.3 },
    { url: `${BASE_URL}/privacy/`, lastModified: SITE_UPDATED, changeFrequency: "yearly", priority: 0.25 },
    { url: `${BASE_URL}/terms/`, lastModified: SITE_UPDATED, changeFrequency: "yearly", priority: 0.25 },
    { url: `${BASE_URL}/play/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE_URL}/zen/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.82 },
    { url: `${BASE_URL}/daily/`, lastModified: SITE_UPDATED, changeFrequency: "daily", priority: 0.9 },
    { url: `${BASE_URL}/complete/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/complete/archive/`, lastModified: NOVEMBER_UPDATED, changeFrequency: "daily", priority: 0.65 },
    { url: `${BASE_URL}/weekly/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.82 },
    { url: `${BASE_URL}/training/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.78 },
    { url: `${BASE_URL}/challenge/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.72 },
    { url: `${BASE_URL}/boggle-solver/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.84 },
    { url: `${BASE_URL}/word-grid-solver/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.84 },
    { url: `${BASE_URL}/boggle-timed-game/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/daily/archive/`, lastModified: latestArchiveDate ? new Date(`${latestArchiveDate}T00:00:00+08:00`) : SITE_UPDATED, changeFrequency: "daily", priority: 0.8 },
    { url: `${BASE_URL}/solver/`, lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/guides/`, lastModified: GUIDE_UPDATED, changeFrequency: "weekly", priority: 0.85 },
    { url: `${BASE_URL}/words/`, lastModified: WORDS_UPDATED, changeFrequency: "monthly", priority: 0.75 },
    { url: `${BASE_URL}/guides/word-pattern-library/`, lastModified: GUIDE_PATTERN_UPDATED, changeFrequency: "monthly", priority: 0.84 },
    { url: `${BASE_URL}/guides/prefix-strategy/`, lastModified: GUIDE_PATTERN_UPDATED, changeFrequency: "monthly", priority: 0.78 },
    { url: `${BASE_URL}/guides/suffix-strategy/`, lastModified: GUIDE_PATTERN_UPDATED, changeFrequency: "monthly", priority: 0.78 },
    { url: `${BASE_URL}/guides/qu-strategy/`, lastModified: GUIDE_PATTERN_UPDATED, changeFrequency: "monthly", priority: 0.78 },
    { url: `${BASE_URL}/guides/how-to-find-more-words/`, lastModified: GUIDE_PREVIOUS, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/word-grid-strategies/`, lastModified: GUIDE_PREVIOUS, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-rules-beginners/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/word-grid-vs-boggle/`, lastModified: GUIDE_PREVIOUS, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/word-grid-vs-word-search/`, lastModified: SITE_UPDATED, changeFrequency: "monthly", priority: 0.78 },
    { url: `${BASE_URL}/guides/play-word-grid-online/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/play-boggle-online-free/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-word-game/`, lastModified: GUIDE_PREVIOUS, changeFrequency: "monthly", priority: 0.82 },
    { url: `${BASE_URL}/guides/boggle-tips-tricks/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-strategy-guide/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-rules-printable/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-scoring-sheet/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-rules-for-kids/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-variants/`, lastModified: GUIDE_PREVIOUS, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/advanced-boggle-strategies/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-word-lists/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.84 },
    { url: `${BASE_URL}/guides/most-common-boggle-words/`, lastModified: GUIDE_WORD_LIST_UPDATED, changeFrequency: "monthly", priority: 0.86 },
    { url: `${BASE_URL}/guides/boggle-solver/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-generator/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE_URL}/guides/boggle-dictionary/`, lastModified: GUIDE_UPDATED, changeFrequency: "monthly", priority: 0.83 },
  ];

  const wordListPages: MetadataRoute.Sitemap = WORD_LIST_PAGES.map((page) => ({
    url: `${BASE_URL}/words/${page.slug}/`,
    lastModified: GUIDE_UPDATED,
    changeFrequency: "monthly",
    priority: 0.82,
  }));

  const archivePages: MetadataRoute.Sitemap = indexableArchiveDates.map((date) => ({
    url: `${BASE_URL}/daily/archive/${date}/`,
    lastModified: new Date(`${date}T00:00:00+08:00`),
    changeFrequency: "never",
    priority: 0.72,
  }));

  return [
    ...staticPages.map((page) => {
      const pathname = new URL(page.url).pathname;
      if (JANUARY_2027_UPDATED_URLS.has(pathname)) return { ...page, lastModified: JANUARY_2027_UPDATED };
      if (DECEMBER_UPDATED_URLS.has(pathname)) return { ...page, lastModified: DECEMBER_UPDATED };
      if (UPDATED_URLS.has(pathname)) return { ...page, lastModified: NOVEMBER_UPDATED };
      return page;
    }),
    ...archivePages,
    ...wordListPages,
  ];
}
