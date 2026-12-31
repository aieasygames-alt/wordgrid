import type { Metadata } from "next";

const BASE_URL = "https://wordgrid.games";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the WordGrid privacy policy, including local game data, optional analytics consent, and third-party advertising disclosures.",
  alternates: { canonical: `${BASE_URL}/privacy/` },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-text-dim">Last updated: January 1, 2027</p>
      <div className="mt-6 space-y-5 leading-relaxed text-text-muted">
        <h2 className="text-xl font-semibold text-text">Local game data</h2>
        <p>
          WordGrid stores settings and local game progress, such as theme, sound preference,
          streaks, Complete collections, separate replays, and recent game history, in your
          browser. This data stays on your device unless you clear browser storage.
        </p>

        <h2 className="text-xl font-semibold text-text">Offline resources</h2>
        <p>
          After an online setup, a Service Worker stores game pages, scripts, dictionaries and
          puzzle banks on this device for offline play. Updates wait for you to choose reload.
          Offline resources and personal progress can be removed through your browser’s site
          storage settings. Leaderboard submissions and analytics requests are not cached or
          queued for later delivery.
        </p>

        <h2 className="text-xl font-semibold text-text">Optional Complete leaderboard</h2>
        <p>
          If you submit a Complete score, your display name, server-calculated points, target
          count, completion status, and submission time are stored on our Cloudflare database.
          The name and score are public. Submitted words and reveal choices are validated but are
          not stored in the leaderboard table. Do not include personal information in your display
          name.
        </p>
        <p>
          A first-party HttpOnly cookie identifies your browser for best-score updates and expires
          after one year. Cloudflare supplies your IP address to enforce request limits; the
          application stores only a short-lived, minute-specific hash in its rate-limit table, not
          the raw IP. Expired limit records are removed on subsequent submissions. Scores may
          remain available as daily leaderboard history. You can play without submitting. Contact
          us to request removal of a public entry.
        </p>

        <h2 className="text-xl font-semibold text-text">Analytics</h2>
        <p>
          With your consent, WordGrid uses Google Analytics to understand aggregated usage such as
          page views, game starts, completed rounds, and feature clicks. We do not ask players to
          create accounts or submit names to play.
        </p>

        <h2 className="text-xl font-semibold text-text">Advertising (Google AdSense)</h2>
        <p>
          WordGrid may display advertisements served by Google AdSense and third-party ad partners
          to keep the site free to play. Third-party vendors, including Google, use cookies or
          similar technologies to serve ads based on a visitor&apos;s prior visits to WordGrid or
          other websites.
        </p>
        <p>
          Google&apos;s use of advertising cookies enables Google and its partners to serve ads to
          visitors based on their visit to this site and/or other sites on the Internet. To learn
          how Google uses information from sites or apps that use its services, visit{" "}
          <a
            className="font-semibold text-primary hover:underline"
            href="https://policies.google.com/technologies/partner-sites"
            target="_blank"
            rel="noopener noreferrer"
          >
            How Google uses information from sites or apps that use our services
          </a>
          .
        </p>
        <p>
          You can opt out of personalized advertising by visiting{" "}
          <a
            className="font-semibold text-primary hover:underline"
            href="https://adssettings.google.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Ads Settings
          </a>
          . You can also opt out of some third-party vendors&apos; uses of cookies for personalized
          advertising by visiting{" "}
          <a
            className="font-semibold text-primary hover:underline"
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
          >
            aboutads.info/choices
          </a>
          .
        </p>

        <h2 className="text-xl font-semibold text-text">Cookies and consent choices</h2>
        <p>
          Visitors—including users in the European Economic Area (EEA), the United Kingdom, and
          Switzerland—can manage or withdraw their consent for analytics and advertising cookies
          at any time through the on-site consent controls (or a Google-certified consent dialog
          when advertising is active) as well as through browser cookie and site-storage
          settings. Disabling cookies does not prevent you from playing WordGrid.
        </p>

        <h2 className="text-xl font-semibold text-text">Contact</h2>
        <p>
          Questions about privacy can be sent to{" "}
          <a className="font-semibold text-primary hover:underline" href="mailto:hello@wordgrid.games">
            hello@wordgrid.games
          </a>
          .
        </p>
      </div>
    </main>
  );
}
