import React from "react";

interface LenteraLogoProps {
  variant?: "mark" | "lockup" | "stamp";
  tone?: "brand" | "mono" | "dark";
  size?: number;
  className?: string;
}

const GUNUNGAN_LIGHT_PATH =
  "M 20 2.5 C 26 7.5 32.5 13.5 32.5 20.5 C 32.5 24 31.2 26.8 29.8 29 Q 25 27.6 20 29.8 Q 15 27.6 10.2 29 C 8.8 26.8 7.5 24 7.5 20.5 C 7.5 13.5 14 7.5 20 2.5 Z M 20 8.5 Q 22.8 15.4 28 18.2 Q 22.8 21 20 27.2 Q 17.2 21 12 18.2 Q 17.2 15.4 20 8.5 Z";

const FLAME_PATH =
  "M 20 14.2 C 21.6 16.5 22.2 18 22.2 19.3 A 2.2 2.2 0 1 1 17.8 19.3 C 17.8 18 18.4 16.5 20 14.2 Z";

const BOOK_LEFT_PATH =
  "M 6 30.8 Q 12.6 29.2 18.8 31.8 L 18.8 36.2 Q 12.6 33.8 6 35.4 Z";

const BOOK_RIGHT_PATH =
  "M 34 30.8 Q 27.4 29.2 21.2 31.8 L 21.2 36.2 Q 27.4 33.8 34 35.4 Z";

/**
 * Menghasilkan markup SVG stempel lingkaran resmi LENTERA Studio (120×120)
 * untuk stiker kanvas dan penanda cetak.
 */
export function buildLenteraStampSvg(primary: string, accent: string): string {
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="60" r="52" fill="${primary}" stroke="#171717" stroke-width="3"/>
      <circle cx="60" cy="60" r="44" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="6 4"/>
      <g transform="translate(30, 20) scale(1.5)">
        <path d="${GUNUNGAN_LIGHT_PATH}" fill="#FAF8F4" fill-rule="evenodd"/>
        <path d="${FLAME_PATH}" fill="${accent}"/>
        <path d="${BOOK_LEFT_PATH}" fill="#FAF8F4"/>
        <path d="${BOOK_RIGHT_PATH}" fill="#FAF8F4"/>
      </g>
      <text x="60" y="99" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="11" letter-spacing="1.4" fill="#FAF8F4">LENTERA</text>
    </svg>`;
}

/**
 * Logo resmi LENTERA Studio (Konsep Cukil Gunungan & Cahaya):
 * memadukan siluet gunungan wayang, ruang negatif bintang cahaya,
 * nyala api Emas Kunyit, dan pangkal halaman buku terbuka.
 */
export function LenteraLogo({
  variant = "lockup",
  tone = "brand",
  size = 34,
  className = "",
}: LenteraLogoProps) {
  const primaryColor =
    tone === "dark" ? "#FAFAFA" : tone === "mono" ? "#171717" : "#1B4D3E";
  const accentColor =
    tone === "dark" ? "#FCBB00" : tone === "mono" ? "#171717" : "#D49A2A";
  const stampFlame = tone === "mono" ? "#FAF8F4" : "#D49A2A";

  if (variant === "stamp") {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 120 120"
          width={size}
          height={size}
          fill="none"
          role="img"
          aria-label="Stempel LENTERA Studio"
          className="shrink-0"
        >
          <circle
            cx="60"
            cy="60"
            r="52"
            fill={tone === "dark" ? "#171717" : primaryColor}
            stroke="#171717"
            strokeWidth="3"
          />
          <circle
            cx="60"
            cy="60"
            r="44"
            fill="none"
            stroke={stampFlame}
            strokeWidth="2.5"
            strokeDasharray="6 4"
          />
          <g transform="translate(30, 20) scale(1.5)">
            <path
              d={GUNUNGAN_LIGHT_PATH}
              fill="#FAF8F4"
              fillRule="evenodd"
            />
            <path d={FLAME_PATH} fill={stampFlame} />
            <path d={BOOK_LEFT_PATH} fill="#FAF8F4" />
            <path d={BOOK_RIGHT_PATH} fill="#FAF8F4" />
          </g>
          <text
            x="60"
            y="99"
            textAnchor="middle"
            fontFamily="Georgia, serif"
            fontWeight="700"
            fontSize="11"
            letterSpacing="1.4"
            fill="#FAF8F4"
          >
            LENTERA
          </text>
        </svg>
      </span>
    );
  }

  const mark = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      aria-hidden={variant === "lockup" ? true : undefined}
      role={variant === "mark" ? "img" : undefined}
      aria-label={variant === "mark" ? "LENTERA Studio" : undefined}
      className="shrink-0"
    >
      <path d={GUNUNGAN_LIGHT_PATH} fill={primaryColor} fillRule="evenodd" />
      <path d={FLAME_PATH} fill={accentColor} />
      <path d={BOOK_LEFT_PATH} fill={primaryColor} />
      <path d={BOOK_RIGHT_PATH} fill={primaryColor} />
    </svg>
  );

  if (variant === "mark") {
    return <span className={`inline-flex items-center ${className}`}>{mark}</span>;
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {mark}
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-[1.0625rem] font-semibold leading-none tracking-tight ${
            tone === "dark" ? "text-[#FAFAFA]" : "text-[#171717]"
          }`}
        >
          LENTERA
        </span>
        <span
          className={`mt-0.5 text-[10.5px] font-medium leading-none tracking-[0.04em] ${
            tone === "dark"
              ? "text-white/60"
              : tone === "mono"
              ? "text-[#5C574F]"
              : "text-[#1B4D3E]"
          }`}
        >
          Studio
        </span>
      </span>
    </span>
  );
}
