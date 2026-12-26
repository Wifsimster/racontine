import { type ReactNode, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type Segment<T extends string> = {
  value: T;
  label: ReactNode;
};

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: readonly Segment<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const groupRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const pill = pillRef.current;
    const active = groupRef.current?.querySelector<HTMLElement>(
      "[aria-pressed=true]",
    );
    if (!pill || !active) return;
    const place = () => {
      pill.style.width = `${active.offsetWidth}px`;
      pill.style.transform = `translateX(${active.offsetLeft}px)`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(active);
    const frame = requestAnimationFrame(() => {
      pill.dataset.placed = "true";
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <div
      ref={groupRef}
      role="group"
      aria-label={label}
      className={cn(
        "relative inline-flex w-fit items-stretch self-start gap-1 rounded-full bg-card p-1 shadow-card ring-1 ring-border",
        className,
      )}
    >
      <span
        ref={pillRef}
        aria-hidden="true"
        className="absolute inset-y-1 left-0 rounded-full bg-foreground ease-carnet dur-slow data-placed:transition-[width,transform]"
      />
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => {
              if (!active) onChange(o.value);
            }}
            className={cn(
              "relative inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-ui font-bold transition-colors dur-fast outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:size-4",
              active
                ? "text-background"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
