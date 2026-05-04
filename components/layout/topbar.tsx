"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Search, Settings, Sparkles, UserCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { PlanBadge } from "@/components/ui/badge";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { navItems, accentClasses } from "./nav-config";
import { cn } from "@/lib/utils";

const titleByPath: Record<string, { title: string; subtitle?: string }> = {
  "/": { title: "Hoş geldin", subtitle: "Bugün bebek bakımı için yanındayız." },
  "/dashboard": {
    title: "Dashboard",
    subtitle: "Bebeğinin uyku, beslenme ve gelişim özeti.",
  },
  "/social": {
    title: "Sosyal Medya Yönetimi",
    subtitle: "İçerik takvimi ve etkileşim takibi.",
  },
  "/community": {
    title: "Topluluk Portalı",
    subtitle: "Ebeveyn topluluğu ve uzman içerikleri.",
  },
  "/admin": {
    title: "Admin Panel",
    subtitle: "Kullanıcı, içerik ve abonelik yönetimi.",
  },
  "/upgrade": {
    title: "Premium",
    subtitle: "Tüm özellikleri Premium ile aç.",
  },
};

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAppStore((s) => s.user);
  const hydrated = useHydrated();
  const logout = useAppStore((s) => s.logout);

  const meta = titleByPath[pathname] ?? { title: "BebeRehber" };

  function handleLogout() {
    logout();
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-ink/5 bg-cashmere/85 backdrop-blur">
      <div className="flex h-16 items-center gap-3 px-4 md:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Menüyü aç/kapat"
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ink/70 hover:bg-ink/5 hover:text-ink lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>

        <div className="lg:hidden">
          <Logo size="sm" />
        </div>

        <div className="hidden flex-col leading-tight lg:flex">
          <h1 className="font-heading text-lg font-semibold text-ink">
            {meta.title}
          </h1>
          {meta.subtitle && (
            <p className="text-xs text-ink/55">{meta.subtitle}</p>
          )}
        </div>

        <div className="ml-auto flex items-center gap-2">
          {hydrated && user && (
            <button
              type="button"
              aria-label="Ara"
              className="hidden h-9 items-center gap-2 rounded-md border border-ink/10 bg-cashmere px-3 text-xs text-ink/55 transition hover:border-sage/40 hover:text-ink md:inline-flex"
            >
              <Search className="h-3.5 w-3.5" aria-hidden />
              Ara
            </button>
          )}

          {hydrated && user && (
            <button
              type="button"
              aria-label="Bildirimler"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-md text-ink/70 hover:bg-ink/5 hover:text-ink"
            >
              <Bell className="h-4 w-4" aria-hidden />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-peach" />
            </button>
          )}

          {hydrated && !user && (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-md px-3 text-sm font-medium text-ink/75 transition hover:bg-ink/[0.04] hover:text-ink"
              >
                Giriş yap
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-md bg-sage px-3 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
              >
                Kaydol
              </Link>
            </div>
          )}

          {hydrated && user && (
            <UserMenu
              name={user.name}
              email={user.email}
              plan={user.plan}
              role={user.role}
              onLogout={handleLogout}
            />
          )}
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobil navigasyon"
          className="border-t border-ink/5 bg-cashmere px-4 py-3 lg:hidden"
        >
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const accent = accentClasses[item.accent];
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm",
                      active
                        ? "bg-ink/[0.04] font-medium text-ink"
                        : "text-ink/70 hover:bg-ink/[0.03]"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-md",
                        accent.bgSoft
                      )}
                    >
                      <Icon className={cn("h-4 w-4", accent.text)} aria-hidden />
                    </span>
                    {item.short}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}

interface UserMenuProps {
  name: string;
  email: string;
  plan: "free" | "premium";
  role: "user" | "admin";
  onLogout: () => void;
}

function UserMenu({ name, email, plan, role, onLogout }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="ml-1 flex items-center gap-2 rounded-full border border-ink/10 bg-cashmere px-2 py-1 pl-1 transition hover:border-sage/30"
      >
        <span
          className="flex h-7 w-7 items-center justify-center rounded-full bg-sage text-xs font-semibold text-cashmere"
          aria-hidden
        >
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden text-xs font-medium text-ink/80 sm:inline">
          {name.split(" ")[0]}
        </span>
        <PlanBadge plan={plan} className="ml-1" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 overflow-hidden rounded-md border border-ink/5 bg-cashmere shadow-lift"
        >
          <div className="border-b border-ink/5 px-4 py-3">
            <p className="font-heading text-sm font-semibold text-ink">{name}</p>
            <p className="truncate text-xs text-ink/55">{email}</p>
            {role === "admin" && (
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-sage">
                Yönetici
              </p>
            )}
          </div>
          <div className="py-1">
            <MenuItem icon={UserCircle} label="Profilim" />
            <MenuItem icon={Settings} label="Ayarlar" />
            {plan === "free" && (
              <Link
                href="/upgrade"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-4 py-2 text-sm text-ink/80 transition hover:bg-sun/30"
              >
                <Sparkles className="h-4 w-4 text-ink/60" aria-hidden />
                Premium'a yükselt
              </Link>
            )}
          </div>
          <div className="border-t border-ink/5 py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="flex w-full items-center gap-3 px-4 py-2 text-sm text-ink/80 transition hover:bg-ink/[0.04]"
            >
              <LogOut className="h-4 w-4 text-ink/60" aria-hidden />
              Çıkış yap
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
}: {
  icon: typeof UserCircle;
  label: string;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      className="flex w-full items-center gap-3 px-4 py-2 text-sm text-ink/80 transition hover:bg-ink/[0.04]"
    >
      <Icon className="h-4 w-4 text-ink/60" aria-hidden />
      {label}
    </button>
  );
}
