"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, Compass, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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
  createGuide,
  deleteGuide,
  GUIDE_CATEGORY_LABELS,
  listGuides,
  updateGuide,
  type GuideArticleSummary,
  type GuideCategory,
  type GuideInput,
} from "@/lib/api-guides";
import { useAppStore } from "@/lib/store";

const CATEGORIES: GuideCategory[] = [
  "pregnancy",
  "newborn",
  "infant",
  "older_infant",
  "toddler",
];

const EMPTY_FORM: GuideInput = {
  title: "",
  summary: "",
  body: "",
  category: "pregnancy",
};

export default function AdminGuidesPage() {
  const token = useAppStore((s) => s.token);
  const [items, setItems] = useState<GuideArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<GuideInput>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  async function refresh() {
    setLoading(true);
    setError(null);
    try {
      const rows = await listGuides();
      setItems(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Liste alınamadı.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  function startEdit(g: GuideArticleSummary) {
    setEditingId(g.id);
    setForm({
      title: g.title,
      summary: g.summary,
      body: "",
      category: g.category,
    });
    setError(null);
    // body için ayrı detay çağrısı yapmayalım; admin yeni body girer
  }

  function reset() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSubmitting(true);
    setError(null);
    try {
      if (editingId !== null) {
        const patch: Partial<GuideInput> = {
          title: form.title,
          summary: form.summary,
          category: form.category,
        };
        if (form.body.trim().length >= 20) patch.body = form.body;
        await updateGuide(token, editingId, patch);
      } else {
        await createGuide(token, form);
      }
      reset();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kaydedilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(g: GuideArticleSummary) {
    if (!token) return;
    if (!confirm(`"${g.title}" yazısı silinsin mi?`)) return;
    setError(null);
    try {
      await deleteGuide(token, g.id);
      if (editingId === g.id) reset();
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/65 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Admin paneline dön
      </Link>

      <header className="flex items-start gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-sage/15 text-sage">
          <Compass className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Rehber yazıları
          </h1>
          <p className="mt-1 text-sm text-ink/65">
            Free dahil tüm kullanıcılara açık bilgilendirici içerikler.
          </p>
        </div>
      </header>

      {error && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            {editingId !== null ? "Yazıyı düzenle" : "Yeni yazı"}
          </CardTitle>
          <CardDescription>
            Slug başlıktan otomatik üretilir; istersen düzenleme sırasında
            başlık değişirse slug da güncellenir.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="text-xs font-medium text-ink/65">Başlık</label>
              <Input
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, title: e.target.value }))
                }
                required
                minLength={3}
                maxLength={200}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/65">Özet</label>
              <Input
                value={form.summary}
                onChange={(e) =>
                  setForm((f) => ({ ...f, summary: e.target.value }))
                }
                required
                minLength={10}
                maxLength={300}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/65">
                İçerik (Markdown — `**kalın**` desteklenir)
              </label>
              <textarea
                value={form.body}
                onChange={(e) =>
                  setForm((f) => ({ ...f, body: e.target.value }))
                }
                required={editingId === null}
                minLength={editingId === null ? 20 : 0}
                rows={10}
                placeholder={
                  editingId !== null
                    ? "(Boş bırakırsan mevcut içerik korunur)"
                    : "Yazı gövdesi…"
                }
                className="mt-1 w-full rounded-md border border-ink/15 bg-cashmere px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-sage/40 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink/65">
                Kategori
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    category: e.target.value as GuideCategory,
                  }))
                }
                className="mt-1 w-full rounded-md border border-ink/15 bg-cashmere px-3 py-2 text-sm text-ink"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {GUIDE_CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-cashmere transition hover:bg-ink/85 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                )}
                {!submitting && <Plus className="h-4 w-4" aria-hidden />}
                {editingId !== null ? "Güncelle" : "Oluştur"}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={reset}
                  className="rounded-md border border-ink/15 bg-cashmere px-4 py-2 text-sm font-medium text-ink/70 hover:border-ink/30"
                >
                  Vazgeç
                </button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Mevcut yazılar ({items.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-6 text-ink/55">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            </div>
          ) : items.length === 0 ? (
            <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-8 text-center text-sm text-ink/55">
              Henüz yazı yok. Yukarıdaki formdan ekle.
            </p>
          ) : (
            <ul className="space-y-2">
              {items.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5"
                >
                  <Badge variant="default">
                    {GUIDE_CATEGORY_LABELS[g.category]}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/guides/${g.slug}`}
                      className="text-sm font-medium text-ink hover:underline"
                    >
                      {g.title}
                    </Link>
                    <p className="text-xs text-ink/55 truncate">{g.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => startEdit(g)}
                    className="rounded-md border border-ink/15 bg-cashmere px-2 py-1 text-xs font-medium text-ink/70 hover:border-sage/30"
                    aria-label="Düzenle"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(g)}
                    className="rounded-md border border-peach/40 bg-peach/15 px-2 py-1 text-xs font-medium text-ink hover:bg-peach/25"
                    aria-label="Sil"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
