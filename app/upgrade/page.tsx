"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { upgradeToPremium } from "@/lib/auth";
import { listBabies } from "@/lib/api-babies";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { getSafeInternalPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

const FREE_FEATURES = [
  "Günlük uyku, beslenme ve bez kayıtları",
  "Temel gelişim notları",
  "Aşı ve randevu hatırlatıcıları",
  "30 saniye video, en fazla 3 albüm",
];

const PREMIUM_FEATURES = [
  "Sınırsız veri geçmişi",
  "Detaylı grafik ve analiz",
  "Topluluk portalı + uzman içerikleri",
  "Aile paylaşımı (çoklu ebeveyn)",
  "Sınırsız albüm + timeline + bulut yedekleme",
  "Reklamsız deneyim",
];

export default function UpgradePage() {
  const router = useRouter();
  const params = useSearchParams();
  const user = useAppStore((s) => s.user);
  const token = useAppStore((s) => s.token);
  const setUser = useAppStore((s) => s.setUser);
  const setBabies = useAppStore((s) => s.setBabies);
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const [upgrading, setUpgrading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isPremium = user?.plan === "premium";
  const returnTo = getSafeInternalPath(params.get("from"), "/dashboard");

  async function handleUpgrade() {
    if (!user || !token) return;
    setUpgrading(true);
    setError(null);
    try {
      const updated = await upgradeToPremium(token);
      setUser(updated);
      try {
        const babies = await listBabies(token);
        setBabies(babies);
      } catch {
        // bebek listesi tazelenemese bile yükseltme başarılı kabul edilir
      }
      setDone(true);
      router.replace(returnTo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yükseltme başarısız oldu.");
    } finally {
      setUpgrading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-ink/60 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Ana sayfa
      </Link>

      <section className="overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sun/30 via-cashmere to-peach/25 p-8 shadow-soft md:p-12">
        <Badge variant="sun" className="mb-3">
          <Sparkles className="h-3 w-3" aria-hidden /> Premium
        </Badge>
        <h1 className="font-heading text-3xl font-bold text-balance text-ink md:text-4xl">
          Premium'a geç, bebeğinin tüm hikâyesini sakla.
        </h1>
        <p className="mt-3 max-w-xl text-sm text-ink/70 md:text-base">
          Sınırsız geçmiş, derin analiz, topluluk desteği ve aile paylaşımı —
          ebeveynliğin yumuşak rehberi cebinde.
        </p>

        <div className="mt-6 inline-flex rounded-md border border-ink/10 bg-cashmere p-1">
          <BillingTab
            active={billing === "monthly"}
            onClick={() => setBilling("monthly")}
            label="Aylık"
          />
          <BillingTab
            active={billing === "yearly"}
            onClick={() => setBilling("yearly")}
            label="Yıllık"
            saving="2 ay bedava"
          />
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <PlanCard
          tone="muted"
          name="Free"
          price="₺0"
          period="/ ay"
          features={FREE_FEATURES}
          cta={
            <button
              type="button"
              disabled
              className="inline-flex h-10 w-full items-center justify-center rounded-md border border-ink/10 bg-cashmere text-sm font-medium text-ink/55"
            >
              Mevcut plan
            </button>
          }
          current={!isPremium}
        />
        <PlanCard
          tone="premium"
          name="Premium"
          price={billing === "monthly" ? "₺79" : "₺699"}
          period={billing === "monthly" ? "/ ay" : "/ yıl"}
          features={PREMIUM_FEATURES}
          highlight
          cta={
            isPremium || done ? (
              <Link
                href="/dashboard"
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-sage text-sm font-medium text-cashmere shadow-soft hover:bg-sage/90"
              >
                <Check className="h-4 w-4" aria-hidden />
                Premium aktif
              </Link>
            ) : (
              <button
                type="button"
                onClick={handleUpgrade}
                disabled={upgrading || !user}
                className={cn(
                  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-sage text-sm font-medium text-cashmere shadow-soft transition",
                  upgrading ? "opacity-80" : "hover:bg-sage/90",
                  !user && "opacity-60"
                )}
              >
                <Sparkles className="h-4 w-4" aria-hidden />
                {upgrading ? "Yükseltiliyor..." : "Premium'a geç"}
              </button>
            )
          }
          current={isPremium}
        />
      </section>

      {error && (
        <p className="rounded-md border border-peach/40 bg-peach/15 px-4 py-3 text-center text-sm text-ink/80 shadow-soft">
          {error}
        </p>
      )}

      {!user && (
        <p className="rounded-md border border-ink/10 bg-cashmere px-4 py-3 text-center text-sm text-ink/65 shadow-soft">
          Premium'a geçmek için önce{" "}
          <Link href="/login" className="font-medium text-sage hover:underline">
            giriş yap
          </Link>
          .
        </p>
      )}
    </div>
  );
}

function BillingTab({
  active,
  onClick,
  label,
  saving,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  saving?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-xs font-medium transition",
        active
          ? "bg-sage text-cashmere shadow-sm"
          : "text-ink/65 hover:text-ink"
      )}
    >
      {label}
      {saving && (
        <span
          className={cn(
            "rounded-md px-1.5 py-0.5 text-[10px] font-semibold",
            active ? "bg-cashmere/20 text-cashmere" : "bg-sun/60 text-ink"
          )}
        >
          {saving}
        </span>
      )}
    </button>
  );
}

function PlanCard({
  tone,
  name,
  price,
  period,
  features,
  cta,
  highlight,
  current,
}: {
  tone: "muted" | "premium";
  name: string;
  price: string;
  period: string;
  features: string[];
  cta: React.ReactNode;
  highlight?: boolean;
  current?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-col gap-4 rounded-xl border bg-cashmere p-6 shadow-soft",
        highlight ? "border-sage/30" : "border-ink/5"
      )}
    >
      {highlight && (
        <div className="pointer-events-none absolute -top-3 right-6">
          <PlanBadge plan="premium" className="shadow-sm" />
        </div>
      )}
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-heading text-lg font-semibold text-ink">{name}</h3>
          {current && <Badge variant="default">Sende aktif</Badge>}
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="font-heading text-3xl font-bold text-ink">
            {price}
          </span>
          <span className="text-sm text-ink/55">{period}</span>
        </div>
      </div>

      <ul className="space-y-2">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-start gap-2 text-sm text-ink/75"
          >
            <span
              className={cn(
                "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                tone === "premium" ? "bg-sage/15 text-sage" : "bg-ink/[0.06] text-ink/50"
              )}
            >
              <Check className="h-3 w-3" aria-hidden />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-2">{cta}</div>
    </div>
  );
}
