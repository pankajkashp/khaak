import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Martian_Mono, Tiro_Devanagari_Hindi } from "next/font/google";
import { SITE } from "@/lib/config";
import { META_THEME_COLOR } from "@/lib/theme";
import "./globals.css";

const panchang = localFont({
  src: [
    { path: "../public/fonts/panchang-700.woff2", weight: "700", style: "normal" },
    { path: "../public/fonts/panchang-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-panchang",
  display: "swap",
});

const sentient = localFont({
  src: [{ path: "../public/fonts/sentient-400-italic.woff2", weight: "400", style: "italic" }],
  variable: "--font-sentient",
  display: "swap",
});

const switzer = localFont({
  src: [
    { path: "../public/fonts/switzer-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/switzer-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-switzer",
  display: "swap",
});

const martian = Martian_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-martian",
  display: "swap",
});

const tiro = Tiro_Devanagari_Hindi({
  subsets: ["devanagari"],
  weight: "400",
  variable: "--font-tiro",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    title: SITE.title,
    description: SITE.description,
    siteName: SITE.name,
    locale: SITE.locale,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: META_THEME_COLOR,
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const fonts = [panchang, sentient, switzer, martian, tiro].map((f) => f.variable).join(" ");
  return (
    <html lang="en" data-theme="dust" className={fonts}>
      <body className="bg-bg text-fg">{children}</body>
    </html>
  );
}
