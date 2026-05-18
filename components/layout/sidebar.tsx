"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { BabySwitcher } from "@/components/baby/baby-switcher";
import { useAppStore } from "@/lib/store";
import { useBabies } from "@/lib/use-babies";
import { accentClasses, visibleNavItems } from "./nav-config";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const babies = useAppStore((s) => s.babies);
  const activeBabyId = useAppStore((s) => s.activeBabyId);
  useBabies();

  const showPremiumCard = user && user.plan === "free";
  const showBabySection = !!user;
  const items = visibleNavItems(user);

  return (
    <aside
      className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:flex-col lg:border-r lg:border-ink/5 lg:bg-cashmere"
      aria-label="Ana navigasyon"
    >
      <div className="px-6 py-6">
        <Logo size="md" />
      </div>

      {showBabySection && (
        <div className="px-3 pb-4">
          <BabySwitcher babies={babies ?? []} activeBabyId={activeBabyId} />
        </div>
      )}

      <nav className="flex-1 px-3 pb-6">
        {items.length > 0 && (
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-ink/40">
            Modüller
          </p>
        )}
        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const accent = accentClasses[item.accent];

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-ink/[0.04] text-ink"
                      : "text-ink/70 hover:bg-ink/[0.03] hover:text-ink"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-md transition",
                      active ? accent.bgSoft : "bg-ink/[0.04]"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        active ? accent.text : "text-ink/60"
                      )}
                      aria-hidden
                    />
                  </span>
                  <span className="flex-1">{item.short}</span>
                  {item.requires === "premium" && (
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full bg-sun",
                        !active && "opacity-60"
                      )}
                      aria-hidden
                      title="Premium modül"
                    />
                  )}
                  {active && (
                    <span
                      className={cn(
                        "absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r-full",
                        accent.bg
                      )}
                      aria-hidden
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {showPremiumCard && (
        <div className="border-t border-ink/5 p-4">
          <Link
            href="/upgrade"
            className="block rounded-lg bg-gradient-to-br from-sun/40 to-peach/20 p-4 transition hover:shadow-soft"
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-sun/60">
                <Sparkles className="h-3.5 w-3.5 text-ink" aria-hidden />
              </span>
              <p className="font-heading text-sm font-semibold text-ink">
                Premium'a geç
              </p>
            </div>
            <p className="text-xs leading-relaxed text-ink/70">
              Sınırsız geçmiş, detaylı analiz ve topluluk erişimi.
            </p>
          </Link>
        </div>
      )}
    </aside>
  );
}
