/**
 * Modül tanıtım sayfaları için sade illüstratif mockup'lar.
 * Gerçek ekran görüntüsü değil — modülün ne göstereceğine dair component-level
 * temsiller. Her mockup modülün accent rengiyle uyumlu.
 */

import {
  Activity,
  Award,
  BarChart3,
  BookOpenText,
  Calendar,
  Crown,
  Droplets,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Moon,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const DAY_LABELS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

export function ModuleMockup({ slug }: { slug: string }) {
  switch (slug) {
    case "dashboard":
      return <DashboardMockup />;
    case "journal":
      return <JournalMockup />;
    case "timeline":
      return <TimelineMockup />;
    case "guides":
      return <GuidesMockup />;
    case "community":
      return <CommunityMockup />;
    case "admin":
      return <AdminMockup />;
    default:
      return null;
  }
}

function MockFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-ink/10 bg-cashmere p-5 shadow-soft",
        className
      )}
      aria-hidden
    >
      <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br from-ink/[0.04] to-transparent blur-2xl" />
      <div className="relative">{children}</div>
    </div>
  );
}

function MockChip({
  label,
  tone = "sage",
}: {
  label: string;
  tone?: "sage" | "peach" | "serene" | "sun";
}) {
  const map = {
    sage: "bg-sage/15 text-sage",
    peach: "bg-peach/40 text-ink",
    serene: "bg-serene/30 text-ink",
    sun: "bg-sun/50 text-ink",
  } as const;
  return (
    <span
      className={cn(
        "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        map[tone]
      )}
    >
      {label}
    </span>
  );
}

// ----- Dashboard ----------------------------------------------------------

function DashboardMockup() {
  // Fake bar chart heights
  const sleepHrs = [13, 11, 14, 12, 15, 13, 14];
  const max = Math.max(...sleepHrs);
  return (
    <MockFrame>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-sage/15 text-sage">
            <Moon className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-ink/50">
              Bugün uyku
            </p>
            <p className="font-heading text-base font-semibold text-ink">
              13.4 sa
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-peach/40 text-ink">
            <Droplets className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-ink/50">
              Besleme
            </p>
            <p className="font-heading text-base font-semibold text-ink">
              5 kez
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-serene/30 text-ink">
            <Activity className="h-4 w-4" aria-hidden />
          </span>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wider text-ink/50">
              7 gün ort.
            </p>
            <p className="font-heading text-base font-semibold text-ink">
              13.1 sa
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-md border border-ink/5 bg-cashmere p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold text-ink">Uyku — son 7 gün</p>
          <span className="inline-flex items-center gap-1 rounded-md bg-sage/15 px-2 py-0.5 text-[10px] font-semibold text-sage">
            <TrendingUp className="h-3 w-3" aria-hidden /> Sağlıklı
          </span>
        </div>
        <div className="flex h-24 items-end gap-2">
          {sleepHrs.map((v, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-md bg-sage transition-all"
                style={{ height: `${(v / max) * 100}%`, minHeight: "6px" }}
              />
              <span className="text-[10px] text-ink/50">{DAY_LABELS[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </MockFrame>
  );
}

// ----- Journal ------------------------------------------------------------

function JournalMockup() {
  const albums = [
    { name: "İlk yıl", count: 12, tone: "peach" as const },
    { name: "Tatil", count: 6, tone: "serene" as const },
    { name: "Aile", count: 9, tone: "sage" as const },
  ];
  return (
    <MockFrame>
      <p className="mb-3 text-xs font-semibold text-ink">Albümler</p>
      <div className="grid gap-3 md:grid-cols-3">
        {albums.map((a) => (
          <div
            key={a.name}
            className="overflow-hidden rounded-md border border-ink/5 bg-cashmere"
          >
            <div
              className={cn(
                "flex h-20 items-center justify-center",
                a.tone === "peach" && "bg-peach/40",
                a.tone === "serene" && "bg-serene/30",
                a.tone === "sage" && "bg-sage/15"
              )}
            >
              <ImageIcon className="h-7 w-7 text-ink/50" aria-hidden />
            </div>
            <div className="px-3 py-2">
              <p className="text-xs font-semibold text-ink">{a.name}</p>
              <p className="text-[10px] text-ink/55">{a.count} anı</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-md border border-ink/5 bg-cashmere p-3">
        <div className="flex gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-peach/40">
            <Heart className="h-4 w-4 text-ink" aria-hidden />
          </span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-ink">İlk gülümseme</p>
            <p className="mt-0.5 text-[10px] text-ink/55">
              02 Mart · İlk yıl albümü
            </p>
          </div>
          <MockChip label="Yeni" tone="peach" />
        </div>
      </div>
    </MockFrame>
  );
}

// ----- Timeline -----------------------------------------------------------

function TimelineMockup() {
  const items = [
    { date: "15 Mayıs", title: "Sahil günü", kind: "journal", tone: "serene" as const },
    { date: "10 Mayıs", title: "Emekleme", kind: "milestone", tone: "sage" as const },
    { date: "02 Mayıs", title: "Park gezisi", kind: "journal", tone: "peach" as const },
    { date: "28 Nisan", title: "İlk diş", kind: "milestone", tone: "sun" as const },
  ];
  return (
    <MockFrame>
      <div className="mb-3 flex items-center gap-2">
        <Calendar className="h-4 w-4 text-ink/60" aria-hidden />
        <p className="text-xs font-semibold text-ink">Mayıs 2026</p>
      </div>
      <ul className="space-y-2">
        {items.map((it, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5"
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-md",
                it.tone === "sage" && "bg-sage/15 text-sage",
                it.tone === "serene" && "bg-serene/30 text-ink",
                it.tone === "peach" && "bg-peach/40 text-ink",
                it.tone === "sun" && "bg-sun/50 text-ink"
              )}
            >
              {it.kind === "milestone" ? (
                <Star className="h-4 w-4" aria-hidden />
              ) : (
                <ImageIcon className="h-4 w-4" aria-hidden />
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-ink">{it.title}</p>
              <p className="text-[10px] text-ink/55">{it.date}</p>
            </div>
            <MockChip
              label={it.kind === "milestone" ? "Gelişim" : "Anı"}
              tone={it.tone}
            />
          </li>
        ))}
      </ul>
    </MockFrame>
  );
}

// ----- Guides -------------------------------------------------------------

function GuidesMockup() {
  const cats = ["Hamilelik", "0-3 ay", "3-6 ay", "6-12 ay", "12+ ay"];
  const articles = [
    {
      cat: "Hamilelik",
      title: "Hamilelikte ilk 3 ay: değişimler",
      tone: "sage" as const,
    },
    {
      cat: "0-3 ay",
      title: "Yenidoğan bakımı: temel rehber",
      tone: "peach" as const,
    },
  ];
  return (
    <MockFrame>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {cats.map((c, i) => (
          <span
            key={c}
            className={cn(
              "rounded-md border px-2 py-1 text-[10px] font-medium",
              i === 0
                ? "border-sage/40 bg-sage/15 text-sage"
                : "border-ink/15 bg-cashmere text-ink/60"
            )}
          >
            {c}
          </span>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {articles.map((a) => (
          <div
            key={a.title}
            className="rounded-md border border-ink/5 bg-cashmere p-3"
          >
            <MockChip label={a.cat} tone={a.tone} />
            <p className="mt-2 text-xs font-semibold text-ink">{a.title}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/60">
              Bulantı, yorgunluk ve duygusal dalgalanmalar normaldir. İlk
              trimestrde takip etmen gereken temel başlıklar.
            </p>
            <p className="mt-2 text-[10px] font-medium text-sage">
              Okumaya başla →
            </p>
          </div>
        ))}
      </div>
    </MockFrame>
  );
}

// ----- Community ----------------------------------------------------------

function CommunityMockup() {
  return (
    <MockFrame>
      <div className="rounded-md border border-ink/5 bg-cashmere p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage text-xs font-semibold text-cashmere">
            P
          </span>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <p className="text-xs font-semibold text-ink">
                Pediatrist Dr. Ayşe
              </p>
              <span className="inline-flex items-center gap-1 rounded-md bg-sun/50 px-1.5 py-0.5 text-[10px] font-semibold text-ink">
                <Award className="h-3 w-3" aria-hidden /> Uzman
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-ink">
              0-12 ay aşı takvimi — pratik özet
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-ink/65">
              Hep sorulan aşı zamanlamaları ve hatırlatıcı kurma için kısa bir
              rehber.
            </p>
            <div className="mt-2 flex items-center gap-3 text-[10px] text-ink/55">
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3 w-3" aria-hidden /> 24
              </span>
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3" aria-hidden /> 8 yorum
              </span>
              <span>2 saat önce</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-2 ml-12 rounded-md border border-ink/5 bg-cashmere p-3">
        <div className="flex items-start gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-peach/60 text-[10px] font-semibold text-ink">
            E
          </span>
          <div className="flex-1">
            <p className="text-[11px] font-semibold text-ink">Ela'nın annesi</p>
            <p className="mt-0.5 text-[10px] leading-relaxed text-ink/65">
              Teşekkürler! Hatırlatıcı kurarken çok işe yaradı.
            </p>
          </div>
        </div>
      </div>
    </MockFrame>
  );
}

// ----- Admin --------------------------------------------------------------

function AdminMockup() {
  const stats = [
    { label: "Toplam kullanıcı", value: "1.248", tone: "sage" as const },
    { label: "Premium", value: "312", tone: "sun" as const },
    { label: "Son 7 gün aktif", value: "894", tone: "serene" as const },
    { label: "Bebek profili", value: "1.367", tone: "peach" as const },
  ];
  const users = [
    { name: "Ayşe Yılmaz", email: "ayse@…", plan: "Premium", tone: "sun" as const },
    { name: "Mehmet Kaya", email: "mehmet@…", plan: "Free", tone: "sage" as const },
  ];
  return (
    <MockFrame>
      <div className="grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-md border border-ink/5 bg-cashmere px-3 py-2.5"
          >
            <p className="font-heading text-base font-semibold text-ink">
              {s.value}
            </p>
            <p className="text-[9px] font-medium uppercase tracking-wider text-ink/50">
              {s.label}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-md border border-ink/5 bg-cashmere">
        <div className="border-b border-ink/5 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink/50">
          <Users className="mr-1 inline h-3 w-3" aria-hidden /> Kullanıcılar
        </div>
        <ul>
          {users.map((u) => (
            <li
              key={u.email}
              className="flex items-center gap-3 border-b border-ink/5 px-3 py-2 last:border-b-0"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/[0.06] text-[10px] font-semibold text-ink">
                {u.name.charAt(0)}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-ink">{u.name}</p>
                <p className="text-[10px] text-ink/55">{u.email}</p>
              </div>
              <MockChip label={u.plan} tone={u.tone} />
            </li>
          ))}
        </ul>
      </div>
    </MockFrame>
  );
}

// Suppress unused warning for icons referenced via switch
export const _unused = { BarChart3, Sparkles, Crown, BookOpenText };
