import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { COVER, MARK, PAPER, RADIUS, SILHOUETTE, SPARK, SPINE, markBody, markSVG, silhouetteSVG } from "./mark.mjs";
import { lettering } from "./lettering.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(here, "../public");

const DESK = "#F9F7F2";
const GLOW = "#FBF1ED";
const RULE = "#DBDEF1";
const INK_TEXT = "#242846";
const INK_PALE = "#505468";
const TAPE = "#C6CBE6";
const OG = { w: 1200, h: 630 };

async function png(svg, size, file, { height, alpha = false, background = COVER, palette = true } = {}) {
  let pipeline = sharp(Buffer.from(svg), { density: 384 }).resize(size, height ?? size, { fit: "fill" });
  if (!alpha) pipeline = pipeline.flatten({ background });
  writeFileSync(resolve(publicDir, file), await pipeline.png({ compressionLevel: 9, palette, quality: 95 }).toBuffer());
  console.log(`brand: ${file.padEnd(24)} ${size}x${height ?? size}`);
}

writeFileSync(resolve(publicDir, "favicon.svg"), markSVG({ variant: "compact" }));
console.log("brand: favicon.svg");

writeFileSync(
  resolve(here, "../src/components/marque.generated.ts"),
  `export const MARQUE = ${JSON.stringify({ radius: RADIUS, ...MARK, silhouette: SILHOUETTE }, null, 2)} as const;\n`,
);
console.log("brand: marque.generated.ts");

function words(item, { x, y, cap, fill }) {
  return `<g fill="${fill}" transform="translate(${x} ${y}) scale(${cap / 1000})"><g transform="${item.transform}"><path d="${item.d}"/></g></g>`;
}

function sheet({ x, y, w, h, rx, rotate, body }) {
  const at = `translate(${x} ${y}) rotate(${rotate} ${w / 2} ${h / 2})`;
  return `<g transform="${at}"><rect y="14" width="${w}" height="${h}" rx="${rx}" fill="${INK_TEXT}" opacity="0.16" filter="url(#soft)"/>${body}</g>`;
}

const label = markBody("page").split("\n    ").slice(2, 5).join("");
const ruled = Array.from({ length: 8 }, (_, i) => `<rect x="0" y="${52 + i * 34}" width="250" height="2.5" fill="${RULE}"/>`).join("");

const ogSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OG.w} ${OG.h}">
  <defs>
    <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${GLOW}"/><stop offset="1" stop-color="${DESK}"/></linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14"/></filter>
    <clipPath id="cover"><path d="M14 0H306A34 34 0 0 1 340 34V426A34 34 0 0 1 306 460H14A14 14 0 0 1 0 446V14A14 14 0 0 1 14 0Z"/></clipPath>
  </defs>
  <rect width="${OG.w}" height="${OG.h}" fill="url(#desk)"/>
  ${sheet({
    x: 915, y: 70, w: 250, h: 330, rx: 10, rotate: 9,
    body: `<rect width="250" height="330" rx="10" fill="#FFFFFF"/>${ruled}<rect x="38" width="2.5" height="330" fill="${COVER}" opacity="0.4"/><rect x="82" y="-20" width="96" height="36" fill="${TAPE}" transform="rotate(-5 130 0)"/>`,
  })}
  ${sheet({
    x: 772, y: 90, w: 340, h: 460, rx: 28, rotate: -7,
    body: `<g clip-path="url(#cover)"><rect width="340" height="460" fill="${COVER}"/><rect width="52" height="460" fill="${SPINE}"/></g><g transform="translate(24 38) scale(0.62)">${label}</g><rect x="112" y="330" width="160" height="10" rx="5" fill="${PAPER}" opacity="0.55"/><rect x="112" y="360" width="104" height="10" rx="5" fill="${PAPER}" opacity="0.55"/>`,
  })}
  <path transform="translate(1096 470)" fill="${SPARK}" d="M0 -62Q15 -15 62 0Q15 15 0 62Q-15 15 -62 0Q-15 -15 0 -62Z"/>
  ${words(lettering.surtitre, { x: 80, y: 118, cap: 22, fill: INK_PALE })}
  ${words(lettering.logotype, { x: 76, y: 194, cap: 86, fill: INK_TEXT })}
  ${words(lettering.promesse1, { x: 80, y: 376, cap: 27, fill: INK_TEXT })}
  ${words(lettering.promesse2, { x: 80, y: 430, cap: 27, fill: INK_TEXT })}
  ${words(lettering.promesse3, { x: 78, y: 484, cap: 30, fill: COVER })}
</svg>
`;

await png(markSVG(), 192, "pwa-192.png", { alpha: true });
await png(markSVG(), 512, "pwa-512.png", { alpha: true });
await png(markSVG({ bleed: true, safeZone: true }), 512, "pwa-maskable-512.png");
await png(markSVG({ bleed: true }), 180, "apple-touch-icon.png");
await png(silhouetteSVG(), 96, "badge-96.png", { alpha: true });
await png(ogSVG, OG.w, "og.png", { height: OG.h, background: DESK, palette: false });
