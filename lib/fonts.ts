import {
  Cormorant_Garamond,
  Manrope,
  Montserrat,
  Tiro_Devanagari_Sanskrit,
} from "next/font/google";

export const cormorant = Cormorant_Garamond({
  // Variable font: one file per style covers every weight we use (300–500).
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const montserrat = Montserrat({
  // Variable font: one file for the label weights.
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const tiro = Tiro_Devanagari_Sanskrit({
  subsets: ["devanagari", "latin"],
  weight: "400",
  variable: "--font-tiro",
  display: "swap",
  preload: false,
});

export const fontVariables = [cormorant, montserrat, manrope, tiro]
  .map((f) => f.variable)
  .join(" ");
