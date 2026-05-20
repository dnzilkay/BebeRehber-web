"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Crown,
  Loader2,
  MessageCircle,
  Plus,
  ShieldCheck,
  Trash2,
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
  deletePost,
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

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function SocialPage() {
  const user = useAppStore((s) => s.user);
  const token = useAppStore((s) => s.token);

  const isAdmin = user?.role === "admin";
  const isPremium = user?.plan === "premium" || isAdmin;

  // Free kullanıcı — paywall
  if (user && !isPremium) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-sun/40">
          <Crown className="h-7 w-7 text-ink/70" aria-hidden />
        </span>
        <h2 className="mt-5 font-heading text-xl font-semibold text-ink">
          Premium özellik
        </h2>
        <p className="mt-2 text-sm text-ink/60">
          Paylaşımlarını yönetmek için Premium üyelik gereklidir.
        </p>
        <a
          href="/upgrade"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-sage px-6 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
        >
          <Crown className="h-4 w-4" aria-hidden />
          Premium'a yükselt
        </a>
      </div>
    );
  }

  return isAdmin ? (
    <AdminView token={token!} />
  ) : (
    <UserView token={token!} userId={user!.id} />
  );
}

// ─────────────────────────────────────────────
// Admin: tüm paylaşımlar + moderasyon
// ─────────────────────────────────────────────

function AdminView({ token }: { token: string }) {
  const { posts, loading, reload } = usePosts();
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const byCategory = CATEGORIES.reduce<Record<string, number>>(
    (acc, c) => {
      acc[c] = posts.filter((p) => p.category === c).length;
      return acc;
    },
    {}
  );
  const expertCount = posts.filter((p) => p.isExpert).length;

  async function handleDelete(postId: number) {
    if (!confirm("Bu paylaşımı silmek istediğinizden emin misiniz?")) return;
    setDeletingId(postId);
    setError(null);
    try {
      await deletePost(token, postId);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silinemedi.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Sosyal Medya Yönetimi
          </h1>
          <p className="text-sm text-ink/60">
            Tüm topluluk paylaşımlarını görüntüle ve yönet.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md bg-sun/40 px-2.5 py-1 text-xs font-semibold text-ink">
          <ShieldCheck className="h-3.5 w-3.5 text-ink/70" aria-hidden />
          Admin görünümü
        </span>
      </header>

      {/* İstatistik kartları */}
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Toplam paylaşım" value={posts.length} color="sage" />
        <StatCard label="Uzman içeriği" value={expertCount} color="serene" />
        <StatCard
          label="Kategori"
          value={CATEGORIES.filter((c) => byCategory[c] > 0).length}
          color="peach"
        />
      </div>

      {/* Kategori dağılımı */}
      {posts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) =>
            byCategory[c] > 0 ? (
              <span
                key={c}
                className="inline-flex items-center gap-1 rounded-md border border-ink/10 bg-cashmere px-2.5 py-1 text-xs text-ink/70"
              >
                {CATEGORY_LABELS[c]}
                <span className="ml-0.5 font-semibold text-ink">
                  {byCategory[c]}
                </span>
              </span>
            ) : null
          )}
        </div>
      )}

      {error && (
        <p className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Tüm paylaşımlar</CardTitle>
          <CardDescription>{posts.length} paylaşım</CardDescription>
        </CardHeader>
        <CardContent>
          {loading && posts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Yükleniyor...
            </div>
          ) : posts.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-10 text-center text-sm text-ink/55">
              Henüz topluluk paylaşımı yok.
            </p>
          ) : (
            <ul className="divide-y divide-ink/5">
              {posts.map((post) => (
                <PostRow
                  key={post.id}
                  post={post}
                  canDelete
                  deleting={deletingId === post.id}
                  onDelete={() => handleDelete(post.id)}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// Premium kullanıcı: kendi paylaşımları
// ─────────────────────────────────────────────

function UserView({ token, userId }: { token: string; userId: string }) {
  const { posts: allPosts, loading, reload } = usePosts();
  const myPosts = allPosts.filter((p) => String(p.author.id) === userId);

  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleDelete(postId: number) {
    if (!confirm("Bu paylaşımı silmek istediğinizden emin misiniz?")) return;
    setDeletingId(postId);
    setError(null);
    try {
      await deletePost(token, postId);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silinemedi.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Sosyal Medya Yönetimi
          </h1>
          <p className="text-sm text-ink/60">
            Toplulukta yaptığın paylaşımları buradan yönet.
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

      {showForm && (
        <NewPostForm
          token={token}
          onCreated={() => {
            setShowForm(false);
            reload();
          }}
        />
      )}

      {error && (
        <p className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Paylaşımlarım</CardTitle>
          <CardDescription>
            {loading ? "Yükleniyor..." : `${myPosts.length} paylaşım`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading && myPosts.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink/55">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Yükleniyor...
            </div>
          ) : myPosts.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-10 text-center text-sm text-ink/55">
              Henüz paylaşım yapmadın. İlk paylaşımını oluştur!
            </p>
          ) : (
            <ul className="divide-y divide-ink/5">
              {myPosts.map((post) => (
                <PostRow
                  key={post.id}
                  post={post}
                  canDelete
                  deleting={deletingId === post.id}
                  onDelete={() => handleDelete(post.id)}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// Paylaşım satırı
// ─────────────────────────────────────────────

function PostRow({
  post,
  canDelete,
  deleting,
  onDelete,
}: {
  post: CommunityPost;
  canDelete?: boolean;
  deleting?: boolean;
  onDelete?: () => void;
}) {
  return (
    <li className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
      <span
        className={cn(
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-cashmere",
          post.isExpert ? "bg-sage" : "bg-serene"
        )}
        aria-hidden
      >
        {post.author.name.charAt(0).toUpperCase()}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default">{CATEGORY_LABELS[post.category]}</Badge>
          {post.isExpert && (
            <span className="inline-flex items-center gap-1 rounded-md bg-sage/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sage">
              <BadgeCheck className="h-3 w-3" aria-hidden />
              Uzman
            </span>
          )}
          <span className="text-xs text-ink/45">
            {post.author.name} · {formatDate(post.createdAt)}
          </span>
        </div>
        <p className="mt-1 font-heading text-sm font-semibold text-ink">
          {post.title}
        </p>
        <p className="mt-0.5 line-clamp-2 text-sm text-ink/65">{post.body}</p>
        <div className="mt-2 flex items-center gap-3 text-xs text-ink/50">
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3 w-3" aria-hidden />
            {post.commentsCount} yorum
          </span>
        </div>
      </div>

      {canDelete && (
        <button
          type="button"
          disabled={deleting}
          onClick={onDelete}
          aria-label="Paylaşımı sil"
          className="ml-2 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-ink/10 text-ink/40 transition hover:border-peach/50 hover:bg-peach/10 hover:text-peach disabled:opacity-50"
        >
          {deleting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
          )}
        </button>
      )}
    </li>
  );
}

// ─────────────────────────────────────────────
// İstatistik kartı
// ─────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: "sage" | "serene" | "peach";
}) {
  const bg = {
    sage: "bg-sage/10",
    serene: "bg-serene/20",
    peach: "bg-peach/20",
  }[color];

  return (
    <div className={cn("rounded-lg p-4", bg)}>
      <p className="text-2xl font-heading font-bold text-ink">{value}</p>
      <p className="mt-0.5 text-xs text-ink/60">{label}</p>
    </div>
  );
}

// ─────────────────────────────────────────────
// Yeni paylaşım formu
// ─────────────────────────────────────────────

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
          Bir soru sor veya deneyim paylaş — topluluk görecek.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="sm-title">Başlık</Label>
            <Input
              id="sm-title"
              required
              maxLength={200}
              placeholder="Sorunu veya deneyimini kısaca yaz..."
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
            <Label htmlFor="sm-body">İçerik</Label>
            <Textarea
              id="sm-body"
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
