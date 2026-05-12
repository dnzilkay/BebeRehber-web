"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Loader2,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea, Label } from "@/components/ui/input";
import {
  CATEGORY_LABELS,
  createComment,
  deleteComment,
  deletePost,
  type CommunityCategory,
} from "@/lib/api-community";
import { usePost } from "@/lib/use-community";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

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

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function CommunityPostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const token = useAppStore((s) => s.token);
  const currentUser = useAppStore((s) => s.user);

  const postId = params?.id ? Number(params.id) : null;
  const { post, loading, error, status, reload } = usePost(postId);

  const isAdmin = currentUser?.role === "admin";

  async function handleDeletePost() {
    if (!token || !post) return;
    if (!confirm(`"${post.title}" paylaşımı silinsin mi?`)) return;
    try {
      await deletePost(token, post.id);
      router.replace("/community");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  async function handleDeleteComment(commentId: number) {
    if (!token) return;
    try {
      await deleteComment(token, commentId);
      reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  if (loading && !post) {
    return (
      <main className="mx-auto max-w-3xl pt-8">
        <Card>
          <CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </CardContent>
        </Card>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="mx-auto max-w-3xl space-y-3 pt-8">
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Topluluğa dön
        </Link>
        <Card>
          <CardContent className="space-y-2 py-12 text-center text-sm text-ink/60">
            <p>{error ?? "Paylaşım bulunamadı."}</p>
            {status === 404 && (
              <p className="text-xs text-ink/40">
                Bu paylaşım silinmiş veya hiç oluşturulmamış olabilir.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
    );
  }

  const canDeletePost =
    isAdmin || (currentUser && String(post.author.id) === currentUser.id);

  return (
    <main className="mx-auto max-w-3xl space-y-4">
      <Link
        href="/community"
        className="inline-flex items-center gap-1.5 text-sm text-ink/60 hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Topluluğa dön
      </Link>

      <Card>
        <CardHeader>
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
          </div>
          <CardTitle>{post.title}</CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-semibold text-cashmere",
                  post.isExpert ? "bg-sage" : "bg-serene"
                )}
                aria-hidden
              >
                {post.author.name.charAt(0).toUpperCase()}
              </span>
              {post.author.name}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden />
              {formatDate(post.createdAt)}
            </span>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink/85">
            {post.body}
          </p>
          {canDeletePost && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleDeletePost}
                className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink/65 hover:border-peach/60 hover:text-ink"
              >
                <Trash2 className="h-3 w-3" aria-hidden />
                Paylaşımı sil
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-ink/70" aria-hidden />
            Yorumlar
          </CardTitle>
          <CardDescription>{post.comments.length} yorum</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {token && (
            <CommentForm
              token={token}
              postId={post.id}
              onCreated={reload}
            />
          )}
          {post.comments.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-6 text-center text-sm text-ink/55">
              Henüz yorum yok. İlk söz senden gelsin.
            </p>
          ) : (
            <ul className="space-y-2">
              {post.comments.map((c) => {
                const canDelete =
                  isAdmin ||
                  (currentUser && String(c.author.id) === currentUser.id);
                return (
                  <li
                    key={c.id}
                    className="flex items-start gap-3 rounded-md border border-ink/5 bg-cashmere p-3"
                  >
                    <span
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-serene text-[10px] font-semibold text-cashmere"
                      aria-hidden
                    >
                      {c.author.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-xs text-ink/55">
                        <span className="font-medium text-ink/80">
                          {c.author.name}
                        </span>
                        · {formatDate(c.createdAt)}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-ink/85">
                        {c.body}
                      </p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(c.id)}
                        aria-label="Yorumu sil"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-ink/55 hover:bg-peach/30 hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

function CommentForm({
  token,
  postId,
  onCreated,
}: {
  token: string;
  postId: number;
  onCreated: () => void;
}) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      await createComment(token, postId, body);
      setBody("");
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-2 rounded-md border border-ink/10 bg-cashmere p-3"
    >
      <Label htmlFor="cm-body" className="sr-only">
        Yorum
      </Label>
      <Textarea
        id="cm-body"
        rows={3}
        maxLength={5000}
        placeholder="Yorumunu yaz..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      {error && (
        <p role="alert" className="text-xs text-peach">
          {error}
        </p>
      )}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting || !body.trim()}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-xs font-medium text-cashmere shadow-soft transition",
            (submitting || !body.trim()) && "opacity-80"
          )}
        >
          {submitting ? (
            <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
          ) : (
            <Send className="h-3 w-3" aria-hidden />
          )}
          Gönder
        </button>
      </div>
    </form>
  );
}
