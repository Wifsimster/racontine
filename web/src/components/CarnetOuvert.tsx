import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export const VIGNETTE_TONE = {
  neutral: "bg-postit text-postit-ink",
  locked: "bg-primary-soft text-primary",
  error: "bg-destructive-soft text-destructive",
  warning: "bg-warning-bg text-warning",
} as const;

export function CarnetOuvert({
  icon: Icon,
  tone = "neutral",
  className,
}: {
  icon: LucideIcon;
  tone?: keyof typeof VIGNETTE_TONE;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("relative inline-block", className)}>
      <svg
        viewBox="0 0 144 100"
        focusable="false"
        className="h-25 w-36 overflow-visible drop-shadow-md"
      >
        <path d="M14 14h116a8 8 0 0 1 8 8v64a8 8 0 0 1-8 8H14a8 8 0 0 1-8-8V22a8 8 0 0 1 8-8Z" fill="var(--primary)" />
        <path d="M72 18C58 9 36 8 14 12v72c22-4 44-3 58 6Z" fill="var(--polaroid)" stroke="var(--border)" strokeLinejoin="round" />
        <path d="M72 18c14-9 36-10 58-6v72c-22-4-44-3-58 6Z" fill="var(--polaroid)" stroke="var(--border)" strokeLinejoin="round" />
        <path d="M80 28c12-5 26-6 42-4M80 40c12-5 26-6 42-4M80 52c12-5 26-6 42-4M80 64c12-5 26-6 42-4M80 76c12-5 26-6 42-4" stroke="var(--rule)" strokeWidth="1.5" fill="none" />
        <rect x="26" y="24" width="32" height="38" rx="2" fill="var(--card)" stroke="var(--border)" transform="rotate(-5 42 43)" />
        <rect x="30" y="28" width="24" height="22" rx="1" fill="var(--nap-bg)" transform="rotate(-5 42 43)" />
        <path d="M30 50l7-9 6 6 4-4 7 7Z" fill="var(--activity)" opacity="0.45" transform="rotate(-5 42 43)" />
        <rect x="33" y="18" width="18" height="8" fill="var(--tape)" transform="rotate(-10 42 22)" />
      </svg>
      <span
        className={cn(
          "gomme sticker tilt-rr absolute -right-3 -bottom-3 grid size-12 place-items-center rounded-full p-0",
          VIGNETTE_TONE[tone],
        )}
        style={{ "--retard": "140ms" } as CSSProperties}
      >
        <Icon className="size-6" />
      </span>
    </span>
  );
}
