"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  Calendar,
  Loader2,
  Plus,
  Sparkles,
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
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { useMilestones } from "@/lib/use-milestones";
import {
  createMilestone,
  deleteMilestone,
  type Milestone,
} from "@/lib/api-milestones";
import {
  CATEGORY_LABELS,
  CATEGORY_STYLES,
  MILESTONE_PRESETS,
  PRESET_BY_ID,
  sortPresetsByAge,
  type MilestoneCategory,
  type MilestonePreset,
} from "@/lib/milestone-presets";
import { babyAge } from "@/components/baby/baby-utils";
import type { Baby } from "@/lib/store";
import { cn } from "@/lib/utils";

interface MilestonesCardProps {
  baby: Pick<Baby, "id" | "birthDate">;
}

const FREE_LIMIT = 5;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function MilestonesCard({ baby }: MilestonesCardProps) {
  const token = useAppStore((s) => s.token);
  const user = useAppStore((s) => s.user);
  const isPremium = user?.plan === "premium" || user?.role === "admin";

  // Free kullanıcı için backend tarafında limit; Premium için tamamı.
  const limit = isPremium ? undefined : FREE_LIMIT;
  const { milestones, loading, error, reload } = useMilestones(baby.id, { limit });

  const ageMonths = useMemo(
    () => babyAge({ birthDate: baby.birthDate }).ageMonths,
    [baby.birthDate]
  );

  const presets = useMemo(
    () => sortPresetsByAge(MILESTONE_PRESETS, ageMonths),
    [ageMonths]
  );

  // Halihazırda kaydedilmiş preset'leri "tamamlandı" diye işaretlemek için
  const completedPresetIds = useMemo(
    () => new Set(milestones.map((m) => m.presetId).filter(Boolean) as string[]),
    [milestones]
  );

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customCategory, setCustomCategory] = useState<MilestoneCategory>("other");
  const [reachedOn, setReachedOn] = useState(todayIso());
  const [note, setNote] = useState("");

  function resetForm() {
    setSelectedPresetId(null);
    setCustomTitle("");
    setCustomCategory("other");
    setReachedOn(todayIso());
    setNote("");
    setFormError(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setFormError(null);

    let title: string;
    let category: MilestoneCategory;
    let presetId: string | null;

    if (selectedPresetId) {
      const p = PRESET_BY_ID[selectedPresetId];
      title = p.title;
      category = p.category;
      presetId = p.id;
    } else {
      const t = customTitle.trim();
      if (!t) {
        setFormError("Bir başlık gir veya listeden bir milestone seç.");
        return;
      }
      title = t;
      category = customCategory;
      presetId = null;
    }

    setSubmitting(true);
    try {
      await createMilestone(token, baby.id, {
        presetId,
        title,
        category,
        reachedOn,
        note: note.trim() || null,
      });
      resetForm();
      setShowForm(false);
      reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(m: Milestone) {
    if (!token) return;
    if (!confirm(`"${m.title}" silinsin mi?`)) return;
    setFormError(null);
    try {
      await deleteMilestone(token, baby.id, m.id);
      reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Gelişim notları</CardTitle>
            <CardDescription>
              {isPremium
                ? "Bebeğinin kilometre taşları — kronolojik timeline"
                : `Bebeğinin son ${FREE_LIMIT} kilometre taşı`}
            </CardDescription>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-cashmere px-3 py-1.5 text-xs font-medium text-ink/70 transition hover:border-sage/40 hover:text-ink"
          >
            {showForm ? (
              <>
                <X className="h-3 w-3" aria-hidden /> Vazgeç
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" aria-hidden /> Ekle
              </>
            )}
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {showForm && (
          <form
            onSubmit={handleAdd}
            className="space-y-4 rounded-md border border-ink/10 bg-cashmere p-4"
          >
            <PresetGrid
              presets={presets}
              selectedId={selectedPresetId}
              onSelect={setSelectedPresetId}
              completed={completedPresetIds}
              ageMonths={ageMonths}
            />

            {selectedPresetId === null && (
              <div className="space-y-3 border-t border-ink/5 pt-4">
                <div className="space-y-1.5">
                  <Label htmlFor="ms-title">Diğer (serbest metin)</Label>
                  <Input
                    id="ms-title"
                    maxLength={160}
                    placeholder="Örn. ilk kez köpeğe el salladı"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                  />
                </div>
                {isPremium && (
                  <div className="space-y-1.5">
                    <Label>Kategori</Label>
                    <div className="flex flex-wrap gap-2">
                      {(Object.keys(CATEGORY_LABELS) as MilestoneCategory[]).map(
                        (c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setCustomCategory(c)}
                            className={cn(
                              "rounded-md border px-2.5 py-1 text-xs font-medium transition",
                              customCategory === c
                                ? "border-sage/60 bg-sage/10 text-ink"
                                : "border-ink/10 bg-cashmere text-ink/60 hover:border-sage/30"
                            )}
                          >
                            {CATEGORY_LABELS[c]}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ms-date">Tarih</Label>
                <Input
                  id="ms-date"
                  type="date"
                  required
                  max={todayIso()}
                  value={reachedOn}
                  onChange={(e) => setReachedOn(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ms-note">Not (opsiyonel)</Label>
                <Input
                  id="ms-note"
                  placeholder="Detay yaz..."
                  maxLength={500}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
              >
                {formError}
              </p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-sm font-medium text-cashmere shadow-soft transition",
                  submitting ? "opacity-80" : "hover:bg-sage/90"
                )}
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                ) : (
                  <Award className="h-3.5 w-3.5" aria-hidden />
                )}
                Kaydet
              </button>
            </div>
          </form>
        )}

        {error && (
          <p className="rounded-md border border-peach/60 bg-peach/10 px-3 py-2 text-xs text-ink/75">
            {error}
          </p>
        )}

        {formError && !showForm && (
          <p
            role="alert"
            className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
          >
            {formError}
          </p>
        )}

        {loading && milestones.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </div>
        ) : milestones.length === 0 ? (
          <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-8 text-center text-sm text-ink/55">
            Henüz gelişim notu yok. İlk kilometre taşını ekle.
          </p>
        ) : (
          <ul className="space-y-2">
            {milestones.map((m) => (
              <MilestoneRow
                key={m.id}
                milestone={m}
                showCategory={isPremium}
                onDelete={() => handleDelete(m)}
              />
            ))}
          </ul>
        )}

        {!isPremium && milestones.length >= FREE_LIMIT && (
          <Link
            href="/upgrade?from=/dashboard"
            className="flex items-center gap-2 rounded-md border border-sun/40 bg-sun/15 px-3 py-2.5 text-xs font-medium text-ink/80 transition hover:bg-sun/25"
          >
            <Sparkles className="h-3.5 w-3.5 text-ink/60" aria-hidden />
            <span className="flex-1">
              Daha fazla gelişim notu, kategori filtresi ve timeline için
              Premium'a geç.
            </span>
            <span className="text-sage">Yükselt →</span>
          </Link>
        )}
      </CardContent>
    </Card>
  );
}

function MilestoneRow({
  milestone,
  showCategory,
  onDelete,
}: {
  milestone: Milestone;
  showCategory: boolean;
  onDelete: () => void;
}) {
  const date = new Date(milestone.reachedOn);
  const style = CATEGORY_STYLES[milestone.category];

  return (
    <li className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5">
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-md", style.chip)}>
        <Award className="h-4 w-4" aria-hidden />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-ink">{milestone.title}</p>
          {showCategory && (
            <span
              className={cn(
                "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                style.chip
              )}
            >
              {CATEGORY_LABELS[milestone.category]}
            </span>
          )}
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink/55">
          <Calendar className="h-3 w-3" aria-hidden />
          {date.toLocaleDateString("tr-TR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          {milestone.note && (
            <span className="ml-1 truncate text-ink/40">· {milestone.note}</span>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Sil"
        className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-peach/30 hover:text-ink"
      >
        <Trash2 className="h-4 w-4" aria-hidden />
      </button>
    </li>
  );
}

function PresetGrid({
  presets,
  selectedId,
  onSelect,
  completed,
  ageMonths,
}: {
  presets: MilestonePreset[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  completed: Set<string>;
  ageMonths: number;
}) {
  // Yaşa yakın (yakın ±6 ay) önerileri başta gösterip "diğer" presetleri katlanmış aç.
  const near = presets.filter((p) => Math.abs(p.typicalAgeMonths - ageMonths) <= 6);
  const far = presets.filter((p) => Math.abs(p.typicalAgeMonths - ageMonths) > 6);
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? presets : near.length > 0 ? near : presets.slice(0, 12);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Bir milestone seç</Label>
        <button
          type="button"
          onClick={() => onSelect(null)}
          className={cn(
            "text-xs underline-offset-2 transition",
            selectedId === null
              ? "font-medium text-sage"
              : "text-ink/55 hover:text-ink hover:underline"
          )}
        >
          Diğer / serbest metin
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {shown.map((p) => {
          const isSelected = selectedId === p.id;
          const isDone = completed.has(p.id);
          const style = CATEGORY_STYLES[p.category];
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelect(p.id)}
              disabled={isDone}
              className={cn(
                "flex flex-col items-start gap-1 rounded-md border px-3 py-2 text-left text-xs transition",
                isSelected
                  ? "border-sage/60 bg-sage/10"
                  : isDone
                    ? "cursor-not-allowed border-ink/5 bg-ink/[0.03] opacity-50"
                    : "border-ink/10 bg-cashmere hover:border-sage/30"
              )}
            >
              <span className="flex items-center gap-1.5">
                <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
                <span className="text-[10px] uppercase tracking-wider text-ink/50">
                  ~{p.typicalAgeMonths} ay
                </span>
                {isDone && (
                  <span className="text-[10px] font-semibold text-sage">✓</span>
                )}
              </span>
              <span className="font-medium text-ink">{p.title}</span>
            </button>
          );
        })}
      </div>
      {far.length > 0 && !showAll && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="text-xs text-ink/55 underline-offset-2 hover:text-ink hover:underline"
        >
          Tümünü göster ({far.length} daha)
        </button>
      )}
    </div>
  );
}
