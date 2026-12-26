import type { LucideIcon } from "lucide-react";
import {
  CircleQuestionMark,
  MailOpen,
  NotebookPen,
  ScanText,
} from "lucide-react";

import { cn } from "@/lib/utils";

const DIFFERENCES: {
  Icon: LucideIcon;
  teinte: string;
  titre: string;
  texte: string;
}[] = [
  {
    Icon: NotebookPen,
    teinte: "bg-meal-bg text-meal tilt-ll",
    titre: "La nounou ne change rien",
    texte:
      "Elle garde son carnet et son stylo. Pas de compte à créer, pas d’application à installer, rien à lui demander.",
  },
  {
    Icon: CircleQuestionMark,
    teinte: "bg-postit text-postit-ink tilt-rr",
    titre: "Un doute ? Racontine vous le dit",
    texte:
      "Quand un mot résiste, il est signalé et c’est vous qui tranchez. Rien ne part vers les proches avant votre relecture.",
  },
  {
    Icon: ScanText,
    teinte: "bg-activity-bg text-activity tilt-rr",
    titre: "L’écriture reste à côté du récit",
    texte:
      "La photo de la page accompagne chaque journée. Dans dix ans, vous retrouverez l’histoire, et la main qui l’a écrite.",
  },
  {
    Icon: MailOpen,
    teinte: "bg-nap-bg text-nap tilt-ll",
    titre: "Mamie clique, et elle lit",
    texte:
      "Un lien par e-mail suffit : ni mot de passe, ni application. Les proches que vous invitez ne paient jamais.",
  },
];

export function Differences() {
  return (
    <section aria-labelledby="differences-titre" className="mt-16 lg:mt-24">
      <h2 id="differences-titre" className="titre-carnet text-balance">
        Le carnet reste en papier.{" "}
        <span className="titre-accent text-primary">Le reste change.</span>
      </h2>
      <ul className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-x-16 lg:gap-y-10">
        {DIFFERENCES.map(({ Icon, teinte, titre, texte }) => (
          <li key={titre} className="flex items-start gap-4">
            <span
              aria-hidden="true"
              className={cn(
                "sticker grid size-12 shrink-0 place-items-center rounded-full p-0",
                teinte,
              )}
            >
              <Icon className="size-6" />
            </span>
            <div className="min-w-0">
              <h3 className="font-serif text-title font-semibold text-balance">
                {titre}
              </h3>
              <p className="mt-1 max-w-[34rem] text-ui text-pretty text-muted-foreground">
                {texte}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
