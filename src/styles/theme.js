import React from "react";

export const THEME = {
  light: {
    bg: "#F6F4EF", surface: "#FFFFFF", surfaceAlt: "#EEEAE1", border: "#E3DED2",
    ink: "#262420", inkSoft: "#5C574C", muted: "#948E7E",
    primary: "#1F6F5C", primarySoft: "#E2EEEA", primaryText: "#FFFFFF",
    accent: "#C97A3B", accentSoft: "#F6E8D9",
    danger: "#B2453A", dangerSoft: "#F5E3E0",
  },
  dark: {
    bg: "#141613", surface: "#1C1E1A", surfaceAlt: "#262822", border: "#333529",
    ink: "#EFEDE6", inkSoft: "#C4C0B2", muted: "#837E6E",
    primary: "#3E9C82", primarySoft: "#1D2C26", primaryText: "#0C1512",
    accent: "#DDA35B", accentSoft: "#2F2717",
    danger: "#DD7468", dangerSoft: "#301E1B",
  },
};
export const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Tajawal:wght@300;400;500;700&display=swap');`;
export const AVATAR_PALETTE = ["#1F6F5C", "#C97A3B", "#7A4B6B", "#3A5A7A", "#8A5A3A", "#4E6B4A", "#6B4E4E"];
export function colorFor(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = seed.charCodeAt(i) + ((h << 5) - h);
  return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length];
}

