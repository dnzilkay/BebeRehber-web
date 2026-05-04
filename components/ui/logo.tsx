import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "full" | "mark" | "wordmark";
  size?: "sm" | "md" | "lg";
  className?: string;
  href?: string | null;
}

const sizeMap = {
  sm: { mark: 28, fullW: 132, fontClass: "text-base" },
  md: { mark: 36, fullW: 168, fontClass: "text-lg" },
  lg: { mark: 56, fullW: 240, fontClass: "text-2xl" },
} as const;

export function Logo({
  variant = "full",
  size = "md",
  className,
  href = "/",
}: LogoProps) {
  const dim = sizeMap[size];

  const content =
    variant === "mark" ? (
      <Image
        src="/favicon.png"
        alt="BebeRehber"
        width={dim.mark}
        height={dim.mark}
        className="rounded-md"
        priority
      />
    ) : variant === "wordmark" ? (
      <span
        className={cn(
          "font-heading font-bold tracking-tight text-sage",
          dim.fontClass
        )}
      >
        BebeRehber
      </span>
    ) : (
      <span className="inline-flex items-center gap-2">
        <Image
          src="/favicon.png"
          alt=""
          width={dim.mark}
          height={dim.mark}
          className="rounded-md"
          priority
        />
        <span
          className={cn(
            "font-heading font-bold tracking-tight text-sage",
            dim.fontClass
          )}
        >
          BebeRehber
        </span>
      </span>
    );

  if (href === null) {
    return <span className={cn("inline-flex", className)}>{content}</span>;
  }

  return (
    <Link
      href={href}
      aria-label="BebeRehber ana sayfa"
      className={cn(
        "inline-flex rounded-md outline-none transition focus-visible:ring-2 focus-visible:ring-sage focus-visible:ring-offset-2 focus-visible:ring-offset-cashmere",
        className
      )}
    >
      {content}
    </Link>
  );
}
