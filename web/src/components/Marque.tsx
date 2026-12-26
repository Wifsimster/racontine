import { createElement, useId } from "react";

import { MARQUE } from "@/components/marque.generated";
import { cn } from "@/lib/utils";

type Shape = {
  tag: string;
  group?: string;
  [attribute: string]: string | number | undefined;
};

function Shapes({ shapes }: { shapes: readonly Shape[] }) {
  return shapes.map(({ tag, group, ...attributes }, i) => (
    <g key={i} transform={group}>
      {createElement(tag, attributes)}
    </g>
  ));
}

export function Marque({
  variant = "compact",
  className,
}: {
  variant?: "compact" | "page";
  className?: string;
}) {
  const clipId = `marque-${useId()}`;
  return (
    <svg
      viewBox="0 0 512 512"
      className={cn("size-7 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <clipPath id={clipId}>
        <rect width="512" height="512" rx={MARQUE.radius * 512} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <Shapes shapes={MARQUE[variant]} />
      </g>
    </svg>
  );
}

export function MarqueSilhouette({ className }: { className?: string }) {
  const { viewBox, spine, cover } = MARQUE.silhouette;
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      className={cn("size-4 shrink-0", className)}
      aria-hidden="true"
      focusable="false"
    >
      <path d={spine} fill="var(--primary)" />
      <path d={cover} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

export function MarqueSignature({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 text-muted-foreground", className)}>
      <MarqueSilhouette />
      <span className="text-meta">Propulsé par Racontine</span>
    </p>
  );
}
