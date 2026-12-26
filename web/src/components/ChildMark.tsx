import { initialOf } from "@/lib/child";
import { cn } from "@/lib/utils";

const SIZE = {
  sm: "size-5 rounded-sm text-xs font-bold",
  md: "size-11 rounded-md text-title",
} as const;

export function ChildMark({
  name,
  size = "sm",
  className,
}: {
  name: string;
  size?: keyof typeof SIZE;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center font-serif font-semibold",
        "-rotate-6 bg-postit text-postit-ink shadow-card",
        SIZE[size],
        className,
      )}
    >
      {initialOf(name)}
    </span>
  );
}
