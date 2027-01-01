import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import CookieBanner from "@/components/CookieBanner";
import SiteFooter from "@/components/SiteFooter";
import GameHeader from "@/components/GameHeader";
import OfflineStatus from "@/components/OfflineStatus";
import { analyticsBootstrapScript, GA_MEASUREMENT_ID } from "@/lib/analytics-config";

// Anti-flash: apply saved theme before first paint
const themeScript = `
(function(){try{var t=localStorage.getItem('wordgrid-theme')||'dark';var d=document.documentElement;if(t==='light'){d.classList.remove('dark');d.classList.add('light')}else{d.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})()
`;

const BASE_URL = "https://wordgrid.games";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Play Word Grid Online Free — No Download | WordGrid",
    template: "%s | WordGrid",
  },
  description:
    "Play WordGrid online free in your browser. Connect adjacent letters in classic or larger square grids, try timed or Zen mode, and come back for the Daily board. No download, no sign-up.",
  keywords: [
    "boggle online", "boggle online free", "play boggle online free",
    "free boggle", "boggle game", "boggle word game", "play boggle",
    "word grid", "word grid puzzle", "word grid game", "word puzzle",
    "daily word game", "free word game", "browser word game",
    "word search puzzle", "free boggle online",
  ],
  alternates: {
    canonical: `${BASE_URL}/`,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WordGrid",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192" }],
  },
  openGraph: {
    type: "website",
    siteName: "WordGrid",
    url: BASE_URL,
    title: "Play Word Grid Online Free — WordGrid",
    description:
      "Connect adjacent letters in square grids to find hidden words. Play free in your browser with timed, Zen, and Daily boards.",
    images: [
      {
        url: "/images/seo/wordgrid-og.webp",
        width: 1200,
        height: 630,
        alt: "WordGrid — Free word grid puzzle game",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Play Word Grid Online Free — WordGrid",
    description: "Find words in square grids. Free browser play, no download.",
    images: ["/images/seo/wordgrid-og.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script id="analytics-bootstrap" dangerouslySetInnerHTML={{ __html: analyticsBootstrapScript }} />
      </head>
      <body className="min-h-screen flex flex-col bg-bg text-text game-backdrop">
        <ThemeProvider>
          <GameHeader />
          <OfflineStatus />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </ThemeProvider>
        <CookieBanner />
        {/* Google Analytics (GA4) */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
