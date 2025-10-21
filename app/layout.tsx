import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Redac - Rédaction de bilans assistée par l'IA",
  description: "Rédaction de bilans assistée par l'intelligence artificielle",
  keywords: ["rédaction", "bilans", "IA", "intelligence artificielle", "psychologie", "évaluation"],
  authors: [{ name: "Redac" }],
  creator: "Redac",
  publisher: "Redac",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://redac-mb92vx0qd-alexandre-terrasses-projects.vercel.app",
    title: "Redac - Rédaction de bilans assistée par l'IA",
    description: "Rédaction de bilans assistée par l'intelligence artificielle",
    siteName: "Redac",
  },
  twitter: {
    card: "summary_large_image",
    title: "Redac - Rédaction de bilans assistée par l'IA",
    description: "Rédaction de bilans assistée par l'intelligence artificielle",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
      </body>
    </html>
  );
}
