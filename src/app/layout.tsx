import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LENTERA Studio — Editor Komik & Poster Cerita Rakyat Nusantara",
  description:
    "Platform web editor komik visual, numerasi kanvas, literasi budaya, dan pembaca cerita bersuara untuk digitalisasi cerita rakyat Nusantara.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        {/* Opsi Google Fonts (Default: Opsi A — Fraunces + Onest + JetBrains Mono). Bisa diganti langsung lewat switcher di header atau ubah URL ini. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Instrument+Sans:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;600;700&family=Onest:wght@400;500;600;700&family=Spline+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-[#1B4D3E]/20 selection:text-[#171717]">
        {children}
      </body>
    </html>
  );
}
