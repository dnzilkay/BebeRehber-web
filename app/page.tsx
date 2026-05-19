"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  BabyIcon,
  BookOpenText,
  Clock,
  Compass,
  Crown,
  Droplets,
  Heart,
  LayoutDashboard,
  LogIn,
  Moon,
  Plus,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Users as UsersIcon,
} from "lucide-react";
import { accentClasses } from "@/components/layout/nav-config";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { CareQuickAdd } from "@/components/care/care-quick-add";
import { BarChart } from "@/components/charts/bar-chart";
import { useAppStore, useActiveBaby, type User } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";
import { useBabies } from "@/lib/use-babies";
import { useCareData } from "@/lib/use-care-data";
import { useAdminStats, useAdminUsers } from "@/lib/use-admin";
import { listReminders, type Reminder } from "@/lib/api-reminders";
import { listMilestones, type Milestone } from "@/lib/api-milestones";
import { aggregateByDay } from "@/lib/care-aggregations";
import { babyAge, babyInitial } from "@/components/baby/baby-utils";
import { MODULE_LIST } from "@/lib/modules-content";
import { useEffectivePlan } from "@/lib/use-effective-plan";
import { actorLabel } from "@/lib/actor";
import { cn } from "@/lib/utils";

export default function Home() {
  const user = useAppStore((s) => s.user);
  const hydrated = useHydrated();
  // Aktif bebek owner'ı Premium ise Free co-parent da PremiumHome görür
  const effectivePlan = useEffectivePlan();

  if (!hydrated) {
    return (
      <div className="mx-auto flex min-h-[40vh] max-w-6xl items-center justify-center">
        <div className="h-2 w-24 overflow-hidden rounded-full bg-ink/5">
          <div className="h-full w-1/3 animate-pulse rounded-full bg-sage/60" />
        </div>
      </div>
    );
  }

  if (!user) return <AnonymousHome />;
  if (user.role === "admin") return <AdminHome user={user} />;
  if (effectivePlan === "premium") return <PremiumHome user={user} />;
  return <FreeHome user={user} />;
}

// ============================================================================
// Anonymous
// ============================================================================

function AnonymousHome() {
  return (
    <div className="mx-auto max-w-6xl space-y-12">
      <section className="relative overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 via-cashmere to-peach/20 p-8 shadow-soft md:p-12">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-2xl">
          <Badge variant="default" className="mb-4">
            <Heart className="h-3 w-3" aria-hidden /> Ebeveynliğin dijital rehberi
          </Badge>
          <h1 className="font-heading text-4xl font-bold leading-tight text-balance text-ink md:text-5xl">
            Bebeğinin gelişimini tek bir{" "}
            <span className="text-sage">yumuşak</span> akışta takip et.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/70 md:text-lg">
            Uyku, beslenme ve gelişim verileri; aile paylaşımı; topluluk
            desteği — hepsi tek uygulamada.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Ücretsiz kaydol
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink transition hover:border-sage/50 hover:bg-sage/5"
            >
              <LogIn className="h-4 w-4" aria-hidden /> Giriş yap
            </Link>
            <Link
              href="/modules/guides"
              className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink transition hover:border-sage/50 hover:bg-sage/5"
            >
              Rehbere göz at
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Kısa tanıtım" className="grid gap-4 md:grid-cols-3">
        <ValueTile
          icon={Moon}
          accent="sage"
          title="Bakımı kolaylaştır"
          desc="Uyku, beslenme ve bez kayıtları saniyeler içinde. Bugünün özetini ve 7 günlük trendini tek bakışta gör."
        />
        <ValueTile
          icon={UsersIcon}
          accent="peach"
          title="Aileyle birlikte takip"
          desc="Premium pakette aynı bebek profiline birden fazla ebeveyn erişebilir. Bakım eş zamanlı görünür."
        />
        <ValueTile
          icon={Sparkles}
          accent="sun"
          title="Yaşa göre rehberlik"
          desc="Hamilelik ve 0-12+ ay yaş dönemlerine özel uzman içerikler ve kişiselleştirilmiş öneriler."
        />
      </section>

      <ModulesPreview isLoggedIn={false} user={null} heading="Modüller" subheading="Her modülü tıkla — neler yaptığını ücretsiz incele." />

      <section className="rounded-xl border border-sun/40 bg-gradient-to-br from-sun/20 via-cashmere to-peach/15 p-8 shadow-soft md:p-10">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <Badge variant="default" className="mb-3">
              <Crown className="h-3 w-3" aria-hidden /> Free vs Premium
            </Badge>
            <h2 className="font-heading text-2xl font-semibold text-ink md:text-3xl">
              Ücretsiz başla, ihtiyacın olunca yükselt.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/70">
              Free paket günlük bakım kayıtları, dijital günlük, hatırlatıcılar ve
              yaşa göre rehber içeriklerini kapsar. Premium ile sınırsız geçmiş,
              detaylı analiz, aile paylaşımı, topluluk ve kişiselleştirilmiş
              öneriler açılır.
            </p>
            <Link
              href="/register"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-ink px-5 py-2.5 text-sm font-semibold text-cashmere transition hover:bg-ink/85"
            >
              <Sparkles className="h-4 w-4" aria-hidden /> Ücretsiz hesap aç
            </Link>
          </div>
          <ul className="space-y-2.5 rounded-lg border border-ink/5 bg-cashmere p-5">
            <PlanRow label="Günlük bakım kayıtları" free premium />
            <PlanRow label="Dijital günlük (3 albüm)" free premium />
            <PlanRow label="Hatırlatıcılar" free premium />
            <PlanRow label="Yaşa göre rehber" free premium />
            <PlanRow label="Sınırsız veri geçmişi" premium />
            <PlanRow label="Detaylı grafik & analiz" premium />
            <PlanRow label="Aile paylaşımı" premium />
            <PlanRow label="Topluluk portalı" premium />
            <PlanRow label="Kişiselleştirilmiş öneriler" premium />
          </ul>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// Free user home
// ============================================================================

function FreeHome({ user }: { user: User }) {
  const { loading } = useBabies();
  const babies = useAppStore((s) => s.babies);
  const activeBaby = useActiveBaby();

  if (loading || babies === null) return <LoadingShell />;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <GreetingHero user={user} subtitle="Bugün için kısa özet." />

      {babies.length === 0 ? (
        <EmptyBabyCta />
      ) : activeBaby ? (
        <>
          <BabyOverviewSection baby={activeBaby} />
          <PremiumTeaserCard />
        </>
      ) : null}

      <ModulesPreview
        isLoggedIn
        user={user}
        heading="Modüller"
        subheading="Detaylı içerik için modüle git."
      />
    </div>
  );
}

// ============================================================================
// Premium user home
// ============================================================================

function PremiumHome({ user }: { user: User }) {
  const { loading } = useBabies();
  const babies = useAppStore((s) => s.babies);
  const activeBaby = useActiveBaby();

  if (loading || babies === null) return <LoadingShell />;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <GreetingHero user={user} subtitle="Premium üyesin — tüm modüller açık." />

      {babies.length === 0 ? (
        <EmptyBabyCta />
      ) : activeBaby ? (
        <>
          <BabyOverviewSection baby={activeBaby} />
          <Premium7DayChart babyId={activeBaby.id} />
          <PremiumSuggestionsTeaser />
        </>
      ) : null}

      <ModulesPreview
        isLoggedIn
        user={user}
        heading="Modüller"
        subheading="Detaylı içerik için modüle git."
      />
    </div>
  );
}

// ============================================================================
// Admin home
// ============================================================================

function AdminHome({ user }: { user: User }) {
  const { stats } = useAdminStats();
  const { users } = useAdminUsers({});
  const recentUsers = users.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <GreetingHero user={user} subtitle="Yönetici panosu — platform sağlığı tek bakışta." />

      <section className="grid gap-3 md:grid-cols-4">
        <AdminStat label="Toplam kullanıcı" value={stats?.totalUsers ?? 0} tone="sage" />
        <AdminStat label="Premium" value={stats?.premiumUsers ?? 0} tone="sun" />
        <AdminStat label="Son 7 gün yeni" value={stats?.newUsersLast7Days ?? 0} tone="serene" />
        <AdminStat label="Bebek profili" value={stats?.totalBabies ?? 0} tone="peach" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-ink/60" aria-hidden />
              <h3 className="font-heading text-base font-semibold text-ink">
                Son kullanıcılar
              </h3>
            </div>
            <Link
              href="/admin"
              className="text-xs font-medium text-sage hover:underline"
            >
              Tümünü gör
            </Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="text-sm text-ink/55">Henüz kullanıcı yok.</p>
          ) : (
            <ul className="space-y-1.5">
              {recentUsers.map((u) => (
                <li
                  key={u.id}
                  className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/[0.06] text-[10px] font-semibold text-ink">
                    {u.name.charAt(0).toUpperCase()}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-ink truncate">{u.name}</p>
                    <p className="text-[10px] text-ink/55 truncate">{u.email}</p>
                  </div>
                  <span
                    className={cn(
                      "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase",
                      u.plan === "premium" ? "bg-sun/50 text-ink" : "bg-sage/15 text-sage"
                    )}
                  >
                    {u.plan}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link
          href="/admin/guides"
          className="group flex flex-col rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 to-cashmere p-6 shadow-soft transition hover:shadow-lift"
        >
          <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-sage/15 text-sage">
            <Compass className="h-5 w-5" aria-hidden />
          </span>
          <h3 className="font-heading text-base font-semibold text-ink">
            Rehber yazıları
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink/65">
            Hamilelik, yenidoğan, 0-3 / 3-6 / 6-12 / 12+ ay yazılarını
            oluştur, düzenle veya kaldır.
          </p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-medium text-sage transition group-hover:gap-2.5">
            Yönetime git <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </Link>
      </section>

      <ModulesPreview
        isLoggedIn
        user={user}
        heading="Modüller"
        subheading="Tüm modüllere erişimin var."
      />
    </div>
  );
}

// ============================================================================
// Shared blocks
// ============================================================================

function GreetingHero({
  user,
  subtitle,
}: {
  user: User;
  subtitle: string;
}) {
  const firstName = user.name.split(" ")[0];
  const planLabel =
    user.role === "admin"
      ? "Admin"
      : user.plan === "premium"
        ? "Premium"
        : "Free";
  const planTone =
    user.role === "admin"
      ? "bg-ink text-cashmere"
      : user.plan === "premium"
        ? "bg-sun/50 text-ink"
        : "bg-sage/15 text-sage";

  return (
    <section className="relative overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 via-cashmere to-peach/20 p-6 shadow-soft md:p-8">
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-50" />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink md:text-3xl">
            Hoş geldin {firstName}.
          </h1>
          <p className="mt-1 text-sm text-ink/70">{subtitle}</p>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold",
            planTone
          )}
        >
          {planLabel === "Admin" && <Shield className="h-3 w-3" aria-hidden />}
          {planLabel === "Premium" && <Crown className="h-3 w-3" aria-hidden />}
          {planLabel}
        </span>
      </div>
    </section>
  );
}

function EmptyBabyCta() {
  return (
    <section className="rounded-xl border border-sage/30 bg-gradient-to-br from-sage/15 via-cashmere to-peach/15 p-8 text-center shadow-soft md:p-12">
      <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-md bg-peach/40">
        <BabyIcon className="h-7 w-7 text-ink" aria-hidden />
      </span>
      <h2 className="font-heading text-2xl font-semibold text-ink">
        İlk bebeğini ekle, başlayalım
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink/65">
        Bakım kayıtları, gelişim notları ve hatırlatıcılar bebek profiline bağlı.
        Birkaç saniyede oluşturursun.
      </p>
      <Link
        href="/onboarding"
        className="mt-5 inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90"
      >
        <Plus className="h-4 w-4" aria-hidden /> Bebek profili oluştur
      </Link>
    </section>
  );
}

function BabyOverviewSection({ baby }: { baby: import("@/lib/store").Baby }) {
  const { logs, summary, loading, reload } = useCareData(baby.id, 1);
  const age = babyAge(baby);

  const todaySleepMin = summary?.sleepMinutes ?? 0;
  const todayFeedings = summary?.feedingCount ?? 0;
  const todayDiapers = summary?.diaperCount ?? 0;

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-peach/40 font-heading text-base font-semibold text-ink">
          {babyInitial(baby.name)}
        </span>
        <div>
          <h2 className="font-heading text-xl font-semibold text-ink">
            {baby.name}
          </h2>
          <p className="text-xs text-ink/60">{age.label}</p>
        </div>
      </div>

      <div className="rounded-xl border border-ink/5 bg-cashmere p-5 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-heading text-sm font-semibold text-ink">
            Hızlı kayıt
          </h3>
          <Link
            href="/dashboard"
            className="text-xs font-medium text-sage hover:underline"
          >
            Detayı aç →
          </Link>
        </div>
        <CareQuickAdd babyId={baby.id} onAdded={reload} recentLogs={logs} />
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <StatTile
          icon={Moon}
          tone="sage"
          label="Bugün uyku"
          value={`${(todaySleepMin / 60).toFixed(1)} sa`}
          loading={loading}
        />
        <StatTile
          icon={Droplets}
          tone="peach"
          label="Besleme"
          value={`${todayFeedings} kez`}
          loading={loading}
        />
        <StatTile
          icon={Sparkles}
          tone="serene"
          label="Bez"
          value={`${todayDiapers} kez`}
          loading={loading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <RemindersPreview babyId={baby.id} />
        <MilestonesPreview babyId={baby.id} />
      </div>
    </section>
  );
}

// 7 günlük uyku grafiği — sadece Premium'da
function Premium7DayChart({ babyId }: { babyId: string }) {
  const { logs } = useCareData(babyId, 7);
  const daily = aggregateByDay(logs, 7);
  const totalSleep = daily.reduce((s, d) => s + d.sleepHours, 0);
  const avg = totalSleep / 7;

  return (
    <section className="rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="font-heading text-sm font-semibold text-ink">
            Uyku — son 7 gün
          </h3>
          <p className="text-xs text-ink/55">
            Toplam {totalSleep.toFixed(1)} sa · Günlük ortalama {avg.toFixed(1)} sa
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-sage/15 px-2 py-0.5 text-[10px] font-semibold text-sage">
          <TrendingUp className="h-3 w-3" aria-hidden /> Premium analiz
        </span>
      </div>
      {logs.length === 0 ? (
        <p className="flex h-32 items-center justify-center rounded-md border border-dashed border-ink/10 text-sm text-ink/45">
          Henüz uyku kaydın yok
        </p>
      ) : (
        <BarChart
          data={daily.map((d) => ({
            label: d.label,
            value: Math.round(d.sleepHours * 10) / 10,
            tone: "sage",
          }))}
          unit=" sa"
          height={140}
        />
      )}
    </section>
  );
}

function PremiumSuggestionsTeaser() {
  return (
    <Link
      href="/dashboard"
      className="block rounded-xl border border-sun/40 bg-gradient-to-br from-sun/20 to-peach/15 p-6 shadow-soft transition hover:shadow-lift"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sun/60 text-ink">
          <Sparkles className="h-5 w-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">
            Kişiselleştirilmiş öneriler hazır
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            Bebeğinin yaşı ve son 7 gün bakım pattern'ine göre milestone, uyku
            ve beslenme önerileri seni dashboard'da bekliyor.
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-sage">
            Önerileri aç <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

function PremiumTeaserCard() {
  return (
    <Link
      href="/upgrade"
      className="block rounded-xl border border-sun/40 bg-gradient-to-br from-sun/20 to-peach/15 p-6 shadow-soft transition hover:shadow-lift"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sun/60 text-ink">
          <Crown className="h-5 w-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">
            Premium ile daha fazlasını aç
          </p>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">
            Sınırsız veri geçmişi, detaylı grafik & analiz, aile paylaşımı,
            topluluk portalı ve kişiselleştirilmiş öneriler.
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-sage">
            Premium'a geç <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}

function RemindersPreview({ babyId }: { babyId: string }) {
  const token = useAppStore((s) => s.token);
  const [items, setItems] = useState<Reminder[]>([]);
  useEffect(() => {
    if (!token || !babyId) return;
    let cancelled = false;
    listReminders(token, babyId, { upcoming: true })
      .then((rows) => {
        if (!cancelled) setItems(rows.slice(0, 3));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token, babyId]);

  return (
    <div className="rounded-xl border border-ink/5 bg-cashmere p-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-ink/60" aria-hidden />
          <h3 className="font-heading text-sm font-semibold text-ink">
            Yaklaşan hatırlatıcılar
          </h3>
        </div>
        <Link
          href="/dashboard"
          className="text-xs font-medium text-sage hover:underline"
        >
          Tümünü gör
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-ink/10 px-3 py-4 text-center text-xs text-ink/55">
          Yaklaşan hatırlatıcı yok.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((r) => (
            <li
              key={r.id}
              className="flex items-start gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2"
            >
              <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-md bg-serene/30 text-ink">
                <Activity className="h-3.5 w-3.5" aria-hidden />
              </span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-ink">{r.title}</p>
                <p className="text-[10px] text-ink/55">
                  {new Date(r.dueAt).toLocaleString("tr-TR", {
                    day: "numeric",
                    month: "short",
                  })}
                  {r.createdBy && (
                    <span className="text-ink/40">
                      {" "}
                      · {actorLabel(r.createdBy)}
                    </span>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MilestonesPreview({ babyId }: { babyId: string }) {
  const token = useAppStore((s) => s.token);
  const [items, setItems] = useState<Milestone[]>([]);
  useEffect(() => {
    if (!token || !babyId) return;
    let cancelled = false;
    listMilestones(token, babyId, { limit: 3 })
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [token, babyId]);

  return (
    <div className="rounded-xl border border-ink/5 bg-cashmere p-5 shadow-soft">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-ink/60" aria-hidden />
          <h3 className="font-heading text-sm font-semibold text-ink">
            Son gelişim notları
          </h3>
        </div>
        <Link
          href="/dashboard"
          className="text-xs font-medium text-sage hover:underline"
        >
          Tümünü gör
        </Link>
      </div>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-ink/10 px-3 py-4 text-center text-xs text-ink/55">
          Henüz milestone kaydı yok.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((m) => (
            <li
              key={m.id}
              className="flex items-start gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2"
            >
              <span className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-md bg-sage/15 text-sage">
                <Star className="h-3.5 w-3.5" aria-hidden />
              </span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-xs font-medium text-ink">{m.title}</p>
                <p className="text-[10px] text-ink/55">
                  {new Date(m.reachedOn).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                  {m.createdBy && (
                    <span className="text-ink/40">
                      {" "}
                      · {actorLabel(m.createdBy)}
                    </span>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ============================================================================
// Modules grid
// ============================================================================

function ModulesPreview({
  isLoggedIn,
  user,
  heading,
  subheading,
}: {
  isLoggedIn: boolean;
  user: User | null;
  heading: string;
  subheading: string;
}) {
  const items = MODULE_LIST.filter((mod) => {
    if (mod.requires === "admin") {
      // Admin modülü sadece admin role'üne görünür
      return isLoggedIn && user?.role === "admin";
    }
    return true;
  });

  return (
    <section>
      <header className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold text-ink">
            {heading}
          </h2>
          <p className="text-sm text-ink/55">{subheading}</p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((mod) => {
          const accent = accentClasses[mod.accent];
          const href = isLoggedIn ? mod.realHref : `/modules/${mod.slug}`;
          const showPremiumBadge =
            mod.requires === "premium" && (!user || user.plan !== "premium") && user?.role !== "admin";
          return (
            <Link
              key={mod.slug}
              href={href}
              className={cn(
                "group relative overflow-hidden rounded-lg border border-ink/5 bg-cashmere p-6 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2",
                accent.ring
              )}
            >
              <div
                className={cn(
                  "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br opacity-70 blur-2xl",
                  accent.gradient
                )}
                aria-hidden
              />
              <div className="relative">
                <div className="mb-4 flex items-center justify-between">
                  <span
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-md",
                      accent.bgSoft
                    )}
                  >
                    <ModuleIcon slug={mod.slug} accent={accent} />
                  </span>
                  {showPremiumBadge && <PlanBadge plan="premium" />}
                  {mod.requires === "admin" && (
                    <Badge variant="muted">
                      <Shield className="h-3 w-3" aria-hidden /> Admin
                    </Badge>
                  )}
                </div>
                <h3 className="font-heading text-lg font-semibold text-ink">
                  {mod.short}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-ink/65">
                  {mod.tagline}
                </p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition group-hover:gap-2.5">
                  {isLoggedIn ? "Modüle git" : "İncele"}
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

// ============================================================================
// Atoms
// ============================================================================

function LoadingShell() {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-6xl items-center justify-center">
      <div className="h-2 w-24 overflow-hidden rounded-full bg-ink/5">
        <div className="h-full w-1/3 animate-pulse rounded-full bg-sage/60" />
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  tone,
  label,
  value,
  loading,
}: {
  icon: typeof Moon;
  tone: "sage" | "peach" | "serene" | "sun";
  label: string;
  value: string;
  loading?: boolean;
}) {
  const tones = {
    sage: "bg-sage/15 text-sage",
    peach: "bg-peach/40 text-ink",
    serene: "bg-serene/30 text-ink",
    sun: "bg-sun/50 text-ink",
  } as const;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-ink/5 bg-cashmere p-4 shadow-soft">
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-md",
          tones[tone]
        )}
      >
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <p className="text-[10px] font-medium uppercase tracking-wider text-ink/50">
          {label}
        </p>
        <p className="font-heading text-lg font-semibold text-ink">
          {loading ? "—" : value}
        </p>
      </div>
    </div>
  );
}

function AdminStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "sage" | "peach" | "serene" | "sun";
}) {
  const tones = {
    sage: "bg-sage/15",
    peach: "bg-peach/40",
    serene: "bg-serene/30",
    sun: "bg-sun/50",
  } as const;
  return (
    <div
      className={cn(
        "rounded-xl border border-ink/5 p-4 shadow-soft",
        tones[tone]
      )}
    >
      <p className="text-[10px] font-medium uppercase tracking-wider text-ink/55">
        {label}
      </p>
      <p className="mt-1 font-heading text-2xl font-bold text-ink">
        {value.toLocaleString("tr-TR")}
      </p>
    </div>
  );
}

function ValueTile({
  icon: Icon,
  accent,
  title,
  desc,
}: {
  icon: typeof Heart;
  accent: keyof typeof accentClasses;
  title: string;
  desc: string;
}) {
  const a = accentClasses[accent];
  return (
    <div className="rounded-lg border border-ink/5 bg-cashmere p-5 shadow-soft">
      <div
        className={cn(
          "mb-3 inline-flex h-9 w-9 items-center justify-center rounded-md",
          a.bgSoft
        )}
      >
        <Icon className={cn("h-4 w-4", a.text)} aria-hidden />
      </div>
      <h3 className="font-heading font-semibold text-ink">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink/60">{desc}</p>
    </div>
  );
}

function PlanRow({
  label,
  free,
  premium,
}: {
  label: string;
  free?: boolean;
  premium?: boolean;
}) {
  return (
    <li className="flex items-center justify-between text-sm">
      <span className="text-ink/80">{label}</span>
      <span className="flex gap-2 text-[11px] font-medium uppercase tracking-wider">
        <span
          className={cn(
            "rounded px-2 py-0.5",
            free ? "bg-sage/15 text-sage" : "bg-ink/[0.04] text-ink/40"
          )}
        >
          Free
        </span>
        <span
          className={cn(
            "rounded px-2 py-0.5",
            premium ? "bg-sun/50 text-ink" : "bg-ink/[0.04] text-ink/40"
          )}
        >
          Premium
        </span>
      </span>
    </li>
  );
}

function ModuleIcon({
  slug,
  accent,
}: {
  slug: string;
  accent: { text: string };
}) {
  const map: Record<string, typeof Heart> = {
    dashboard: LayoutDashboard,
    journal: BookOpenText,
    timeline: Clock,
    guides: Compass,
    community: Users,
    admin: ShieldCheck,
  };
  const Icon = map[slug] ?? Heart;
  return <Icon className={cn("h-5 w-5", accent.text)} aria-hidden />;
}
