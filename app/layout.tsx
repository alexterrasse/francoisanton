import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import FeedbackBubble from "@/components/FeedbackBubble";
import { NotificationProvider } from "@/contexts/NotificationContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Redakia - Rédaction de bilans psychologiques assistée par l'IA",
  description: "Redakia révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
  keywords: ["Redakia", "rédaction", "bilans psychologiques", "WISC-V", "IA", "intelligence artificielle", "psychologie", "évaluation cognitive"],
  authors: [{ name: "Redakia" }],
  creator: "Redakia",
  publisher: "Redakia",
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
    title: "Redakia - Rédaction de bilans psychologiques assistée par l'IA",
    description: "Redakia révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
    siteName: "Redakia",
  },
  twitter: {
    card: "summary_large_image",
    title: "Redakia - Rédaction de bilans psychologiques assistée par l'IA",
    description: "Redakia révolutionne la rédaction de bilans psychologiques avec l'intelligence artificielle. Générez des rapports WISC-V professionnels en quelques minutes.",
  },
  icons: {
    icon: "/favicon-redakia.svg",
    shortcut: "/favicon-redakia.svg",
    apple: "/favicon-redakia.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <NotificationProvider>
          <Header />
          {children}
          <FeedbackBubble />
        </NotificationProvider>
      </body>
    </html>
  );
}
