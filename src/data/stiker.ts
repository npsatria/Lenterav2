export interface StickerDef {
  id: string;
  label: string;
  category: "karakter" | "latar" | "efek";
  defaultPrimary: string;
  defaultAccent: string;
  buildSvg: (primary: string, accent: string) => string;
}

export const STICKER_CATALOG: StickerDef[] = [
  {
    id: "ksatria",
    label: "Ksatria Nusantara",
    category: "karakter",
    defaultPrimary: "#B83B24",
    defaultAccent: "#D49A2A",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#FAF8F4" stroke="#161614" stroke-width="3"/>
        <path d="M28 104 C28 78 92 78 92 104 Z" fill="${primary}" stroke="#161614" stroke-width="3"/>
        <path d="M40 34 L60 12 L80 34 L75 44 L45 44 Z" fill="${accent}" stroke="#161614" stroke-width="2.5"/>
        <circle cx="60" cy="54" r="18" fill="#F2C8A2" stroke="#161614" stroke-width="2.5"/>
        <path d="M42 50 C45 36 75 36 78 50" fill="#161614"/>
        <circle cx="53" cy="54" r="2.5" fill="#161614"/>
        <circle cx="67" cy="54" r="2.5" fill="#161614"/>
        <path d="M54 62 Q60 66 66 62" fill="none" stroke="#161614" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M45 78 L60 90 L75 78" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      </svg>`,
  },
  {
    id: "putri",
    label: "Putri / Tokoh Wanita",
    category: "karakter",
    defaultPrimary: "#1B4D3E",
    defaultAccent: "#E09F24",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#FAF8F4" stroke="#161614" stroke-width="3"/>
        <circle cx="60" cy="30" r="12" fill="#161614"/>
        <path d="M46 25 L60 14 L74 25" fill="none" stroke="${accent}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M30 104 C32 78 88 78 90 104 Z" fill="${primary}" stroke="#161614" stroke-width="3"/>
        <circle cx="60" cy="54" r="18" fill="#F5D0AE" stroke="#161614" stroke-width="2.5"/>
        <path d="M42 52 C43 35 77 35 78 52 C70 43 50 43 42 52 Z" fill="#161614"/>
        <circle cx="53" cy="55" r="2.3" fill="#161614"/>
        <circle cx="67" cy="55" r="2.3" fill="#161614"/>
        <path d="M55 63 Q60 67 65 63" fill="none" stroke="#9D174D" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="60" cy="84" r="5" fill="${accent}" stroke="#161614" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "buto-ijo",
    label: "Raksasa / Buto Ijo",
    category: "karakter",
    defaultPrimary: "#2D6A4F",
    defaultAccent: "#B83B24",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#161614" stroke="${accent}" stroke-width="3"/>
        <path d="M24 104 C26 75 94 75 96 104 Z" fill="${primary}" stroke="#FAF8F4" stroke-width="2.5"/>
        <circle cx="60" cy="52" r="24" fill="${primary}" stroke="#111827" stroke-width="2.5"/>
        <path d="M38 35 L46 22 L52 33 M82 35 L74 22 L68 33" fill="#FBBF24" stroke="#111827" stroke-width="2"/>
        <circle cx="50" cy="48" r="4.5" fill="#FEF08A" stroke="#111827" stroke-width="2"/>
        <circle cx="70" cy="48" r="4.5" fill="#FEF08A" stroke="#111827" stroke-width="2"/>
        <circle cx="50" cy="48" r="1.8" fill="${accent}"/>
        <circle cx="70" cy="48" r="1.8" fill="${accent}"/>
        <path d="M46 65 L52 59 L56 66 L64 66 L68 59 L74 65" fill="#FFFFFF" stroke="#111827" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "topeng-bali",
    label: "Topeng Rangda / Leak",
    category: "karakter",
    defaultPrimary: "#991B1B",
    defaultAccent: "#D49A2A",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#18181B" stroke="${accent}" stroke-width="3"/>
        <path d="M32 48 C30 22 90 22 88 48 L84 82 C78 96 42 96 36 82 Z" fill="${primary}" stroke="#FAF8F4" stroke-width="2.5"/>
        <path d="M42 26 L60 12 L78 26 L70 36 L50 36 Z" fill="${accent}" stroke="#111" stroke-width="2"/>
        <circle cx="48" cy="50" r="7" fill="#FEF08A" stroke="#111" stroke-width="2"/>
        <circle cx="72" cy="50" r="7" fill="#FEF08A" stroke="#111" stroke-width="2"/>
        <circle cx="48" cy="50" r="2.5" fill="#111"/>
        <circle cx="72" cy="50" r="2.5" fill="#111"/>
        <path d="M42 70 L46 60 L52 72 M78 70 L74 60 L68 72" fill="#FFF" stroke="#111" stroke-width="1.8"/>
        <path d="M52 72 Q60 98 68 72 Z" fill="#EF4444" stroke="#111" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "naga-sungai",
    label: "Naga Sungai Mimika",
    category: "karakter",
    defaultPrimary: "#1B4D3E",
    defaultAccent: "#D97706",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="6" y="6" width="108" height="108" rx="14" fill="#ECE7DD" stroke="#161614" stroke-width="3"/>
        <path d="M16 96 Q40 86 60 96 Q80 106 104 96" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
        <path d="M26 86 C20 56 42 36 66 36 C86 36 96 48 94 60 C92 70 80 74 72 68 C78 80 68 90 50 90 Z" fill="${primary}" stroke="#161614" stroke-width="3"/>
        <path d="M62 36 L56 18 L68 28 L78 16 L80 34" fill="${accent}" stroke="#161614" stroke-width="2"/>
        <circle cx="78" cy="49" r="4.5" fill="#FEF08A" stroke="#161614" stroke-width="2"/>
        <circle cx="79" cy="49" r="1.8" fill="#B83B24"/>
        <path d="M84 62 L92 60 L88 67 Z" fill="#FFFFFF" stroke="#161614" stroke-width="1.5"/>
      </svg>`,
  },
  {
    id: "pesut-mahakam",
    label: "Pesut Mahakam",
    category: "karakter",
    defaultPrimary: "#475569",
    defaultAccent: "#0EA5E9",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#E0F2FE" stroke="#161614" stroke-width="3"/>
        <path d="M14 84 Q38 74 60 84 Q82 94 106 84" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <path d="M24 72 C28 42 56 32 76 42 C90 48 94 62 82 68 C70 72 56 68 44 74 L30 84 L32 72 Z" fill="${primary}" stroke="#161614" stroke-width="3" stroke-linejoin="round"/>
        <path d="M52 38 L58 26 L64 38" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <circle cx="76" cy="52" r="3" fill="#161614"/>
        <circle cx="77" cy="51" r="1" fill="#FFFFFF"/>
        <path d="M78 60 Q84 62 88 58" fill="none" stroke="#161614" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
  },
  {
    id: "kepiting-danau",
    label: "Kepiting & Kolam Tondano",
    category: "karakter",
    defaultPrimary: "#B83B24",
    defaultAccent: "#0F766E",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#F0FDFA" stroke="#161614" stroke-width="3"/>
        <ellipse cx="60" cy="84" rx="40" ry="12" fill="${accent}" opacity="0.25"/>
        <ellipse cx="60" cy="66" rx="22" ry="16" fill="${primary}" stroke="#161614" stroke-width="3"/>
        <path d="M38 56 C24 44 26 28 38 30 C44 32 42 42 36 44" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <path d="M82 56 C96 44 94 28 82 30 C76 32 78 42 84 44" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <path d="M40 72 L24 82 M42 78 L28 90 M80 72 L96 82 M78 78 L92 90" stroke="#161614" stroke-width="3" stroke-linecap="round"/>
        <circle cx="52" cy="58" r="3" fill="#161614"/>
        <circle cx="68" cy="58" r="3" fill="#161614"/>
      </svg>`,
  },
  {
    id: "candi",
    label: "Candi Nusantara",
    category: "latar",
    defaultPrimary: "#78716C",
    defaultAccent: "#D49A2A",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="14" y="96" width="92" height="12" rx="2" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <rect x="24" y="80" width="72" height="16" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <rect x="34" y="60" width="52" height="20" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <polygon points="40,60 60,16 80,60" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <rect x="52" y="68" width="16" height="28" fill="#161614"/>
        <circle cx="60" cy="14" r="5" fill="${accent}" stroke="#161614" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "kapal-phinisi",
    label: "Kapal Layar / Phinisi",
    category: "latar",
    defaultPrimary: "#92400E",
    defaultAccent: "#FAF8F4",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M12 96 Q36 88 60 96 Q84 104 108 96" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
        <path d="M18 76 L102 76 L88 92 L32 92 Z" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <line x1="48" y1="76" x2="48" y2="20" stroke="#161614" stroke-width="3"/>
        <line x1="74" y1="76" x2="74" y2="28" stroke="#161614" stroke-width="3"/>
        <polygon points="48,22 20,66 48,66" fill="${accent}" stroke="#161614" stroke-width="2.2"/>
        <polygon points="48,26 70,66 48,66" fill="#FDE68A" stroke="#161614" stroke-width="2.2"/>
        <polygon points="74,30 98,68 74,68" fill="${accent}" stroke="#161614" stroke-width="2.2"/>
      </svg>`,
  },
  {
    id: "perahu-papua",
    label: "Perahu Kamoro & Sagu",
    category: "latar",
    defaultPrimary: "#7C2D12",
    defaultAccent: "#1B4D3E",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="6" y="6" width="108" height="108" rx="14" fill="#FAF8F4" stroke="#161614" stroke-width="2.5"/>
        <path d="M16 94 Q40 86 60 94 Q80 102 104 94" fill="none" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
        <path d="M14 78 L106 78 L92 90 L28 90 Z" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <line x1="60" y1="78" x2="60" y2="24" stroke="#161614" stroke-width="3"/>
        <path d="M60 24 Q42 36 44 52 Q52 44 60 44 Q68 44 76 52 Q78 36 60 24 Z" fill="${accent}" stroke="#161614" stroke-width="2"/>
        <circle cx="42" cy="70" r="6" fill="#D97706" stroke="#161614" stroke-width="2"/>
        <circle cx="78" cy="70" r="6" fill="#D97706" stroke="#161614" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "batu-maluku",
    label: "Batu Badaong Maluku",
    category: "latar",
    defaultPrimary: "#57534E",
    defaultAccent: "#0284C7",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="6" y="6" width="108" height="108" rx="14" fill="#EFF6FF" stroke="#161614" stroke-width="2.5"/>
        <path d="M22 92 L36 36 C44 22 74 20 84 38 L98 92 Z" fill="${primary}" stroke="#161614" stroke-width="3" stroke-linejoin="round"/>
        <path d="M46 92 C48 64 72 64 74 92" fill="#292524" stroke="#161614" stroke-width="2"/>
        <path d="M14 96 Q38 88 60 96 Q82 104 106 96" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
      </svg>`,
  },
  {
    id: "gunungan",
    label: "Gunungan Wayang",
    category: "latar",
    defaultPrimary: "#D49A2A",
    defaultAccent: "#7C2D12",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M60 10 C82 34 98 62 94 98 L26 98 C22 62 38 34 60 10 Z" fill="${primary}" stroke="#161614" stroke-width="3"/>
        <line x1="60" y1="26" x2="60" y2="98" stroke="${accent}" stroke-width="3"/>
        <path d="M60 46 Q42 40 38 56 M60 46 Q78 40 82 56 M60 66 Q40 62 35 76 M60 66 Q80 62 85 76" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="48" y="82" width="24" height="16" fill="${accent}" stroke="#161614" stroke-width="2"/>
        <rect x="20" y="98" width="80" height="8" rx="3" fill="#161614"/>
      </svg>`,
  },
  {
    id: "pura-bali",
    label: "Candi Bentar Bali",
    category: "latar",
    defaultPrimary: "#57534E",
    defaultAccent: "#D49A2A",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M16 102 L16 68 L30 56 L30 34 L46 18 L46 102 Z" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <path d="M104 102 L104 68 L90 56 L90 34 L74 18 L74 102 Z" fill="${primary}" stroke="#161614" stroke-width="2.5"/>
        <rect x="10" y="100" width="100" height="10" fill="${accent}" stroke="#161614" stroke-width="2"/>
        <line x1="22" y1="68" x2="42" y2="68" stroke="${accent}" stroke-width="2.5"/>
        <line x1="78" y1="68" x2="98" y2="68" stroke="${accent}" stroke-width="2.5"/>
      </svg>`,
  },
  {
    id: "kilat-aksi",
    label: "Efek Aksi Komik",
    category: "efek",
    defaultPrimary: "#FACC15",
    defaultAccent: "#B83B24",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <polygon points="60,8 73,36 104,24 86,52 114,68 83,78 96,108 65,90 48,114 45,82 12,88 34,62 10,40 43,42" fill="${primary}" stroke="#161614" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="60,26 68,46 88,40 76,58 92,68 72,72 78,90 60,78 46,92 48,72 28,72 44,58 32,42 52,46" fill="${accent}"/>
      </svg>`,
  },
  {
    id: "gua-burung",
    label: "Gua Karst & Dua Burung",
    category: "latar",
    defaultPrimary: "#57534E",
    defaultAccent: "#D97706",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="6" y="6" width="108" height="108" rx="14" fill="#FAF8F4" stroke="#171717" stroke-width="2.5"/>
        <path d="M16 102 L26 36 C42 20 78 20 94 36 L104 102 Z" fill="${primary}" stroke="#171717" stroke-width="3"/>
        <path d="M40 102 C40 62 80 62 80 102 Z" fill="#171717"/>
        <path d="M26 32 Q36 22 46 32 Q36 28 26 32 Z" fill="${accent}" stroke="#171717" stroke-width="1.5"/>
        <path d="M74 26 Q84 16 94 26 Q84 22 74 26 Z" fill="${accent}" stroke="#171717" stroke-width="1.5"/>
      </svg>`,
  },
  {
    id: "umbi-kelapa",
    label: "Kelapa & Umbi Maluku",
    category: "latar",
    defaultPrimary: "#1B4D3E",
    defaultAccent: "#92400E",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="54" fill="#FAF8F4" stroke="#171717" stroke-width="2.5"/>
        <path d="M60 88 V36" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>
        <path d="M60 36 Q34 22 24 40 Q42 36 60 36 Z" fill="${primary}" stroke="#171717" stroke-width="2"/>
        <path d="M60 36 Q86 22 96 40 Q78 36 60 36 Z" fill="${primary}" stroke="#171717" stroke-width="2"/>
        <path d="M60 36 Q42 14 58 14 Q62 24 60 36 Z" fill="${primary}" stroke="#171717" stroke-width="2"/>
        <ellipse cx="44" cy="92" rx="14" ry="9" fill="#C28840" stroke="#171717" stroke-width="2"/>
        <ellipse cx="76" cy="92" rx="14" ry="9" fill="#A16207" stroke="#171717" stroke-width="2"/>
      </svg>`,
  },
  {
    id: "lencana-lentera",
    label: "Stempel LENTERA",
    category: "efek",
    defaultPrimary: "#1B4D3E",
    defaultAccent: "#D49A2A",
    buildSvg: (primary, accent) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" fill="${primary}" stroke="#171717" stroke-width="3"/>
        <circle cx="60" cy="60" r="44" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="6 4"/>
        <g transform="translate(30, 20) scale(1.5)">
          <path d="M 20 2.5 C 26 7.5 32.5 13.5 32.5 20.5 C 32.5 24 31.2 26.8 29.8 29 Q 25 27.6 20 29.8 Q 15 27.6 10.2 29 C 8.8 26.8 7.5 24 7.5 20.5 C 7.5 13.5 14 7.5 20 2.5 Z M 20 8.5 Q 22.8 15.4 28 18.2 Q 22.8 21 20 27.2 Q 17.2 21 12 18.2 Q 17.2 15.4 20 8.5 Z" fill="#FAF8F4" fill-rule="evenodd"/>
          <path d="M 20 14.2 C 21.6 16.5 22.2 18 22.2 19.3 A 2.2 2.2 0 1 1 17.8 19.3 C 17.8 18 18.4 16.5 20 14.2 Z" fill="${accent}"/>
          <path d="M 6 30.8 Q 12.6 29.2 18.8 31.8 L 18.8 36.2 Q 12.6 33.8 6 35.4 Z" fill="#FAF8F4"/>
          <path d="M 34 30.8 Q 27.4 29.2 21.2 31.8 L 21.2 36.2 Q 27.4 33.8 34 35.4 Z" fill="#FAF8F4"/>
        </g>
        <text x="60" y="99" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11" letter-spacing="1.4" fill="#FAF8F4">LENTERA</text>
      </svg>`,
  },
];

export function getStickerDef(id: string): StickerDef {
  return STICKER_CATALOG.find((s) => s.id === id) ?? STICKER_CATALOG[0];
}

export function stickerToDataUri(svgMarkup: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`;
}
