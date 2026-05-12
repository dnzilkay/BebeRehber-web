"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Filter,
  Loader2,
  MessageCircle,
  Plus,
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
  CATEGORY_LABELS,
  createPost,
  type CommunityCategory,
  type CommunityPost,
} from "@/lib/api-community";
import { usePosts } from "@/lib/use-community";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const CATEGORIES: CommunityCategory[] = [
  "sleep",
  "feeding",
  "development",
  "health",
  "general",
];

const CATEGORY_TONE: Record<
  CommunityCategory,
  "default" | "peach" | "serene" | "sun" | "muted"
> = {
  sleep: "serene",
  feeding: "peach",
  development: "default",
  health: "sun",
  general: "muted",
};

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diffMs = Date.now() - d.getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "az önce";
  if (mins < 60) return `${mins} dk önce`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} saat önce`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} gün önce`;
  return d.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function CommunityPage() {
  const token = useAppStore((s) => s.token);
  const [category, setCategory] = useState<CommunityCategory | null>(null);
  const [expertOnly, setExpertOnly] = useState(false);

  const { posts, loading, reload } = usePosts({
    category: category ?? undefined,
    expertOnly,
  });

  const [showForm, setShowForm] = useState(false);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Topluluk Portalı
          </h1>
          <p className="text-sm text-ink/60">
            Diğer ebeveynlerle deneyim paylaş, uzmanlardan oku.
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
              <Plus className="h-3.5 w-3.5" aria-hidden /> Yeni paylaşım
            </>
          )}
        </button>
      </header>

      {showForm && token && (
        <NewPostForm
          token={token}
          onCreated={() => {
            setShowForm(false);
            reload();
          }}
        />
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-ink/55" aria-hidden /> Akış
              </CardTitle>
              <CardDescription>{posts.length} paylaşım</CardDescription>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <FilterChip
              label="Tümü"
              active={category === null && !expertOnly}
              onClick={() => {
                setCategory(null);
                setExpertOnly(false);
              }}
            />
            {CATEGORIES.map((c) => (
              <FilterChip
                key={c}
                label={CATEGORY_LABELS[c]}
                active={category === c}
                onClick={() => {
                  setCategory(c);
                  setExpertOnly(false);
                }}
              />
            ))}
            <FilterChip
              label="Uzman içerikleri"
              active={expertOnly}
              icon={<BadgeCheck className="h-3 w-3" aria-hidden />}
              onClick={() => {
                setExpertOnly((v) => !v);
                setCategory(null);
              }}
            />
          </div>
        </CardHeader>

        <CardContent>
          {loading && posts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
            </div>
          ) : posts.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-12 text-center text-sm text-ink/55">
              Bu filtrede paylaşım yok. İlk soruyu sen sor!
            </p>
          ) : (
            <ul className="space-y-3">
              {posts.map((p) => (
                <PostRow key={p.id} post={p} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
  icon,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition",
        active
          ? "border-sage/60 bg-sage/10 text-ink"
          : "border-ink/10 bg-cashmere text-ink/65 hover:border-sage/30"
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function PostRow({ post }: { post: CommunityPost }) {
  return (
    <li>
      <Link
        href={`/community/${post.id}`}
        className="block rounded-md border border-ink/5 bg-cashmere p-4 transition hover:border-sage/30"
      >
        <div className="flex items-start gap-3">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-cashmere",
              post.isExpert ? "bg-sage" : "bg-serene"
            )}
            aria-hidden
          >
            {post.author.name.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={CATEGORY_TONE[post.category]}>
                {CATEGORY_LABELS[post.category]}
              </Badge>
              {post.isExpert && (
                <span className="inline-flex items-center gap-1 rounded-md bg-sage/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sage">
                  <BadgeCheck className="h-3 w-3" aria-hidden />
                  Uzman
                </span>
              )}
              <span className="text-xs text-ink/45">
                {post.author.name} · {formatRelative(post.createdAt)}
              </span>
            </div>
            <p className="mt-1.5 font-heading text-base font-semibold text-ink">
              {post.title}
            </p>
            <p className="mt-1 line-clamp-2 text-sm text-ink/70">{post.body}</p>
            <div className="mt-2 flex items-center gap-3 text-xs text-ink/50">
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3" aria-hidden />
                {post.commentsCount} yorum
              </span>
            </div>
          </div>
        </div>
      </Link>
    </li>
  );
}

function NewPostForm({
  token,
  onCreated,
}: {
  token: string;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<CommunityCategory>("general");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createPost(token, { title, body, category });
      setTitle("");
      setBody("");
      setCategory("general");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Paylaşım oluşturulamadı.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Yeni paylaşım</CardTitle>
        <CardDescription>
          Bir soru sor, bir deneyim paylaş — topluluk seni görecek.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="cp-title">Başlık</Label>
            <Input
              id="cp-title"
              required
              maxLength={200}
              placeholder="Sorunu kısaca yaz..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Kategori</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={cn(
                    "rounded-md border px-2.5 py-1 text-xs font-medium transition",
                    category === c
                      ? "border-sage/60 bg-sage/10 text-ink"
                      : "border-ink/10 bg-cashmere text-ink/65 hover:border-sage/30"
                  )}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cp-body">İçerik</Label>
            <Textarea
              id="cp-body"
              required
              rows={5}
              maxLength={20_000}
              placeholder="Detayları yaz..."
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
              Paylaş
            </button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
