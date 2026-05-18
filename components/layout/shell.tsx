"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { AuthGuard } from "./auth-guard";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

const AUTH_ROUTES = ["/login", "/register"];

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const user = useAppStore((s) => s.user);
  const hydrated = useHydrated();

  if (isAuthRoute(pathname)) {
    return <AuthGuard>{children}</AuthGuard>;
  }

  // Anonim ziyaretçide sidebar boşa yer kaplamasın — Topbar zaten Giriş/Kaydol
  // butonlarını gösteriyor. Login olunca sidebar geri gelir.
  const showSidebar = hydrated && !!user;

  return (
    <div className="min-h-screen">
      {showSidebar && <Sidebar />}
      <div className={showSidebar ? "lg:pl-64" : ""}>
        <Topbar />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 lg:px-8 lg:py-8">
          <AuthGuard>{children}</AuthGuard>
        </main>
      </div>
    </div>
  );
}
