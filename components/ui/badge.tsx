import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-sage/10 text-sage",
        peach: "bg-peach/40 text-ink",
        serene: "bg-serene/30 text-ink",
        sun: "bg-sun/60 text-ink",
        muted: "bg-ink/5 text-ink/70",
        outline: "border border-ink/15 text-ink/70",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props} />
  );
}

interface PlanBadgeProps {
  plan: "free" | "premium";
  className?: string;
}

export function PlanBadge({ plan, className }: PlanBadgeProps) {
  if (plan === "premium") {
    return (
      <Badge variant="sun" className={cn("font-semibold", className)}>
        <Sparkles className="h-3 w-3" aria-hidden />
        Premium
      </Badge>
    );
  }
  return (
    <Badge variant="muted" className={className}>
      Free
    </Badge>
  );
}
