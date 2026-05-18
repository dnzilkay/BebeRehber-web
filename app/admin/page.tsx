"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  AlertTriangle,
  Album as AlbumIcon,
  BadgeCheck,
  BookOpen,
  ChevronRight,
  Compass,
  Crown,
  Image as ImageIcon,
  Loader2,
  MessageCircle,
  Search,
  ShieldCheck,
  Trash2,
  Users,
  UserPlus,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  deleteAdminUser,
  updateAdminUser,
  type AdminUser,
  type AdminUserPlan,
  type AdminUserRole,
} from "@/lib/api-admin";
import { useAdminStats, useAdminUsers } from "@/lib/use-admin";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminPage() {
  const token = useAppStore((s) => s.token);
  const currentUser = useAppStore((s) => s.user);

  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<AdminUserPlan | null>(null);

  const { users, loading, reload } = useAdminUsers({
    q: search,
    plan: planFilter ?? undefined,
  });
  const { stats } = useAdminStats();

  const [actionError, setActionError] = useState<string | null>(null);

  async function handlePatch(
    user: AdminUser,
    patch: { plan?: AdminUserPlan; role?: AdminUserRole; isActive?: boolean }
  ) {
    if (!token) return;
    setActionError(null);
    try {
      await updateAdminUser(token, user.id, patch);
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Güncellenemedi.");
    }
  }

  async function handleDelete(user: AdminUser) {
    if (!token) return;
    if (
      !confirm(
        `${user.name} (${user.email}) silinsin mi? Tüm verisi (bebek, günlük, medya, post, yorum) kaybolur.`
      )
    )
      return;
    setActionError(null);
    try {
      await deleteAdminUser(token, user.id);
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold text-ink">
          Admin Panel
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Kullanıcı, içerik ve abonelik yönetimi.
        </p>
      </header>

      {actionError && (
        <p
          role="alert"
          className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
        >
          {actionError}
        </p>
      )}

      <StatsGrid stats={stats} />

      <Link
        href="/admin/guides"
        className="flex items-center gap-3 rounded-md border border-ink/10 bg-cashmere px-4 py-3 transition hover:border-sage/40"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sage/15 text-sage">
          <Compass className="h-5 w-5" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="text-sm font-semibold text-ink">Rehber yazıları</p>
          <p className="text-xs text-ink/55">
            Hamilelik / yenidoğan / 3-6 ay / 6-12 ay / 12+ ay yazılarını yönet
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-ink/40" aria-hidden />
      </Link>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-4 w-4 text-ink/70" aria-hidden />
                Kullanıcılar
              </CardTitle>
              <CardDescription>
                {users.length} kullanıcı listeleniyor
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink/40"
                  aria-hidden
                />
                <Input
                  placeholder="Ad veya e-posta ara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-9 w-64 pl-8 text-xs"
                />
              </div>
              <PlanFilter value={planFilter} onChange={setPlanFilter} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading && users.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
            </div>
          ) : users.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-12 text-center text-sm text-ink/55">
              Bu filtreyle eşleşen kullanıcı yok.
            </p>
          ) : (
            <ul className="space-y-2">
              {users.map((u) => (
                <UserRow
                  key={u.id}
                  user={u}
                  isSelf={String(u.id) === currentUser?.id}
                  onPatch={(patch) => handlePatch(u, patch)}
                  onDelete={() => handleDelete(u)}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatsGrid({ stats }: { stats: ReturnType<typeof useAdminStats>["stats"] }) {
  const tiles = useMemo(
    () => [
      {
        icon: Users,
        tone: "sage" as const,
        label: "Toplam kullanıcı",
        value: stats?.totalUsers,
      },
      {
        icon: Crown,
        tone: "sun" as const,
        label: "Premium",
        value: stats?.premiumUsers,
      },
      {
        icon: UserPlus,
        tone: "serene" as const,
        label: "Son 7 gün kayıt",
        value: stats == null ? undefined : `+${stats.newUsersLast7Days}`,
      },
      {
        icon: AlertTriangle,
        tone: "peach" as const,
        label: "Pasif hesap",
        value:
          stats == null ? undefined : stats.totalUsers - stats.activeUsers,
      },
      {
        icon: AlbumIcon,
        tone: "sage" as const,
        label: "Bebek profili",
        value: stats?.totalBabies,
      },
      {
        icon: ImageIcon,
        tone: "serene" as const,
        label: "Medya dosyası",
        value: stats?.totalMedia,
      },
      {
        icon: MessageCircle,
        tone: "peach" as const,
        label: "Topluluk postu",
        value: stats?.totalCommunityPosts,
      },
      {
        icon: BookOpen,
        tone: "sun" as const,
        label: "Günlük girişi",
        value: stats?.totalJournalEntries,
      },
    ],
    [stats]
  );

  return (
    <section className="grid gap-3 md:grid-cols-4">
      {tiles.map((t) => (
        <Metric
          key={t.label}
          icon={t.icon}
          tone={t.tone}
          label={t.label}
          value={
            t.value === undefined
              ? "—"
              : typeof t.value === "number"
                ? t.value.toLocaleString("tr-TR")
                : t.value
          }
        />
      ))}
    </section>
  );
}

const TONE: Record<
  "sage" | "sun" | "peach" | "serene",
  { bg: string; text: string }
> = {
  sage: { bg: "bg-sage/15", text: "text-sage" },
  sun: { bg: "bg-sun/40", text: "text-ink" },
  peach: { bg: "bg-peach/30", text: "text-ink" },
  serene: { bg: "bg-serene/25", text: "text-ink" },
};

function Metric({
  icon: Icon,
  tone,
  label,
  value,
}: {
  icon: LucideIcon;
  tone: "sage" | "sun" | "peach" | "serene";
  label: string;
  value: string;
}) {
  const t = TONE[tone];
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-md", t.bg)}>
          <Icon className={cn("h-4 w-4", t.text)} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/55">
            {label}
          </p>
          <p className="font-heading text-lg font-semibold text-ink">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PlanFilter({
  value,
  onChange,
}: {
  value: AdminUserPlan | null;
  onChange: (v: AdminUserPlan | null) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md border border-ink/10 bg-cashmere p-0.5">
      {(
        [
          { v: null, label: "Tümü" },
          { v: "free" as const, label: "Free" },
          { v: "premium" as const, label: "Premium" },
        ]
      ).map((opt) => (
        <button
          key={opt.label}
          type="button"
          onClick={() => onChange(opt.v)}
          className={cn(
            "rounded px-2 py-1 text-xs font-medium transition",
            value === opt.v
              ? "bg-sage text-cashmere shadow-sm"
              : "text-ink/65 hover:bg-ink/5"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function UserRow({
  user,
  isSelf,
  onPatch,
  onDelete,
}: {
  user: AdminUser;
  isSelf: boolean;
  onPatch: (patch: {
    plan?: AdminUserPlan;
    role?: AdminUserRole;
    isActive?: boolean;
  }) => void;
  onDelete: () => void;
}) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-md border border-ink/5 bg-cashmere p-3">
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-cashmere",
          user.role === "admin" ? "bg-sage" : "bg-serene"
        )}
        aria-hidden
      >
        {user.name.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-sm font-medium text-ink">
          {user.name}
          {user.role === "admin" && (
            <BadgeCheck className="h-3.5 w-3.5 text-sage" aria-label="Admin" />
          )}
          {!user.isActive && (
            <Badge variant="peach" className="text-[10px]">
              Pasif
            </Badge>
          )}
          {isSelf && (
            <span className="text-[10px] uppercase text-ink/40">(sen)</span>
          )}
        </p>
        <p className="truncate text-xs text-ink/55">
          {user.email} · {user.babyCount} bebek · {formatDate(user.createdAt)}
        </p>
      </div>

      <select
        value={user.plan}
        onChange={(e) =>
          onPatch({ plan: e.target.value as AdminUserPlan })
        }
        aria-label={`${user.name} planı`}
        className="h-8 rounded-md border border-ink/10 bg-cashmere px-2 text-xs text-ink/80 focus:border-sage/60 focus:outline-none"
      >
        <option value="free">Free</option>
        <option value="premium">Premium</option>
      </select>

      <select
        value={user.role}
        onChange={(e) =>
          onPatch({ role: e.target.value as AdminUserRole })
        }
        disabled={isSelf}
        aria-label={`${user.name} rolü`}
        className="h-8 rounded-md border border-ink/10 bg-cashmere px-2 text-xs text-ink/80 focus:border-sage/60 focus:outline-none disabled:opacity-50"
      >
        <option value="user">Kullanıcı</option>
        <option value="admin">Admin</option>
      </select>

      <button
        type="button"
        onClick={() => onPatch({ isActive: !user.isActive })}
        disabled={isSelf}
        title={user.isActive ? "Hesabı askıya al" : "Hesabı aktif et"}
        className={cn(
          "inline-flex h-8 items-center gap-1 rounded-md border px-2 text-xs font-medium transition disabled:opacity-50",
          user.isActive
            ? "border-ink/15 bg-cashmere text-ink/65 hover:border-peach/40 hover:text-ink"
            : "border-sage/40 bg-sage/10 text-sage hover:bg-sage/15"
        )}
      >
        <ShieldCheck className="h-3 w-3" aria-hidden />
        {user.isActive ? "Aktif" : "Pasif"}
      </button>

      <button
        type="button"
        onClick={onDelete}
        disabled={isSelf}
        aria-label="Kullanıcıyı sil"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-peach/30 hover:text-ink disabled:opacity-30"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
      </button>
    </li>
  );
}
