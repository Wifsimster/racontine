import { createLucideIcon, type IconNode } from "lucide-react";

const WASH = { fill: "currentColor", fillOpacity: "0.22", stroke: "none" };

function moment(name: string, wash: string, lines: string[]) {
  const node: IconNode = [
    ["path", { ...WASH, d: wash, key: "wash" }],
    ...lines.map((d, i): IconNode[number] => ["path", { d, key: `line-${i}` }]),
  ];
  return createLucideIcon(name, node);
}

const BOWL = "M3 12h18a9 9 0 0 1-5.2 8.200H8.200A9 9 0 0 1 3 12Z";

export const Repas = moment("repas", BOWL, [
  BOWL,
  "M9 8.500c-1.3-1.5 1.3-2.5 0-4.5",
  "M14 8.500c-1.3-1.5 1.3-2.5 0-4.5",
]);

export const PetitDejeuner = moment(
  "petit-dejeuner",
  "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z",
  [
    "M4 9h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z",
    "M16 10.500h1.500a3 3 0 0 1 0 6H15.7",
    "M10 5.500V3",
    "M5.8 6 4.3 4.2",
    "M14.2 6l1.5-1.8",
  ],
);

export const Dejeuner = moment(
  "dejeuner",
  "M12 7.500a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z",
  [
    "M12 7.500a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z",
    "M3 4v3.500a1.5 1.5 0 0 0 3 0V4",
    "M4.5 9v12",
    "M20.5 21V4c-1.7 1.2-2.5 3.5-2.5 6.5 0 1.5 1 2.5 2.5 2.5",
  ],
);

export const Gouter = moment(
  "gouter",
  "M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.6-4.400A4 4 0 0 1 12 3Z",
  [
    "M12 3a9 9 0 1 0 9 9 4 4 0 0 1-4.6-4.400A4 4 0 0 1 12 3Z",
    "M8.5 9.500h.01",
    "M8 15h.01",
    "M13 12.500h.01",
    "M14.5 17h.01",
  ],
);

export const Sieste = moment(
  "sieste",
  "M19.5 15.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10 11.500Z",
  [
    "M19.5 15.500A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10 11.500Z",
    "M15.5 3.500h5L15.5 9.500h5",
  ],
);

export const Activite = moment(
  "activite",
  "M12 3.500c-5 0-9 3.7-9 8.500s4 8.5 8.5 8.500c1.6 0 2.2-1.1 1.7-2.3-.7-1.7.3-3.2 2.3-3.200h2c2.2 0 3.5-1.5 3.5-3.5 0-4.5-4-8-9-8Z",
  [
    "M12 3.500c-5 0-9 3.7-9 8.500s4 8.5 8.5 8.500c1.6 0 2.2-1.1 1.7-2.3-.7-1.7.3-3.2 2.3-3.200h2c2.2 0 3.5-1.5 3.5-3.5 0-4.5-4-8-9-8Z",
    "M7.5 12.500h.01",
    "M9.5 8.200h.01",
    "M14.5 8.200h.01",
  ],
);

export const Anecdote = moment(
  "anecdote",
  "M12 3.500c5 0 9 3.3 9 7.500s-4 7.5-9 7.500c-1 0-2-.1-2.9-.4L4.5 20.500l1-4.200C3.9 14.9 3 13 3 11c0-4.2 4-7.5 9-7.500Z",
  [
    "M12 3.500c5 0 9 3.3 9 7.500s-4 7.5-9 7.500c-1 0-2-.1-2.9-.4L4.5 20.500l1-4.200C3.9 14.9 3 13 3 11c0-4.2 4-7.5 9-7.500Z",
    "M9 9h.01",
    "M15 9h.01",
    "M8.5 12.200c1.8 2.6 5.2 2.6 7 0",
  ],
);

const PLASTER =
  "M4.2 12.700l8.5-8.500a5 5 0 0 1 7.1 7.100l-8.5 8.500a5 5 0 0 1-7.1-7.100Z";

export const Sante = moment("sante", PLASTER, [
  PLASTER,
  "M8.2 8.700l7.1 7.1",
  "M12 10.400h.01",
  "M12 13.600h.01",
  "M10.4 12h.01",
  "M13.6 12h.01",
]);

export const Humeur = moment(
  "humeur",
  "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
  [
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z",
    "M9 9.500h.01",
    "M15 9.500h.01",
    "M8 14c2 2.9 6 2.9 8 0",
  ],
);
