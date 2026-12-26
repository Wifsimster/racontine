import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center gap-2",
    "font-bold whitespace-nowrap select-none",
    "transition-[background-color,border-color,color,box-shadow,transform] dur-fast ease-carnet",
    "active:scale-[0.97] active:dur-press",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:shadow-none",
    "aria-invalid:border-destructive",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[0_10px_20px_-12px_var(--primary)] hover:bg-primary-hover",
        selected:
          "bg-foreground text-background shadow-card hover:bg-foreground",
        destructive:
          "bg-destructive text-destructive-foreground shadow-card hover:bg-destructive-hover",
        outline:
          "border border-input bg-card text-foreground shadow-card hover:bg-accent hover:text-accent-foreground",
        secondary:
          "border border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground disabled:bg-transparent",
        link: "text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary disabled:bg-transparent",
      },
      size: {
        default: "h-11 rounded-full px-5 text-ui has-[>svg]:px-4",
        lg: "h-12 rounded-full px-6 text-body",
        sm: "h-11 gap-1.5 rounded-full px-4 text-meta",
        xs: "h-11 gap-1.5 rounded-full px-4 text-meta [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-11 rounded-full",
        "icon-xs":
          "size-11 rounded-full [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-11 rounded-full",
        "icon-lg": "size-12 rounded-full [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    loading?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 className="animate-spin" aria-hidden="true" />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
