"use client";

import { useState } from "react";
import {
  Calendar,
  Eye,
  Heart,
  Loader2,
  MessageCircle,
  Plus,
  Share2,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  createSocialPost,
  deleteSocialPost,
  PLATFORM_LABELS,
  STATUS_LABELS,
  updateSocialPost,
  type SocialPlatform,
  type SocialPost,
  type SocialPostStatus,
} from "@/lib/api-social";
import { useSocialPosts, useSocialStats } from "@/lib/use-social";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const PLATFORMS: SocialPlatform[] = ["instagram", "tiktok", "x", "facebook"];
const STATUSES: SocialPostStatus[] = ["draft", "scheduled", "published"];

const STATUS_TONE: Record<
  SocialPostStatus,
  "default" | "peach" | "serene" | "sun" | "muted"
> = {
  draft: "muted",
  scheduled: "peach",
  published: "default",
};

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function nowLocalIso(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 60);
  d.setSeconds(0, 0);
  const tz = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
}

export default function SocialPage() {
  const token = useAppStore((s) => s.token);
  const [platformFilter, setPlatformFilter] = useState<SocialPlatform | null>(
    null
  );
  const [statusFilter, setStatusFilter] = useState<SocialPostStatus | null>(
    null
  );
  const { posts, loading, reload } = useSocialPosts({
    platform: platformFilter ?? undefined,
    status: statusFilter ?? undefined,
  });
  const { stats, reload: reloadStats } = useSocialStats();
  const [showForm, setShowForm] = useState(false);

  function refresh() {
    reload();
    reloadStats();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Sosyal Medya Yönetimi
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            BebeRehber markası için içerik takvimi, paylaşım planı ve etkileşim takibi.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" aria-hidden /> Vazgeç
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden /> Yeni içerik
            </>
          )}
        </button>
      </header>

      <section className="grid gap-3 md:grid-cols-4">
        <Metric
          icon={Calendar}
          tone="sage"
          label="Toplam içerik"
          value={stats?.totalPosts}
        />
        <Metric
          icon={TrendingUp}
          tone="serene"
          label="Yayında"
          value={stats?.published}
        />
        <Metric
          icon={Eye}
          tone="sun"
          label="Toplam erişim"
          value={stats == null ? undefined : stats.totalReach.toLocaleString("tr-TR")}
        />
        <Metric
          icon={Heart}
          tone="peach"
          label="Toplam etkileşim"
          value={
            stats == null
              ? undefined
              : stats.totalEngagement.toLocaleString("tr-TR")
          }
        />
      </section>

      {showForm && token && (
        <NewPostForm
          token={token}
          onCreated={() => {
            setShowForm(false);
            refresh();
          }}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <CardTitle>İçerik akışı</CardTitle>
              <CardDescription>
                {posts.length} içerik · planlama tarihine göre sıralı
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <FilterGroup
                value={platformFilter}
                options={PLATFORMS}
                labels={PLATFORM_LABELS}
                onChange={setPlatformFilter}
                allLabel="Tüm platformlar"
              />
              <FilterGroup
                value={statusFilter}
                options={STATUSES}
                labels={STATUS_LABELS}
                onChange={setStatusFilter}
                allLabel="Tüm durumlar"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading && posts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
            </div>
          ) : posts.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-12 text-center text-sm text-ink/55">
              Bu filtreyle eşleşen içerik yok.
            </p>
          ) : (
            <ul className="space-y-2">
              {posts.map((p) => (
                <PostRow
                  key={p.id}
                  post={p}
                  token={token!}
                  onChange={refresh}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

const METRIC_TONE: Record<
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
  icon: typeof Calendar;
  tone: "sage" | "sun" | "peach" | "serene";
  label: string;
  value: number | string | undefined;
}) {
  const t = METRIC_TONE[tone];
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-4">
        <span className={cn("flex h-9 w-9 items-center justify-center rounded-md", t.bg)}>
          <Icon className={cn("h-4 w-4", t.text)} aria-hidden />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/55">
            {label}
          </p>
          <p className="font-heading text-lg font-semibold text-ink">
            {value === undefined
              ? "—"
              : typeof value === "number"
                ? value.toLocaleString("tr-TR")
                : value}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

function FilterGroup<T extends string>({
  value,
  options,
  labels,
  onChange,
  allLabel,
}: {
  value: T | null;
  options: T[];
  labels: Record<T, string>;
  onChange: (v: T | null) => void;
  allLabel: string;
}) {
  return (
    <div className="flex items-center gap-1 rounded-md border border-ink/10 bg-cashmere p-0.5">
      <button
        type="button"
        onClick={() => onChange(null)}
        className={cn(
          "rounded px-2 py-1 text-xs font-medium transition",
          value === null
            ? "bg-sage text-cashmere shadow-sm"
            : "text-ink/65 hover:bg-ink/5"
        )}
      >
        {allLabel}
      </button>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          className={cn(
            "rounded px-2 py-1 text-xs font-medium transition",
            value === o
              ? "bg-sage text-cashmere shadow-sm"
              : "text-ink/65 hover:bg-ink/5"
          )}
        >
          {labels[o]}
        </button>
      ))}
    </div>
  );
}

function PostRow({
  post,
  token,
  onChange,
}: {
  post: SocialPost;
  token: string;
  onChange: () => void;
}) {
  const [editing, setEditing] = useState(false);

  async function handleDelete() {
    if (!confirm(`"${post.title}" içeriği silinsin mi?`)) return;
    try {
      await deleteSocialPost(token, post.id);
      onChange();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  async function setStatus(status: SocialPostStatus) {
    try {
      await updateSocialPost(token, post.id, { status });
      onChange();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Güncellenemedi.");
    }
  }

  return (
    <li className="space-y-2 rounded-md border border-ink/5 bg-cashmere p-3">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="muted">{PLATFORM_LABELS[post.platform]}</Badge>
            <Badge variant={STATUS_TONE[post.status]}>
              {STATUS_LABELS[post.status]}
            </Badge>
            <span className="text-xs text-ink/45">
              <Calendar className="mr-1 inline h-3 w-3" aria-hidden />
              {post.status === "published"
                ? formatDateTime(post.publishedAt)
                : formatDateTime(post.scheduledFor)}
            </span>
          </div>
          <p className="mt-1 font-heading text-sm font-semibold text-ink">
            {post.title}
          </p>
          {post.body && (
            <p className="mt-1 line-clamp-2 text-xs text-ink/70">{post.body}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={post.status}
            onChange={(e) => setStatus(e.target.value as SocialPostStatus)}
            aria-label="Durum"
            className="h-8 rounded-md border border-ink/10 bg-cashmere px-2 text-xs text-ink/80"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="inline-flex h-8 items-center gap-1 rounded-md border border-ink/15 bg-cashmere px-2 text-xs font-medium text-ink/65 hover:border-sage/40 hover:text-ink"
          >
            <TrendingUp className="h-3 w-3" aria-hidden />
            {editing ? "Kapat" : "Metrikler"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            aria-label="Sil"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 hover:bg-peach/30 hover:text-ink"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-ink/60">
        <span className="inline-flex items-center gap-1">
          <Eye className="h-3 w-3" aria-hidden />
          {post.reach.toLocaleString("tr-TR")} erişim
        </span>
        <span className="inline-flex items-center gap-1">
          <Heart className="h-3 w-3" aria-hidden />
          {post.likes.toLocaleString("tr-TR")}
        </span>
        <span className="inline-flex items-center gap-1">
          <MessageCircle className="h-3 w-3" aria-hidden />
          {post.commentsCount.toLocaleString("tr-TR")}
        </span>
        <span className="inline-flex items-center gap-1">
          <Share2 className="h-3 w-3" aria-hidden />
          {post.shares.toLocaleString("tr-TR")}
        </span>
      </div>

      {editing && (
        <MetricsEditor token={token} post={post} onSaved={onChange} />
      )}
    </li>
  );
}

function MetricsEditor({
  token,
  post,
  onSaved,
}: {
  token: string;
  post: SocialPost;
  onSaved: () => void;
}) {
  const [reach, setReach] = useState(post.reach);
  const [likes, setLikes] = useState(post.likes);
  const [comments, setComments] = useState(post.commentsCount);
  const [shares, setShares] = useState(post.shares);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await updateSocialPost(token, post.id, {
        reach,
        likes,
        commentsCount: comments,
        shares,
      });
      onSaved();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-2 rounded-md border border-ink/10 bg-ink/[0.02] p-2 md:grid-cols-5">
      <NumberField label="Erişim" value={reach} onChange={setReach} />
      <NumberField label="Beğeni" value={likes} onChange={setLikes} />
      <NumberField label="Yorum" value={comments} onChange={setComments} />
      <NumberField label="Paylaşım" value={shares} onChange={setShares} />
      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className={cn(
          "inline-flex h-8 items-center justify-center gap-1 self-end rounded-md bg-sage px-3 text-xs font-medium text-cashmere shadow-soft",
          saving && "opacity-80"
        )}
      >
        {saving ? (
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
        ) : (
          "Kaydet"
        )}
      </button>
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <div className="space-y-0.5">
      <Label className="text-[10px]">{label}</Label>
      <Input
        type="number"
        min={0}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="h-8 text-xs"
      />
    </div>
  );
}

function NewPostForm({
  token,
  onCreated,
}: {
  token: string;
  onCreated: () => void;
}) {
  const [platform, setPlatform] = useState<SocialPlatform>("instagram");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scheduledFor, setScheduledFor] = useState(nowLocalIso());
  const [status, setStatus] = useState<SocialPostStatus>("scheduled");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createSocialPost(token, {
        platform,
        title,
        body: body || undefined,
        status,
        scheduledFor:
          status === "draft"
            ? null
            : new Date(scheduledFor).toISOString(),
      });
      setTitle("");
      setBody("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Oluşturulamadı.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Yeni içerik</CardTitle>
        <CardDescription>Platformu seç, başlığı yaz, planla.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label>Platform</Label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition",
                    platform === p
                      ? "border-sage/60 bg-sage/10 text-ink"
                      : "border-ink/10 bg-cashmere text-ink/65 hover:border-sage/30"
                  )}
                >
                  {PLATFORM_LABELS[p]}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="sp-title">Başlık</Label>
              <Input
                id="sp-title"
                required
                maxLength={200}
                placeholder="İçerik başlığı..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sp-date">Planlama tarihi</Label>
              <Input
                id="sp-date"
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                disabled={status === "draft"}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Durum</Label>
              <div className="flex gap-1">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={cn(
                      "flex-1 rounded-md border px-2.5 py-2 text-xs font-medium transition",
                      status === s
                        ? "border-sage/60 bg-sage/10 text-ink"
                        : "border-ink/10 bg-cashmere text-ink/65 hover:border-sage/30"
                    )}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-body">Metin (opsiyonel)</Label>
            <Textarea
              id="sp-body"
              rows={3}
              maxLength={10_000}
              placeholder="Caption / açıklama..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
            >
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-md bg-sage px-5 text-sm font-medium text-cashmere shadow-soft transition",
                submitting ? "opacity-80" : "hover:bg-sage/90"
              )}
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden />
              )}
              Oluştur
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
