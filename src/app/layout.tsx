import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, JetBrains_Mono, Jost } from "next/font/google";
import type { ReactNode } from "react";
import { siteEnv } from "@/config/env";
import { THEME_SCRIPT } from "@/config/theme";
import { SITE } from "@/config/site";
import { PROFILE, SKILL_GROUPS } from "@/content";
import "./globals.css";

// Bodoni Moda sets the name and the headings. Its optical-size axis keeps
// the hairlines right from 16px to 230px. The italic (quotes only, below
// the fold) is a separate face so it isn't preloaded.
const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  variable: "--font-bodoni",
  display: "swap",
});

const bodoniItalic = Bodoni_Moda({
  subsets: ["latin"],
  style: "italic",
  axes: ["opsz"],
  variable: "--font-bodoni-italic",
  display: "swap",
  preload: false,
});

const jost = Jost({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jost",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  // The browser chrome is the night sky above the header.
  themeColor: SITE.colors.night,
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateMetadata(): Metadata {
  const verification = siteEnv.googleVerificationId();
  return {
    metadataBase: new URL(SITE.baseUrl),
    title: { default: SITE.title, template: `%s | ${PROFILE.name}` },
    description: SITE.description,
    keywords: [
      "Software Engineer",
      "Data Scientist",
      "React",
      "Next.js",
      "Machine Learning",
      "Genoa",
    ],
    authors: [{ name: PROFILE.name, url: PROFILE.website }],
    appleWebApp: {
      capable: true,
      title: PROFILE.name,
      statusBarStyle: "black",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE.baseUrl,
      siteName: PROFILE.name,
      title: SITE.title,
      description: SITE.description,
      images: [{ url: "/og", width: 1200, height: 630, alt: SITE.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: SITE.title,
      description: SITE.description,
    },
    ...(verification ? { verification: { google: verification } } : {}),
  };
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: PROFILE.name,
  url: PROFILE.website,
  image: `${PROFILE.website}${PROFILE.photo.src}`,
  jobTitle: PROFILE.role,
  address: {
    "@type": "PostalAddress",
    addressLocality: PROFILE.location.label,
  },
  knowsAbout: [...new Set(SKILL_GROUPS.flatMap((group) => group.skills))],
  sameAs: PROFILE.socials.map((social) => social.url),
};

/**
 * The document every route shares. The site's frame (header, footer,
 * command palette) is in `(site)/layout.tsx`, so the content editor at
 * /keystatic gets the page to itself.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      // The theme script may switch <html> to day before React hydrates.
      suppressHydrationWarning
      className={`${bodoni.variable} ${bodoniItalic.variable} ${jost.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          id="json-ld"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
        {siteEnv.onVercel() ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </body>
    </html>
  );
}
