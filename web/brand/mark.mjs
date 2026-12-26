export const COVER = "#B8284D";
export const SPINE = "#8F1A3A";
export const PAPER = "#FEFDFA";
export const SPARK = "#F2C037";
export const RADIUS = 112 / 512;

export const GLYPH_R =
  "M1362 919Q1362 824 1319.0 745.5Q1276 667 1197.5 614.5Q1119 562 1009 542Q969 535 934.0 527.0Q899 519 864.0 513.0Q829 507 785 507Q723 507 667.0 515.5Q611 524 564.0 540.5Q517 557 481 579L487 671Q516 651 554.0 637.0Q592 623 637.5 616.0Q683 609 733 609Q879 609 960.5 686.5Q1042 764 1042 915Q1042 1029 994.0 1116.5Q946 1204 858.0 1254.5Q770 1305 652 1305H564V170Q564 147 575.0 133.0Q586 119 609 112L677 99Q702 90 711.0 78.0Q720 66 720 47Q720 0 658 0H166Q135 0 120.0 13.0Q105 26 105 47Q105 86 147 99L204 112Q229 119 241.5 133.0Q254 147 254 170V1230Q254 1253 241.5 1267.0Q229 1281 204 1288L147 1301Q105 1314 105 1353Q105 1375 120.0 1387.5Q135 1400 166 1400H664Q889 1400 1044.5 1338.5Q1200 1277 1281.0 1168.5Q1362 1060 1362 919ZM785 548 1089 583 1347 171Q1366 141 1385.0 125.0Q1404 109 1437 100Q1469 90 1480.5 78.0Q1492 66 1492 47Q1492 26 1476.5 13.0Q1461 0 1429 0H1003Q943 0 943 47Q943 60 950.0 69.5Q957 79 972 86L1002 93Q1023 103 1026.0 117.0Q1029 131 1014 156Z";

const SIDE = 512;
const CAP = 1400;
const INK_BOUNDS = { x0: 105, x1: 1492 };
const SPINE_WIDTH = 78;

function round(n, digits = 2) {
  return Number(n.toFixed(digits));
}

function letter({ cx, cy, cap, fill }) {
  const scale = cap / CAP;
  const inked = (INK_BOUNDS.x1 - INK_BOUNDS.x0) * scale;
  const x = cx - inked / 2 - INK_BOUNDS.x0 * scale;
  return {
    tag: "path",
    fill,
    d: GLYPH_R,
    transform: `translate(${round(x)} ${round(cy + cap / 2)}) scale(${round(scale, 6)} ${round(-scale, 6)})`,
  };
}

function spark({ cx, cy, r, fill, stroke }) {
  const k = r * 0.24;
  const d = `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`;
  return { tag: "path", fill, d, stroke, strokeWidth: 24, strokeLinejoin: "round", paintOrder: "stroke" };
}

function cover(bleed = 0) {
  return [
    { tag: "rect", x: -bleed, y: -bleed, width: SIDE + 2 * bleed, height: SIDE + 2 * bleed, fill: COVER },
    { tag: "rect", x: -bleed, y: -bleed, width: SPINE_WIDTH + bleed, height: SIDE + 2 * bleed, fill: SPINE },
  ];
}

const LABEL = { x: 130, y: 92, width: 314, height: 314, rx: 44 };
const TILT = "rotate(-6 287 249)";

export const MARK = {
  page: [
    ...cover(200),
    { tag: "rect", ...LABEL, y: LABEL.y + 16, fill: SPINE, transform: TILT },
    { tag: "rect", ...LABEL, fill: PAPER, transform: TILT },
    { ...letter({ cx: 287, cy: 249, cap: 204, fill: COVER }), group: TILT },
    spark({ cx: 434, cy: 416, r: 64, fill: SPARK, stroke: COVER }),
  ],
  compact: [...cover(), letter({ cx: 298, cy: 256, cap: 312, fill: PAPER })],
};

function attrs(shape) {
  const names = { strokeWidth: "stroke-width", strokeLinejoin: "stroke-linejoin", paintOrder: "paint-order" };
  return Object.entries(shape)
    .filter(([key, value]) => key !== "tag" && key !== "group" && value !== undefined)
    .map(([key, value]) => `${names[key] ?? key}="${value}"`)
    .join(" ");
}

function shapeSVG(shape) {
  const el = `<${shape.tag} ${attrs(shape)}/>`;
  return shape.group ? `<g transform="${shape.group}">${el}</g>` : el;
}

export function markBody(variant, shrink = 1) {
  const body = MARK[variant].map(shapeSVG).join("\n    ");
  if (shrink === 1) return body;
  const offset = round((SIDE / 2) * (1 - shrink));
  return `<g transform="translate(${offset} ${offset}) scale(${shrink})">\n    ${body}\n    </g>`;
}

export function markSVG({ variant = "page", bleed = false, safeZone = false, title = "Racontine" } = {}) {
  const r = bleed ? 0 : round(RADIUS * SIDE);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIDE} ${SIDE}" role="img" aria-label="${title}">
  <title>${title}</title>
  <clipPath id="tile"><rect width="${SIDE}" height="${SIDE}" rx="${r}"/></clipPath>
  <g clip-path="url(#tile)">
    ${markBody(variant, safeZone ? 0.76 : 1)}
  </g>
</svg>
`;
}

export const SILHOUETTE = {
  viewBox: 24,
  spine: "M5 2.5h1.4v19H5A2 2 0 0 1 3 19.5V4.5A2 2 0 0 1 5 2.5Z",
  cover:
    "M8.4 2.5H18A3 3 0 0 1 21 5.5V18.5A3 3 0 0 1 18 21.5H8.4ZM14.7 7Q15.5 11.2 19.7 12Q15.5 12.8 14.7 17Q13.9 12.8 9.7 12Q13.9 11.2 14.7 7Z",
};

export function silhouetteSVG({ color = "#FFFFFF", title = "Racontine" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SILHOUETTE.viewBox} ${SILHOUETTE.viewBox}" role="img" aria-label="${title}">
  <title>${title}</title>
  <path fill="${color}" d="${SILHOUETTE.spine}"/>
  <path fill="${color}" fill-rule="evenodd" d="${SILHOUETTE.cover}"/>
</svg>
`;
}
