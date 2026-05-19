"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Crown,
  Droplets,
  Loader2,
  Moon,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { BarChart } from "@/components/charts/bar-chart";
import { CareQuickAdd } from "@/components/care/care-quick-add";
import { deleteCareLog } from "@/lib/api-care-logs";
import { MilestonesCard } from "@/components/milestones/milestones-card";
import { RemindersCard } from "@/components/reminders/reminders-card";
import { SuggestionsCard } from "@/components/suggestions/suggestions-card";
import { babyAge, babyInitial } from "@/components/baby/baby-utils";
import { useAppStore, useActiveBaby } from "@/lib/store";
import { useBabies } from "@/lib/use-babies";
import { useCareData } from "@/lib/use-care-data";
import { useIsEffectivelyPremium } from "@/lib/use-effective-plan";
import { actorLabel } from "@/lib/actor";
import { aggregateByDay } from "@/lib/care-aggregations";

export default function DashboardPage() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const babies = useAppStore((s) => s.babies);
  const activeBaby = useActiveBaby();
  const { loading: babiesLoading } = useBabies();
  // Aktif bebek bağlamında etkili Premium (owner Premium ise co-parent de Premium görür)
  const isPremium = useIsEffectivelyPremium();
  const [rangeDays, setRangeDays] = useState<7 | 30>(7);
  const effectiveDays = isPremium ? rangeDays : 7;
  const { logs, summary, loading: careLoading, reload } = useCareData(
    activeBaby?.id ?? null,
    effectiveDays
  );

  useEffect(() => {
    if (babies !== null && babies.length === 0) {
      router.replace("/onboarding?next=/dashboard");
    }
  }, [babies, router]);

  if (babiesLoading || babies === null) {
    return <DashboardSkeleton />;
  }

  if (babies.length === 0 || !activeBaby) {
    return <DashboardSkeleton />;
  }

  const age = babyAge(activeBaby);
  const daily = aggregateByDay(logs, effectiveDays);
  const totalSleep = daily.reduce((s, d) => s + d.sleepHours, 0);
  const totalFeedingMl = daily.reduce((s, d) => s + d.feedingMl, 0);
  const avgSleepHours = totalSleep / effectiveDays;
  const avgFeedingPerDay =
    daily.reduce((s, d) => s + d.feedingCount, 0) / effectiveDays;
  const rangeLabel = effectiveDays === 7 ? "son 7 gün" : "son 30 gün";

  const todaySleepMin = summary?.sleepMinutes ?? 0;
  const todayFeedings = summary?.feedingCount ?? 0;
  const todayDiapers = summary?.diaperCount ?? 0;

  const isEmpty = logs.length === 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-md bg-peach/40 font-heading text-lg font-semibold text-ink">
            {babyInitial(activeBaby.name)}
          </span>
          <div>
            <h1 className="font-heading text-2xl font-semibold text-ink">
              {activeBaby.name}
            </h1>
            <p className="text-sm text-ink/60">
              {age.label} · doğum:{" "}
              {new Date(activeBaby.birthDate).toLocaleDateString("tr-TR")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {user && <PlanBadge plan={user.plan} />}
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-cashmere px-3 py-1.5 text-xs font-medium text-ink/70 transition hover:border-sage/40 hover:text-ink"
          >
            <Plus className="h-3 w-3" aria-hidden /> Bebek ekle
          </Link>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Hızlı kayıt</CardTitle>
          <CardDescription>
            Bugünün uyku, beslenme ve bez değişimini saniyeler içinde ekle.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CareQuickAdd
            babyId={activeBaby.id}
            onAdded={reload}
            recentLogs={logs}
          />
        </CardContent>
      </Card>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard
          icon={Moon}
          tone="sage"
          label="Bugün uyku"
          value={`${(todaySleepMin / 60).toFixed(1)} sa`}
          trend={`${todaySleepMin} dk`}
        />
        <StatCard
          icon={Droplets}
          tone="peach"
          label="Bugün besleme"
          value={`${todayFeedings} kez`}
          trend={
            summary && summary.feedingTotalMl > 0
              ? `${summary.feedingTotalMl} ml`
              : "—"
          }
        />
        <StatCard
          icon={Sparkles}
          tone="serene"
          label="Bugün bez"
          value={`${todayDiapers} kez`}
        />
        <StatCard
          icon={Activity}
          tone="sun"
          label={`${effectiveDays} gün ortalama`}
          value={`${avgSleepHours.toFixed(1)} sa`}
          trend={`${avgFeedingPerDay.toFixed(1)} besleme / gün`}
        />
      </section>

      <RangeSelector
        isPremium={isPremium}
        value={rangeDays}
        onChange={setRangeDays}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Uyku — {rangeLabel}</CardTitle>
                <CardDescription>
                  Toplam {totalSleep.toFixed(1)} saat
                </CardDescription>
              </div>
              <Badge variant="default">
                <TrendingUp className="h-3 w-3" aria-hidden />{" "}
                {avgSleepHours >= 12 ? "Sağlıklı" : "Takipte"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isEmpty ? (
              <EmptyChart label="Henüz uyku kaydın yok" />
            ) : (
              <BarChart
                data={daily.map((d, i) => ({
                  label: chartLabel(d, i, effectiveDays),
                  value: Math.round(d.sleepHours * 10) / 10,
                  tone: "sage",
                }))}
                unit=" sa"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Beslenme — {rangeLabel}</CardTitle>
                <CardDescription>
                  Toplam {totalFeedingMl.toLocaleString("tr-TR")} ml
                </CardDescription>
              </div>
              <Badge variant="peach">
                <Activity className="h-3 w-3" aria-hidden /> Aktif
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            {isEmpty ? (
              <EmptyChart label="Henüz besleme kaydın yok" />
            ) : (
              <BarChart
                data={daily.map((d, i) => ({
                  label: chartLabel(d, i, effectiveDays),
                  value: d.feedingCount,
                  tone: "peach",
                }))}
                unit=" kez"
              />
            )}
          </CardContent>
        </Card>
      </section>

      <SuggestionsCard babyId={activeBaby.id} />

      <MilestonesCard baby={activeBaby} />

      <RemindersCard babyId={activeBaby.id} />

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Son kayıtlar</CardTitle>
              <CardDescription>
                {rangeLabel.charAt(0).toUpperCase() + rangeLabel.slice(1)}{" "}
                içindeki tüm bakım girişleri ({logs.length} kayıt)
              </CardDescription>
            </div>
            {careLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-ink/40" aria-hidden />
            )}
          </div>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-8 text-center text-sm text-ink/55">
              Henüz kayıt yok. Yukarıdan ilk kaydını ekle.
            </p>
          ) : (
            <ul className="space-y-2">
              {logs.slice(0, 8).map((log) => (
                <LogRow
                  key={log.id}
                  log={log}
                  babyId={activeBaby.id}
                  onDeleted={reload}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LogRow({
  log,
  babyId,
  onDeleted,
}: {
  log: import("@/lib/api-care-logs").CareLog;
  babyId: string;
  onDeleted: () => void;
}) {
  const token = useAppStore((s) => s.token);
  const meta = describeLog(log);
  const author = actorLabel(log.createdBy);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!token) return;
    if (!confirm(`${meta.title} kaydı silinsin mi?`)) return;
    setDeleting(true);
    try {
      await deleteCareLog(token, babyId, log.id);
      onDeleted();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li className="group flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-md ${meta.tone}`}
      >
        <meta.Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink">{meta.title}</p>
        <p className="text-xs text-ink/55">
          {new Date(log.startedAt).toLocaleString("tr-TR", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
          })}
          {author && <span className="text-ink/40"> · {author}</span>}
        </p>
      </div>
      {meta.detail && (
        <Badge variant="muted" className="shrink-0">
          {meta.detail}
        </Badge>
      )}
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        aria-label={`${meta.title} kaydını sil`}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink/40 opacity-0 transition hover:bg-peach/30 hover:text-ink group-hover:opacity-100 disabled:opacity-30 md:focus:opacity-100"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
        )}
      </button>
    </li>
  );
}

function describeLog(log: import("@/lib/api-care-logs").CareLog) {
  if (log.kind === "sleep") {
    const minutes = log.endedAt
      ? Math.round(
          (new Date(log.endedAt).getTime() - new Date(log.startedAt).getTime()) /
            60000
        )
      : 0;
    return {
      Icon: Moon,
      tone: "bg-sage/15 text-sage",
      title: "Uyku",
      detail: minutes
        ? `${Math.floor(minutes / 60)} sa ${minutes % 60} dk`
        : null,
    };
  }
  if (log.kind === "feeding") {
    return {
      Icon: Droplets,
      tone: "bg-peach/40 text-ink",
      title: "Besleme",
      detail: log.amountMl ? `${log.amountMl} ml` : null,
    };
  }
  return {
    Icon: Sparkles,
    tone: "bg-serene/30 text-ink",
    title: "Bez değişimi",
    detail: log.diaperType
      ? log.diaperType === "pee"
        ? "Çiş"
        : log.diaperType === "poop"
          ? "Kaka"
          : "İkisi"
      : null,
  };
}

function RangeSelector({
  isPremium,
  value,
  onChange,
}: {
  isPremium: boolean;
  value: 7 | 30;
  onChange: (v: 7 | 30) => void;
}) {
  if (!isPremium) {
    return (
      <div className="flex flex-col gap-3 rounded-md border border-sun/40 bg-sun/15 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-sun/60 text-ink">
            <Crown className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">
              Premium ile 30 günlük detaylı analiz
            </p>
            <p className="text-xs text-ink/65">
              Free pakette son 7 günü görürsün. Daha uzun dönem grafik ve
              ortalamalar için Premium'a geç.
            </p>
          </div>
        </div>
        <Link
          href="/upgrade"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-cashmere transition hover:bg-ink/85"
        >
          Premium'a geç
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end gap-2">
      <span className="text-xs font-medium uppercase tracking-wider text-ink/50">
        Analiz aralığı
      </span>
      <div
        role="group"
        aria-label="Analiz aralığı seçimi"
        className="inline-flex rounded-md border border-ink/15 bg-cashmere p-0.5"
      >
        {([7, 30] as const).map((d) => {
          const active = value === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => onChange(d)}
              className={`rounded-[5px] px-3 py-1 text-xs font-medium transition ${
                active
                  ? "bg-ink text-cashmere"
                  : "text-ink/65 hover:text-ink"
              }`}
              aria-pressed={active}
            >
              {d === 7 ? "Hafta" : "Ay"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function chartLabel(
  d: { label: string; date: string },
  index: number,
  days: number
): string {
  if (days <= 7) return d.label;
  // 30 gün için her 5. günde tarih, gerisi boş (chart kalabalığı azalır)
  if (index % 5 !== 0 && index !== days - 1) return " ".repeat(index);
  const dt = new Date(d.date);
  return `${dt.getDate()}/${dt.getMonth() + 1}`;
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-ink/10 text-sm text-ink/45">
      {label}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-6xl items-center justify-center gap-3 text-ink/55">
      <Loader2 className="h-5 w-5 animate-spin text-sage" aria-hidden />
      <span className="text-sm">Bebeğin bilgileri yükleniyor...</span>
    </div>
  );
}

function StatCard({
  icon: Icon,
  tone,
  label,
  value,
  trend,
}: {
  icon: typeof Moon;
  tone: "sage" | "peach" | "serene" | "sun";
  label: string;
  value: string;
  trend?: string;
}) {
  const tones = {
    sage: "bg-sage/15 text-sage",
    peach: "bg-peach/40 text-ink",
    serene: "bg-serene/30 text-ink",
    sun: "bg-sun/50 text-ink",
  } as const;

  return (
    <Card>
      <CardContent className="flex items-center gap-3 px-5 pb-5 pt-5">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-md ${tones[tone]}`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
            {label}
          </p>
          <p className="font-heading text-xl font-semibold text-ink">{value}</p>
          {trend && (
            <p className="text-[11px] font-medium text-ink/55">{trend}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
