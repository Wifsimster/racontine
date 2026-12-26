import type { CSSProperties } from "react";
import { CircleQuestionMark } from "lucide-react";

import { Humeur, Repas, Sieste } from "@/components/moment-icons";
import { GlanceStrip, type Glance } from "@/features/journal/glance";
import { Highlight } from "@/features/journal/EntryCard";

const APERCU: Glance[] = [
  { key: "meal", type: "meal", Icon: Repas, value: "1 repas", spoken: "repas" },
  {
    key: "nap",
    type: "nap",
    Icon: Sieste,
    value: "sieste 1 h 50",
    spoken: "sieste",
  },
  { key: "mood", type: null, Icon: Humeur, value: "Joyeuse", spoken: "humeur" },
];

export function Demonstration() {
  return (
    <figure className="flex flex-col">
      <div className="pose tape polaroid tilt-l w-[92%] pb-24">
        <div className="font-hand paper-ruled seam rounded-[0.25rem] py-3 pr-3 pl-10 text-xl leading-8 text-nap [--rule-pitch:2rem]">
          <p>Jeudi 17 décembre</p>
          <p>1ers flocons ! Lou compte :</p>
          <p>« un, deux, beaucoup »</p>
          <p>
            Midi : purée{" "}
            <span className="mx-1 rounded-full outline-2 outline-offset-2 outline-spark">
              potiron
            </span>
            , poisson
          </p>
          <p>Sieste 12h50 - 14h40</p>
          <p>Pâte à sel : étoile pour mamie</p>
          <p>Journée joyeuse ! Nadia</p>
        </div>
      </div>

      <p
        className="gomme sticker tilt-rr relative z-20 -mt-20 self-end bg-warning-bg text-meta text-warning"
        style={{ "--retard": "250ms" } as CSSProperties}
      >
        <CircleQuestionMark aria-hidden="true" className="size-4" />
        Potiron ou potimarron ?
      </p>

      <div className="relative z-10 mt-4 ml-auto flex w-[94%] flex-col gap-3 rounded-2xl border bg-card px-5 pt-4 pb-5 shadow-lift">
        <p className="text-meta text-muted-foreground">Aujourd’hui · Nounou</p>
        <p className="font-serif text-title font-semibold text-balance">
          Un, deux, beaucoup de flocons
        </p>
        <GlanceStrip stats={APERCU} />
        <p className="carnet-story paper-ruled -mx-5 pr-5 pl-12 text-pretty">
          Lou a compté les premiers flocons de l’hiver. Après une belle sieste,
          place à la pâte à sel : une étoile, pour mamie.
        </p>
        <Highlight text="« Un, deux, beaucoup ! »" />
      </div>

      <figcaption className="mt-3 text-right text-meta text-balance text-muted-foreground">
        La page du soir, puis ce que lit la famille. Carnet fictif.
      </figcaption>
    </figure>
  );
}
