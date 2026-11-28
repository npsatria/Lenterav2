import type { Metadata } from "next";
import "./gayaGlobal.css";

export const metadata: Metadata = {
  title: "LENTERA Studio: Editor komik cerita rakyat Nusantara",
  description:
    "Editor komik cerita rakyat daerah di browser. Susun panel, cek margin cetak, baca glosarium lokal, dan ekspor ke PNG atau PDF.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        {/* Opsi Google Fonts terverifikasi live (UI Pryzm: Poppins + Inter + Geist Mono; Komik: Fraunces + Newsreader + Plus Jakarta Sans + JetBrains Mono). */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Brygada+1918:ital,wght@0,600..700;1,600..700&family=Figtree:ital,wght@0,400..700;1,400..700&family=Fraunces:ital,opsz,wght@0,9..144,600..800;1,9..144,600..700&family=Geist+Mono:wght@400;500;600&family=IBM+Plex+Mono:ital,wght@0,400;0,600;0,700;1,400&family=Instrument+Sans:ital,wght@0,400..700;1,400..700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:ital,wght@0,400..700;1,400..700&family=Libre+Caslon+Condensed:ital,wght@0,600..700;1,600..700&family=Literata:ital,opsz,wght@0,7..72,400..700;1,7..72,400..700&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..600&family=Plus+Jakarta+Sans:ital,wght@0,400..700;1,400..700&family=Poppins:wght@500;600;700&display=swap"
        />
      </head>
      <body className="bg-black text-[#FAFAFA] antialiased selection:bg-[#E5E5E5]/20 selection:text-[#FAFAFA]">
        {children}
      </body>
    </html>
  );
}
