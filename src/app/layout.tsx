import type { Metadata } from "next";
import "./gayaGlobal.css";

export const metadata: Metadata = {
  title: "Bonbori Studio: Editor komik cerita rakyat Nusantara",
  description:
    "Editor komik cerita rakyat daerah di browser. Susun panel, cek margin cetak, baca glosarium lokal, dan ekspor ke PNG atau PDF.",
  icons: {
    icon: "/assets/logo/bonbori-favicon.svg",
    apple: "/assets/logo/bonbori-app-icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        {/* Google Fonts default tunggal: Poppins + Inter + Geist Mono */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700&display=swap"
        />
      </head>
      <body className="antialiased selection:bg-[var(--pryzm-primary)]/20">
        {children}
      </body>
    </html>
  );
}
