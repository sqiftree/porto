import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  variable: "--ff-display",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--ff-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--ff-body",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--ff-mono",
  display: "swap",
});

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090B10",
};

export const metadata: Metadata = {
  title: "Castle Sqiftree · Yashif Victoriawan | Portofolio Rekayasa Web & 3D",
  description:
    "Jelajahi Castle Sqiftree: portofolio rekayasa 3D dan ringkasan studi kasus Yashif Victoriawan (@sqiftree). Mahasiswa S1 Informatika UNS '24 & Divisi Aero GCS Programming di Bengawan UV Team UNS (Narash BUV).",
  keywords: [
    "Yashif Victoriawan",
    "sqiftree",
    "Castle Sqiftree",
    "Informatika UNS",
    "Bengawan UV Team",
    "Narash BUV",
    "Frontend Engineer",
    "Ground Control Station",
    "MAVLink",
    "Next.js",
    "Three.js",
    "TypeScript",
  ],
  authors: [{ name: "Yashif Victoriawan", url: "https://github.com/sqiftree" }],
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body
        className={`${cinzel.variable} ${cormorant.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased min-h-screen bg-obsidian text-parchment`}
      >
        {children}
      </body>
    </html>
  );
}
