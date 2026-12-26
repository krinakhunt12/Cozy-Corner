// Original product illustrations for the seeded catalogue: one drawing per product on a lit studio backdrop.

/** Lightens (amount > 0) or darkens a #rrggbb colour. */
const tone = (hex: string, amount: number) => {
  const mix = (v: number) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount);
  return "#" + [1, 3, 5].map((i) => mix(parseInt(hex.slice(i, i + 2), 16)).toString(16).padStart(2, "0")).join("");
};

const box = (x: number, y: number, w: number, h: number, fill: string, r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, stroke: string, width: number) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
/** A tapered leg from (x, y) down to the floor at 262. */
const leg = (x: number, y: number, fill: string, splay = 0, w = 12) =>
  path(`M${x} ${y}h${w}L${x + w - 3 + splay} 262h-${w - 6}Z`, fill);

const wood = "#9b6b43", dark = "#4e3524", brass = "#c9a36a", linen = "#f4efe6";

const sofa = (c: string, x: number, width: number, seats: number) => {
  const inner = width - 64, seat = inner / seats;
  const cushions = Array.from({ length: seats }, (_, i) =>
    box(x + 32 + i * seat + 2, 116, seat - 4, 74, tone(c, 0.08), 20) + box(x + 32 + i * seat + 2, 180, seat - 4, 34, tone(c, 0.18), 12)).join("");
  return leg(x + 18, 236, dark, -5) + leg(x + width - 30, 236, dark, 5) + box(x + 26, 126, width - 52, 90, tone(c, -0.14), 30) + cushions +
    box(x + 24, 208, width - 48, 32, c, 10) + box(x, 160, 40, 82, c, 20) + box(x + width - 40, 160, 40, 82, c, 20) +
    box(x + 6, 164, 28, 8, tone(c, 0.3), 4) + box(x + width - 34, 164, 28, 8, tone(c, 0.3), 4);
};

const drawings: Record<string, (c: string) => string> = {
  "meadow-three-seater-sofa": (c) => sofa(c, 48, 304, 3) + box(92, 148, 46, 42, "#e3c58f", 12),
  "harbour-loveseat": (c) => sofa(c, 82, 236, 2) + box(236, 148, 46, 42, linen, 12),
  "cane-lounge-chair": (c) => {
    const weave = Array.from({ length: 9 }, (_, i) => line(`M${162 + i * 9.5} 84V176`, tone(c, 0.45), 2)).join("") +
      Array.from({ length: 9 }, (_, i) => line(`M156 ${90 + i * 10}H244`, tone(c, 0.45), 2)).join("");
    return leg(140, 208, dark, -12) + leg(248, 208, dark, 12) + box(146, 70, 108, 122, wood, 46) + box(156, 80, 88, 104, tone(c, 0.2), 36) + weave +
      box(132, 184, 136, 34, linen, 14) + box(130, 210, 140, 12, wood, 5) + line("M140 214q-26-50 14-58M260 214q26-50-14-58", wood, 10);
  },
  "studio-desk-chair": (c) =>
    box(160, 62, 80, 96, c, 30) + box(170, 74, 60, 70, tone(c, 0.14), 22) + box(195, 152, 10, 26, dark, 3) + box(146, 172, 108, 28, c, 14) +
    box(152, 174, 96, 9, tone(c, 0.2), 4) + box(194, 200, 12, 38, "#8b8f91", 3) + line("M200 236L146 254M200 236L254 254M200 236V258", dark, 9) +
    [146, 200, 254].map((x) => `<circle cx="${x}" cy="260" r="7" fill="#2b2b2b"/>`).join(""),
  "sheesham-dining-table": (c) =>
    leg(72, 148, tone(c, -0.3), -4, 18) + leg(310, 148, tone(c, -0.3), 4, 18) + box(54, 128, 292, 22, c, 5) + box(58, 130, 284, 5, tone(c, 0.25), 2) +
    box(78, 150, 244, 16, tone(c, -0.15), 2) + path("M168 128c-2-24 8-30 12-30v-8h12v8c6 0 16 8 12 30Z", "#d8cdb8") +
    line("M186 92q-14-30-28-34M188 92q4-36 22-44", "#6f8466", 4) + box(216, 116, 46, 12, linen, 6),
  "nook-study-table": (c) =>
    leg(96, 160, dark, -8) + leg(292, 160, dark, 8) + box(84, 142, 232, 18, c, 5) + box(88, 144, 224, 4, tone(c, 0.3), 2) +
    box(214, 160, 84, 36, tone(c, -0.12), 4) + box(246, 175, 20, 5, brass, 2) + box(112, 130, 58, 12, "#6f8f82", 2) + box(118, 119, 48, 11, "#b0532f", 2) +
    path("M252 142v-30l-18-20 8-7 22 24v33Z", dark) + path("M214 82l30-14 14 26-32 10Z", brass),
  "banyan-queen-bed": (c) =>
    leg(62, 236, dark, -3, 16) + leg(322, 236, dark, 3, 16) + box(56, 66, 40, 180, c, 18) +
    [0, 1, 2].map((i) => line(`M${66 + i * 10} 84V214`, tone(c, -0.18), 3)).join("") +
    box(92, 176, 254, 40, linen, 10) + box(98, 148, 74, 36, "#fff", 16) + path("M160 172h174q12 0 12 12v40H160Z", tone(c, 0.1)) +
    box(160, 172, 186, 16, tone(c, 0.35), 6) + box(88, 214, 262, 24, tone(c, -0.2), 6),
  "lotus-single-bed": (c) =>
    leg(86, 232, dark, -3, 14) + leg(300, 232, dark, 3, 14) + path("M80 244V118q36-58 72 0v126Z", wood) + path("M92 214V124q24-36 48 0v90Z", tone(wood, 0.18)) +
    box(120, 180, 204, 36, linen, 10) + box(126, 154, 60, 32, "#fff", 14) + path("M178 178h136q10 0 10 10v34H178Z", c) + box(178, 178, 146, 13, tone(c, 0.4), 5) +
    box(110, 214, 218, 20, wood, 5),
  "teak-wardrobe": (c) =>
    leg(116, 246, dark, -4) + leg(272, 246, dark, 4) + box(104, 40, 192, 210, c, 8) + box(98, 36, 204, 14, tone(c, -0.2), 4) +
    box(114, 58, 82, 182, tone(c, 0.1), 4) + box(204, 58, 82, 182, tone(c, 0.1), 4) + box(124, 70, 62, 158, tone(c, -0.06), 30) + box(214, 70, 62, 158, tone(c, -0.06), 30) +
    box(186, 136, 5, 34, brass, 2) + box(209, 136, 5, 34, brass, 2),
  "pebble-cabinet": (c) =>
    leg(92, 224, wood, -8) + leg(296, 224, wood, 8) + box(76, 132, 248, 96, c, 24) + box(92, 146, 104, 68, tone(c, 0.12), 14) + box(204, 146, 104, 68, tone(c, 0.12), 14) +
    `<circle cx="184" cy="180" r="5" fill="${brass}"/><circle cx="216" cy="180" r="5" fill="${brass}"/>` +
    path("M112 132c-10-14-6-34 12-34s22 20 12 34Z", "#d8cdb8") + line("M124 100q-4-30-20-40M126 100q10-24 26-30", "#6f8466", 4) +
    box(232, 116, 56, 8, "#b0532f", 2) + box(238, 106, 46, 10, linen, 2) + `<circle cx="260" cy="94" r="12" fill="${brass}"/>`,
  "lantern-floor-lamp": (c) =>
    `<ellipse cx="200" cy="112" rx="112" ry="76" fill="url(#glow)"/>` + line("M200 140V256M200 214L160 262M200 214L240 262", dark, 7) +
    box(160, 58, 80, 108, tone(c, 0.35), 38) + [180, 200, 220].map((x) => line(`M${x} 62V162`, tone(c, -0.05), 2)).join("") +
    box(172, 52, 56, 10, dark, 4) + box(172, 162, 56, 10, dark, 4),
  "dune-reading-lamp": (c) =>
    `<ellipse cx="248" cy="164" rx="88" ry="90" fill="url(#glow)"/>` + box(72, 236, 256, 14, wood, 5) + leg(92, 248, dark, -4) + leg(296, 248, dark, 4) +
    box(112, 224, 74, 12, c, 6) + line("M150 224L132 142L216 92", dark, 7) + `<circle cx="132" cy="142" r="7" fill="${brass}"/>` +
    path("M204 76q46-8 72 44l-72 18q-18-34 0-62Z", c) + box(206, 224, 52, 12, "#6f8f82", 2) + box(212, 214, 42, 10, linen, 2),
};

export function productArt(slug: string, colour: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
<defs>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f2ea"/><stop offset="1" stop-color="#ece4d7"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="#ffd58a" stop-opacity=".65"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></radialGradient>
<radialGradient id="shadow"><stop offset="0" stop-color="#3b2d1d" stop-opacity=".28"/><stop offset="1" stop-color="#3b2d1d" stop-opacity="0"/></radialGradient>
</defs>
<rect width="400" height="300" fill="url(#wall)"/>
<path d="M92 244V140a108 108 0 0 1 216 0v104Z" fill="${tone(colour, 0.82)}"/>
<rect y="244" width="400" height="56" fill="#dfd3c0"/>
<ellipse cx="200" cy="262" rx="164" ry="12" fill="url(#shadow)"/>
${drawings[slug](colour)}
</svg>`;
}
