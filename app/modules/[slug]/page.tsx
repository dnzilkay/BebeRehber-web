"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft, ArrowRight, Check, LogIn, ShieldAlert, Sparkles } from "lucide-react";
import { Badge, PlanBadge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { getModule } from "@/lib/modules-content";
import { accentClasses } from "@/components/layout/nav-config";
import { ModuleMockup } from "@/components/modules/module-mockup";
import { cn } from "@/lib/utils";

export default function ModulePreviewPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const hydrated = useHydrated();

  const slug = params?.slug;
  const mod = slug ? getModule(slug) : null;

  // Hydrate olur olmaz, eğer kullanıcı zaten yetkiliyse gerçek modüle yönlendir.
  useEffect(() => {
    if (!hydrated || !mod || !user) return;
    if (mod.requires === "admin" && user.role !== "admin") return;
    if (mod.requires === "premium" && user.plan !== "premium" && user.role !== "admin") {
      return;
    }
    router.replace(mod.realHref);
  }, [hydrated, mod, user, router]);

  if (!mod) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 pt-12 text-center">
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          Bu modül bulunamadı.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Ana sayfaya dön
        </Link>
      </div>
    );
  }

  const accent = accentClasses[mod.accent];
  const isLoggedIn = !!user;
  const planLabel = mod.requires === "free"
    ? "Free pakette"
    : mod.requires === "premium"
      ? "Premium gerekli"
      : "Sadece admin";

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/65 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Tüm modüller
      </Link>

      <section
        className={cn(
          "relative overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br p-8 shadow-soft md:p-10",
          accent.gradient,
          "from-cashmere"
        )}
      >
        <div className="relative max-w-3xl">
          <div className="mb-4 flex items-center gap-2">
            <Badge variant="default">{planLabel}</Badge>
            {mod.requires === "premium" && <PlanBadge plan="premium" />}
          </div>
          <h1 className="font-heading text-3xl font-bold leading-tight text-balance text-ink md:text-4xl">
            {mod.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink/70 md:text-lg">
            {mod.tagline}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/75">
            {mod.description}
          </p>
        </div>
      </section>

      <section aria-label="Önizleme">
        <h2 className="mb-3 font-heading text-lg font-semibold text-ink">
          Kısa önizleme
        </h2>
        <ModuleMockup slug={mod.slug} />
        <p className="mt-2 text-[11px] text-ink/50">
          Yukarıdaki görsel temsilidir; gerçek veriler hesabına bağlıdır.
        </p>
      </section>

      <section>
        <h2 className="mb-3 font-heading text-lg font-semibold text-ink">
          Bu modülde neler var?
        </h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {mod.features.map((f) => (
            <li key={f.title}>
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md",
                        accent.bgSoft
                      )}
                    >
                      <Check className={cn("h-3.5 w-3.5", accent.text)} aria-hidden />
                    </span>
                    <div>
                      <CardTitle className="text-base">{f.title}</CardTitle>
                      <CardDescription className="mt-1">{f.body}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft md:p-8">
        {hydrated && !isLoggedIn && (
          <AnonymousCta slug={mod.slug} requires={mod.requires} accent={mod.accent} />
        )}
        {hydrated && isLoggedIn && (
          <LoggedInCta mod={mod} userPlan={user!.plan} userRole={user!.role} />
        )}
        {!hydrated && (
          <p className="text-sm text-ink/55">Hazırlanıyor…</p>
        )}
      </section>
    </article>
  );
}

function AnonymousCta({
  slug,
  requires,
  accent,
}: {
  slug: string;
  requires: "free" | "premium" | "admin";
  accent: "sage" | "peach" | "serene" | "sun";
}) {
  const a = accentClasses[accent];
  // Rehber tek public modül — login bile gerekmez
  if (slug === "guides") {
    return (
      <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">
            Rehber yazılarını giriş yapmadan okuyabilirsin.
          </p>
          <p className="mt-0.5 text-xs text-ink/65">
            Tüm kategoriler, ücretsiz ve hesap gerektirmez.
          </p>
        </div>
        <Link
          href="/guides"
          className={cn(
            "inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold text-cashmere shadow-soft transition",
            a.bg,
            "hover:opacity-90"
          )}
        >
          Rehbere git <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-sm font-semibold text-ink">
          {requires === "admin"
            ? "Bu modülü kullanmak için BebeRehber yöneticisi olmalısın."
            : "Bu modülü kullanmaya başlamak için bir hesap yeterli."}
        </p>
        <p className="mt-0.5 text-xs text-ink/65">
          {requires === "premium"
            ? "Hesap oluşturduktan sonra Premium'a yükselerek bu modüle eriş."
            : requires === "admin"
              ? "Yönetici hesabıyla giriş yapınca otomatik olarak yönlendirilirsin."
              : "Ücretsiz hesapla anında başlayabilirsin."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link
          href="/register"
          className="inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90"
        >
          <Sparkles className="h-4 w-4" aria-hidden /> Hemen kaydol
        </Link>
        <Link
          href={`/login?redirect=${encodeURIComponent(`/modules/${slug}`)}`}
          className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink/80 transition hover:border-sage/40 hover:text-ink"
        >
          <LogIn className="h-4 w-4" aria-hidden /> Giriş yap
        </Link>
      </div>
    </div>
  );
}

function LoggedInCta({
  mod,
  userPlan,
  userRole,
}: {
  mod: { realHref: string; requires: "free" | "premium" | "admin"; short: string };
  userPlan: "free" | "premium";
  userRole: "user" | "admin";
}) {
  // Premium gerekli, kullanıcı Free → upsell
  if (mod.requires === "premium" && userPlan !== "premium" && userRole !== "admin") {
    return (
      <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-ink">
            Bu modül Premium pakette yer alır.
          </p>
          <p className="mt-0.5 text-xs text-ink/65">
            Premium ile sınırsız geçmiş, detaylı analiz ve topluluk açılır.
          </p>
        </div>
        <Link
          href="/upgrade"
          className="inline-flex items-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-cashmere transition hover:bg-ink/85"
        >
          <Sparkles className="h-4 w-4" aria-hidden /> Premium'a geç
        </Link>
      </div>
    );
  }

  // Admin gerekli, kullanıcı admin değil → erişim yok
  if (mod.requires === "admin" && userRole !== "admin") {
    return (
      <div className="flex items-start gap-3 rounded-md border border-peach/40 bg-peach/15 px-4 py-3">
        <ShieldAlert className="h-5 w-5 shrink-0 text-ink/70" aria-hidden />
        <div>
          <p className="text-sm font-semibold text-ink">
            Bu modül yalnızca BebeRehber yöneticilerine açıktır.
          </p>
          <p className="mt-0.5 text-xs text-ink/65">
            Hesabın bu modüle erişim için yetkili değil.
          </p>
        </div>
      </div>
    );
  }

  // Yetkili kullanıcı — gerçek modüle git
  return (
    <div className="flex flex-col items-start gap-3 md:flex-row md:items-center md:justify-between">
      <p className="text-sm text-ink/75">Hazırsan modüle gidelim.</p>
      <Link
        href={mod.realHref}
        className="inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90"
      >
        {mod.short}'a git <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </div>
  );
}
