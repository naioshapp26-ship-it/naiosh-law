import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { BRAND } from "@/lib/brand";
import { AppProviders } from "@/components/app-providers";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Naiosh Law — النظام القانوني المتكامل",
  description: "منصة احترافية لإدارة القضايا والموكلين والجلسات والمحاسبة القانونية",
  icons: {
    icon: BRAND.logoPath,
    apple: BRAND.logoPath,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} style={{ fontVariantNumeric: "lining-nums tabular-nums" }}>
      <head>
        {/* Owned by the root layout so client navigations never unload ERP landing CSS (FOUC on /login → /). */}
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
          data-erp-home="1"
        />
        <link rel="stylesheet" href="/newhome/styles.css?v=da-header-pill-20261031" data-erp-home="1" />
        <link
          rel="stylesheet"
          href="/newhome/homepage-premium.css?v=identity-purge-20261026"
          data-erp-home="1"
        />
        <link rel="stylesheet" href="/newhome/dark-mode.css?v=identity-purge-20261026" data-erp-home="1" />
        <link
          rel="stylesheet"
          href="/newhome/homepage-dark-fix.css?v=identity-purge-20261026"
          data-erp-home="1"
        />
        <link
          rel="stylesheet"
          href="/newhome/mobile-header.css?v=mobile-nav-contrast-20261029"
          data-erp-home="1"
        />
        <link
          rel="stylesheet"
          href="/newhome/landing-shared.css?v=ownership-page-20261026"
          data-erp-home="1"
        />
        <link
          rel="stylesheet"
          href="/newhome/branches-page.css?v=widen-public-20261026"
          data-erp-home="1"
        />
        <link rel="stylesheet" href="/newhome/ads-page.css?v=widen-public-20261026" data-erp-home="1" />
        <link
          rel="stylesheet"
          href="/newhome/legal-hero-reference.css?v=marquee-ltr-motion-20261027"
          data-erp-home="1"
        />
        <link
          rel="stylesheet"
          href="/newhome/legal-identity-overrides.css?v=da-header-pill-20261031"
          data-erp-home="1"
        />
        <link rel="stylesheet" href="/newhome/audio-guide.css?v=4" data-erp-home="1" />
        {/* ERP studio chrome in root head — avoids FOUC / overlapping text on first paint of مهامي and other ERP tables */}
        <link rel="stylesheet" href="/erp-app/studio.css?v=unify-page-layout-20261101" data-erp-studio="1" />
        <link rel="stylesheet" href="/erp-app/hq.css?v=dark-contrast-20261026" data-erp-hq="1" />
        <link rel="stylesheet" href="/erp-app/page-hero.css?v=unify-page-hero-20261031b" data-erp-page-hero="1" />
        <link rel="stylesheet" href="/erp-app/page-layout.css?v=unify-page-layout-20261101b" data-erp-page-layout="1" />
        <link rel="stylesheet" href="/erp-app/erp-theme.css?v=dark-contrast-20261026b" data-erp-theme="1" />
        <script src="/naiosh-voice/naiosh-voice-engine.js?v=1" defer />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('theme')==='dark'){document.documentElement.classList.add('dark-mode');document.documentElement.style.colorScheme='dark'}}catch(_){}`,
          }}
        />
      </head>
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('theme')==='dark')document.body.classList.add('dark-mode')}catch(_){}`,
          }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
