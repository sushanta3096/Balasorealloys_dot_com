import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import Script from "next/script";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollTop from "@/components/ScrollTop";
import { SITE_URL } from "@/lib/html";
import "./globals.css";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// Self-hosted at build time by next/font (no request to Google from visitors' browsers).
// Two families. Inter sets everything a visitor reads — body copy, the menu, forms — and
// Montserrat, an open geometric sans, carries the headings at a light weight: large, airy
// and crisp, after the Glencore reference, rather than heavy and bold.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Montserrat({ subsets: ["latin"], variable: "--font-display-face", display: "swap", weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ferrochrome Producer | Manufacturer | Balasore Alloys Limited",
    template: "%s | Balasore Alloys Limited",
  },
  description:
    "Balasore Alloys Ltd is one of the largest manufacturers and suppliers of high carbon ferrochrome across the world, producing 1,50,000 MT per annum with multiple furnaces of different capacity.",
  openGraph: { siteName: "Balasore Alloys Limited", type: "website", locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#143a7b" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="flex min-h-screen flex-col">
        {/* without JavaScript, show content that would otherwise wait for its scroll animation */}
        <noscript>
          <style>{`[data-reveal],[data-reveal]>*,[data-word]{opacity:1!important}`}</style>
        </noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-white focus:p-3 focus:shadow">Skip to content</a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <ScrollTop />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
