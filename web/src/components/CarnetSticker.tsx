import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

export function CarnetSticker({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 136 120"
      aria-hidden="true"
      focusable="false"
      className={cn("h-30 w-34 overflow-visible drop-shadow-lg", className)}
    >
      <g transform="rotate(8 96 58)">
        <rect x="64" y="18" width="62" height="82" rx="5" fill="var(--polaroid)" stroke="var(--border)" />
        <path d="M64 38h62M64 50h62M64 62h62M64 74h62M64 86h62" stroke="var(--rule)" strokeWidth="1.5" />
        <path d="M73 18v82" stroke="var(--rule-margin)" strokeWidth="1.5" />
        <rect x="88" y="11" width="28" height="13" fill="var(--tape-blue)" transform="rotate(-5 102 17)" />
      </g>
      <g transform="rotate(-6 52 62)">
        <path d="M18 14h62a9 9 0 0 1 9 9v78a9 9 0 0 1-9 9H18a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5Z" fill="var(--primary)" />
        <path d="M18 14h9v96h-9a5 5 0 0 1-5-5V19a5 5 0 0 1 5-5Z" fill="var(--scrim)" opacity="0.4" />
        <rect x="37" y="28" width="42" height="30" rx="6" fill="var(--polaroid)" />
        <path
          d="M58 51.5c-6-3.800-8.500-6.800-8.500-10 0-2.600 1.900-4.300 4.200-4.300 1.900 0 3.400 1 4.300 2.700.9-1.700 2.400-2.700 4.300-2.700 2.300 0 4.200 1.700 4.200 4.300 0 3.200-2.500 6.200-8.500 10Z"
          fill="var(--primary)"
        />
        <path d="M42 72h32M42 81h20" stroke="var(--primary-foreground)" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
      </g>
      <path
        d="M112 78q3.500 12.500 16 16-12.500 3.500-16 16-3.500-12.500-16-16 12.500-3.500 16-16Z"
        fill="var(--spark)"
        className="gomme"
        style={{ "--retard": "200ms" } as CSSProperties}
      />
    </svg>
  );
}
