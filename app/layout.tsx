import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ArchiveBanner from "@/components/archive-banner";

// v3 archive: Google Analytics removed so the archive doesn't pollute the live site's stats.

// Optimize font loading
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap", // Use 'swap' to show text while font loads
  preload: true,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  title: "Caleb Seely · v3 archive",
  description: "An archived snapshot of calebseely.com as it looked from February 2025 to December 2026.",
  metadataBase: new URL('https://calebseely.com'),
  alternates: {
    canonical: 'https://calebseely.com',
  },
  openGraph: {
    title: "Caleb Seely · v3 archive",
    description: "An archived snapshot of calebseely.com (2025–2026).",
    images: [
      {
        url: '/img/headshot.webp',
        width: 1200,
        height: 630,
        alt: 'Caleb Seely'
      }
    ],
    type: "website",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Favicon configuration */}
        <link rel="manifest" href="/my-favicon/manifest.json" />
        <link rel="icon" type="image/png" sizes="192x192" href="/my-favicon/running-shoe-rotate1.png" />
        <link rel="icon" type="image/png" sizes="96x96" href="/my-favicon/icon-emerald30-96.webp" />
        <link rel="icon" type="image/png" sizes="32x32" href="/my-favicon/icon-blue30-32.webp" />
        <link rel="icon" type="image/png" sizes="16x16" href="/my-favicon/running-shoe-rotate1.png" />
        <link rel="apple-touch-icon" href="/my-favicon/apple-icon.png" />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <ArchiveBanner />
      </body>
    </html>
  );
}
