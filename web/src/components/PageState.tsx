import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { CarnetOuvert, type VIGNETTE_TONE } from "@/components/CarnetOuvert";
import { TitreCarnet, type TitreTone } from "@/components/TitreCarnet";

export function PageShell({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("shell-width flex flex-col gap-6 px-4 pt-4 pb-8", className)}
      {...props}
    />
  );
}

export function PageHeader({
  title,
  accent,
  tone,
  lede,
}: {
  title: string;
  accent?: string;
  tone?: TitreTone;
  lede?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-2">
      <TitreCarnet title={title} accent={accent} tone={tone} />
      {lede && (
        <p className="max-w-[46ch] text-ui text-pretty text-muted-foreground">
          {lede}
        </p>
      )}
    </header>
  );
}

export function SectionLabel({
  className,
  ...props
}: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn("surtitre text-muted-foreground", className)}
      {...props}
    />
  );
}

export function PageState({
  icon,
  tone = "neutral",
  title,
  level: Heading = "h2",
  children,
  actions,
}: {
  icon: LucideIcon;
  tone?: keyof typeof VIGNETTE_TONE;
  title: string;
  level?: "h1" | "h2";
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section
      role={tone === "error" ? "alert" : undefined}
      className="rise-enter flex min-h-[calc(100svh-16rem)] flex-col items-center justify-center gap-5 text-center"
    >
      <CarnetOuvert icon={icon} tone={tone} />
      <div className="flex flex-col items-center gap-2">
        <Heading className="font-serif text-title font-semibold text-balance">
          {title}
        </Heading>
        {children && (
          <p className="max-w-[34ch] text-ui text-pretty text-muted-foreground">
            {children}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex w-full flex-col gap-3">{actions}</div>
      )}
    </section>
  );
}

export function PageSkeleton({
  label = "On ouvre le carnet",
  slowLabel = "Le carnet met du temps à venir",
  rows = 2,
}: {
  label?: string;
  slowLabel?: string;
  rows?: number;
}) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-11 items-end justify-between gap-3 border-b pb-2">
        <p role="status" className="text-meta text-muted-foreground">
          {slow ? slowLabel : label}
        </p>
        <span aria-hidden="true" className="skeleton size-2 rounded-full" />
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="rounded-xl border bg-card p-5 shadow-card"
        >
          <div className="skeleton h-3 w-24" />
          <div className="skeleton mt-4 h-5 w-44" />
          <div className="skeleton mt-4 h-4 w-full" />
          <div className="skeleton mt-3 h-4 w-3/5" />
        </div>
      ))}
    </div>
  );
}

export function InlineError({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      role="alert"
      className={cn(
        "flex items-start gap-2 rounded-xl bg-destructive-soft px-3 py-2 text-meta text-destructive",
        className,
      )}
    >
      {children}
    </p>
  );
}
