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
  title: "Redakïa - Rédaction de bilans psychologiques assistée par l'IA",
  description: "Redakïa révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
  keywords: ["Redakïa", "rédaction", "bilans psychologiques", "WISC-V", "IA", "intelligence artificielle", "psychologie", "évaluation cognitive"],
  authors: [{ name: "Redakïa" }],
  creator: "Redakïa",
  publisher: "Redakïa",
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
    url: "https://redakia.com",
    title: "Redakïa - Rédaction de bilans psychologiques assistée par l'IA",
    description: "Redakïa révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
    siteName: "Redakïa",
  },
  twitter: {
    card: "summary_large_image",
    title: "Redakïa - Rédaction de bilans psychologiques assistée par l'IA",
    description: "Redakïa révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
  },
  icons: {
    icon: "/favicon-redakia.svg",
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
