import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LENTERA Studio — Editor Komik & Poster Cerita Rakyat Nusantara",
  description:
    "Platform Web Editor Komik & Poster Digitalisasi Cerita Rakyat Nusantara (Program LENTERA: Literasi, Numerasi, Terampil Berkarya).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
