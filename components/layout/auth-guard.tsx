"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, Sparkles, ShieldAlert } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { evaluateAccess } from "@/lib/access";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const hydrated = useHydrated();

  const result = evaluateAccess(pathname, user);

  useEffect(() => {
    if (!hydrated) return;
    if (result.kind === "redirect") {
      router.replace(result.to);
    }
  }, [hydrated, result, router]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-2 w-24 overflow-hidden rounded-full bg-ink/5">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-sage/60" />
        </div>
      </div>
    );
  }

  if (result.kind === "redirect") {
    return null;
  }

  if (result.kind === "paywall") {
    return <PaywallScreen pathname={pathname} />;
  }

  if (result.kind === "forbidden") {
    return <ForbiddenScreen />;
  }

  return <>{children}</>;
}

function PaywallScreen({ pathname }: { pathname: string }) {
  return (
    <div className="mx-auto max-w-2xl pt-12">
      <div className="overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sun/40 via-cashmere to-peach/30 p-8 shadow-soft md:p-12">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-sun/60 px-2.5 py-1 text-xs font-semibold text-ink">
          <Sparkles className="h-3 w-3" aria-hidden /> Premium gerekli
        </span>
        <h2 className="mt-4 font-heading text-2xl font-semibold text-balance text-ink md:text-3xl">
          Bu modüle erişmek için Premium'a geç.
        </h2>
        <p className="mt-2 max-w-lg text-sm text-ink/70">
          Sınırsız geçmiş, detaylı grafik ve analizler, topluluk portalı ve
          aile paylaşımı Premium pakette yer alır.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/upgrade?from=${encodeURIComponent(pathname)}`}
            className="inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Premium'a yükselt
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-ink/[0.03]"
          >
            Ana sayfaya dön
          </Link>
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <FeatureRow text="Sınırsız uyku ve beslenme geçmişi" />
          <FeatureRow text="Detaylı grafikler ve analiz" />
          <FeatureRow text="Topluluk portalına erişim" />
          <FeatureRow text="Aile paylaşımı (çoklu ebeveyn)" />
        </div>
      </div>
    </div>
  );
}

function FeatureRow({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 text-sm text-ink/75">
      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
      {text}
    </div>
  );
}

function ForbiddenScreen() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center pt-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-md bg-peach/40">
        <ShieldAlert className="h-8 w-8 text-ink" aria-hidden />
      </span>
      <h2 className="mt-4 font-heading text-2xl font-semibold text-ink">
        Bu sayfaya erişim yok
      </h2>
      <p className="mt-2 text-sm text-ink/65">
        Bu modül yalnızca BebeRehber yöneticileri içindir. Yanlışlıkla
        geldiyseniz ana sayfaya dönebilirsiniz.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink hover:bg-ink/[0.03]"
      >
        <Lock className="h-4 w-4" aria-hidden />
        Ana sayfaya dön
      </Link>
    </div>
  );
}
