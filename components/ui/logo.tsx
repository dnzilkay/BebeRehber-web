import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  href?: string | null;
}

const sizeMap = {
  sm: { height: 40, width: 51 },
  md: { height: 56, width: 71 },
  lg: { height: 96, width: 122 },
} as const;

export function Logo({ size = "md", className, href = "/" }: LogoProps) {
  const dim = sizeMap[size];

  const content = (
    <Image
      src="/logo.png"
      alt="BebeRehber"
      width={dim.width * 2}
      height={dim.height * 2}
      style={{ width: dim.width, height: dim.height }}
      priority
    />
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
