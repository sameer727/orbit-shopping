/**
 * Generates the 12 ORBIT® product images as original SVG illustrations.
 * Run: node scripts/generate-images.mjs
 * All artwork is locally authored for this assignment (no external images).
 */
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const OUT = join(process.cwd(), "public", "products");
mkdirSync(OUT, { recursive: true });

const BG = "#EDEAE0"; // slightly darker than the page cream so cards pop
const GRID = "#E2DFD3";
const INK = "#191919";
const PAPER = "#FFFFFF";
const ORANGE = "#FF542E";

function frame(inner, accentTone = ORANGE) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" role="img">
  <rect width="800" height="1000" fill="${BG}"/>
  <g stroke="${GRID}" stroke-width="2">
    <line x1="0" y1="250" x2="800" y2="250"/>
    <line x1="0" y1="500" x2="800" y2="500"/>
    <line x1="0" y1="750" x2="800" y2="750"/>
    <line x1="200" y1="0" x2="200" y2="1000"/>
    <line x1="400" y1="0" x2="400" y2="1000"/>
    <line x1="600" y1="0" x2="600" y2="1000"/>
  </g>
  <circle cx="640" cy="180" r="90" fill="none" stroke="${accentTone}" stroke-width="10" stroke-dasharray="420 146" stroke-linecap="round" transform="rotate(-30 640 180)"/>
  <ellipse cx="400" cy="820" rx="240" ry="26" fill="${INK}" opacity="0.10"/>
  ${inner}
</svg>`;
}

const shapes = {
  "k75-keyboard": `
  <g transform="translate(120 330)">
    <rect width="560" height="300" rx="18" fill="${INK}"/>
    <rect x="14" y="14" width="532" height="272" rx="10" fill="#242424"/>
    ${Array.from({ length: 4 }, (_, r) =>
      Array.from({ length: 11 }, (_, c) => {
        const accent = r === 1 && c === 10;
        return `<rect x="${30 + c * 48}" y="${30 + r * 62}" width="38" height="50" rx="6" fill="${accent ? ORANGE : "#3A3A3A"}"/>`;
      }).join(""),
    ).join("")}
    <rect x="470" y="30" width="62" height="50" rx="24" fill="${ORANGE}"/>
  </g>`,
  "halo-anc-headphones": `
  <g transform="translate(190 260)">
    <path d="M60 340 a210 210 0 0 1 420 0" fill="none" stroke="${INK}" stroke-width="46" stroke-linecap="round"/>
    <rect x="18" y="330" width="120" height="210" rx="52" fill="${INK}"/>
    <rect x="402" y="330" width="120" height="210" rx="52" fill="${INK}"/>
    <rect x="42" y="356" width="72" height="158" rx="34" fill="#3A3A3A"/>
    <rect x="426" y="356" width="72" height="158" rx="34" fill="#3A3A3A"/>
    <circle cx="78" cy="435" r="12" fill="${ORANGE}"/>
  </g>`,
  "pulse-mouse": `
  <g transform="translate(280 300)">
    <path d="M120 0 C40 0 0 90 0 220 L0 340 C0 430 55 480 120 480 C185 480 240 430 240 340 L240 220 C240 90 200 0 120 0 Z" fill="${INK}"/>
    <line x1="120" y1="0" x2="120" y2="150" stroke="${BG}" stroke-width="8"/>
    <rect x="102" y="180" width="36" height="80" rx="18" fill="${ORANGE}"/>
    <rect x="40" y="300" width="70" height="34" rx="17" fill="#3A3A3A"/>
    <rect x="130" y="300" width="70" height="34" rx="17" fill="#3A3A3A"/>
  </g>`,
  "grid-desk-mat": `
  <g transform="translate(90 340)">
    <rect width="620" height="380" rx="14" fill="${INK}"/>
    <rect x="12" y="12" width="596" height="356" rx="8" fill="none" stroke="${ORANGE}" stroke-width="4"/>
    <g stroke="#3A3A3A" stroke-width="2">
      ${Array.from({ length: 9 }, (_, i) => `<line x1="${60 * (i + 1)}" y1="20" x2="${60 * (i + 1)}" y2="360"/>`).join("")}
      ${Array.from({ length: 5 }, (_, i) => `<line x1="20" y1="${60 * (i + 1)}" x2="600" y2="${60 * (i + 1)}"/>`).join("")}
    </g>
  </g>`,
  "echo-mini-speaker": `
  <g transform="translate(260 300)">
    <rect width="280" height="440" rx="60" fill="${INK}"/>
    <rect x="26" y="26" width="228" height="388" rx="44" fill="#2E2E2E"/>
    <g fill="#3F3F3F">
      ${Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => `<circle cx="${70 + c * 48}" cy="${90 + r * 56}" r="14"/>`).join(""),
      ).join("")}
    </g>
    <circle cx="140" cy="70" r="16" fill="${ORANGE}"/>
    <rect x="80" y="420" width="120" height="14" rx="7" fill="#3F3F3F"/>
  </g>`,
  "arc-desk-lamp": `
  <g transform="translate(150 260)">
    <ellipse cx="250" cy="560" rx="190" ry="34" fill="${INK}"/>
    <path d="M250 560 L250 500 C250 240 430 220 520 220" fill="none" stroke="${INK}" stroke-width="34" stroke-linecap="round"/>
    <path d="M470 220 L620 220 L560 330 L510 300 Z" fill="${ORANGE}"/>
    <circle cx="250" cy="520" r="26" fill="${ORANGE}"/>
  </g>`,
  "transit-usb-c-hub": `
  <g transform="translate(120 380)">
    <rect width="560" height="180" rx="24" fill="${INK}"/>
    <rect x="14" y="14" width="532" height="152" rx="16" fill="#2E2E2E"/>
    <rect x="40" y="52" width="120" height="76" rx="10" fill="#0F0F0F"/>
    <rect x="52" y="64" width="96" height="52" rx="6" fill="none" stroke="${ORANGE}" stroke-width="6"/>
    ${Array.from({ length: 4 }, (_, i) => `<rect x="${210 + i * 84}" y="62" width="60" height="56" rx="6" fill="#0F0F0F" stroke="#4A4A4A" stroke-width="4"/>`).join("")}
    <rect x="210" y="140" width="336" height="10" rx="5" fill="#3F3F3F"/>
  </g>`,
  "loop-cable-kit": `
  <g transform="translate(240 320)">
    <circle cx="160" cy="180" r="150" fill="none" stroke="${INK}" stroke-width="42"/>
    <circle cx="160" cy="180" r="86" fill="none" stroke="${INK}" stroke-width="42"/>
    <rect x="120" y="10" width="80" height="60" rx="10" fill="${ORANGE}"/>
    <rect x="286" y="140" width="70" height="80" rx="12" fill="${INK}"/>
    <rect x="306" y="160" width="30" height="40" rx="6" fill="${ORANGE}"/>
  </g>`,
  "drift-laptop-stand": `
  <g transform="translate(150 300)">
    <path d="M60 420 L420 200 L470 260 L110 480 Z" fill="${INK}"/>
    <path d="M420 200 L470 260 L470 420 L420 470 Z" fill="#2E2E2E"/>
    <rect x="30" y="470" width="480" height="30" rx="8" fill="${INK}"/>
    <rect x="90" y="230" width="330" height="26" rx="13" fill="${ORANGE}" transform="rotate(-33 255 243)"/>
    <rect x="60" y="380" width="26" height="60" rx="8" fill="#3F3F3F"/>
    <rect x="390" y="330" width="26" height="60" rx="8" fill="#3F3F3F"/>
  </g>`,
  "sonic-earbuds": `
  <g transform="translate(180 300)">
    <rect x="240" y="120" width="200" height="200" rx="60" fill="${INK}"/>
    <line x1="340" y1="120" x2="340" y2="320" stroke="#3A3A3A" stroke-width="6"/>
    <circle cx="300" cy="180" r="12" fill="${ORANGE}"/>
    <circle cx="120" cy="140" r="52" fill="${INK}"/>
    <rect x="96" y="170" width="48" height="120" rx="24" fill="${INK}" transform="rotate(24 120 230)"/>
    <circle cx="104" cy="130" r="24" fill="#3A3A3A"/>
    <circle cx="230" cy="120" r="52" fill="${INK}"/>
    <rect x="206" y="150" width="48" height="120" rx="24" fill="${INK}" transform="rotate(-18 230 210)"/>
    <circle cx="214" cy="110" r="24" fill="#3A3A3A"/>
  </g>`,
  "core-phone-stand": `
  <g transform="translate(240 320)">
    <path d="M60 440 L60 180 L110 140 L110 440 Z" fill="${INK}"/>
    <path d="M110 300 L300 160 L330 210 L110 370 Z" fill="${INK}"/>
    <rect x="240" y="120" width="150" height="250" rx="24" fill="#2E2E2E" transform="rotate(-18 315 245)"/>
    <rect x="268" y="150" width="94" height="190" rx="14" fill="none" stroke="${ORANGE}" stroke-width="6" transform="rotate(-18 315 245)"/>
    <rect x="40" y="440" width="330" height="34" rx="10" fill="${INK}"/>
  </g>`,
  "nova-charger": `
  <g transform="translate(250 300)">
    <rect width="300" height="440" rx="40" fill="${INK}"/>
    <rect x="18" y="18" width="264" height="404" rx="28" fill="#242424"/>
    <g fill="${ORANGE}">
      <circle cx="150" cy="200" r="18"/>
      <circle cx="150" cy="260" r="18" opacity="0.55"/>
      <circle cx="150" cy="320" r="18" opacity="0.3"/>
      <circle cx="150" cy="380" r="18" opacity="0.15"/>
    </g>
    <rect x="70" y="60" width="160" height="26" rx="13" fill="#3F3F3F"/>
    <text x="150" y="130" font-family="monospace" font-size="40" fill="#F5F2E9" text-anchor="middle">10K</text>
  </g>`,
};

for (const [id, inner] of Object.entries(shapes)) {
  writeFileSync(join(OUT, `${id}.svg`), frame(inner));
}

// favicon: orbiting ring around a square
mkdirSync(join(process.cwd(), "public", "icons"), { recursive: true });
writeFileSync(
  join(process.cwd(), "public", "icons", "favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#191919"/><rect x="24" y="24" width="16" height="16" fill="#FF542E"/><ellipse cx="32" cy="32" rx="24" ry="9" fill="none" stroke="#F5F2E9" stroke-width="3" transform="rotate(-24 32 32)"/></svg>`,
);

console.log(`Wrote ${Object.keys(shapes).length} product SVGs + favicon`);
