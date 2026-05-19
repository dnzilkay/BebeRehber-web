"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Droplets,
  Loader2,
  Moon,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import {
  createCareLog,
  type CareKind,
  type CareLog,
  type DiaperType,
} from "@/lib/api-care-logs";
import { cn } from "@/lib/utils";

const DUPLICATE_WINDOW_MIN = 20;

interface CareQuickAddProps {
  babyId: string;
  onAdded: () => void;
  /**
   * Aynı türde son 20 dakika içindeki kayıtları yakalayıp "tekrar mı?"
   * uyarısı gösterebilmek için son kayıtlar (bugün yeterli).
   * Boş bırakılırsa duplicate kontrolü pas geçilir.
   */
  recentLogs?: CareLog[];
}

const KIND_OPTIONS: {
  kind: CareKind;
  label: string;
  Icon: typeof Moon;
  tone: string;
}[] = [
  { kind: "sleep", label: "Uyku", Icon: Moon, tone: "bg-sage/15 text-sage" },
  { kind: "feeding", label: "Besleme", Icon: Droplets, tone: "bg-peach/40 text-ink" },
  { kind: "diaper", label: "Bez", Icon: Sparkles, tone: "bg-serene/30 text-ink" },
];

function nowLocalIsoMinutes(): string {
  const d = new Date();
  d.setSeconds(0, 0);
  const tz = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
}

function localToUtcIso(local: string): string {
  return new Date(local).toISOString();
}

function minutesAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
}

const KIND_LABEL: Record<CareKind, string> = {
  sleep: "Uyku",
  feeding: "Besleme",
  diaper: "Bez değişimi",
};

export function CareQuickAdd({ babyId, onAdded, recentLogs }: CareQuickAddProps) {
  const token = useAppStore((s) => s.token);
  const [open, setOpen] = useState<CareKind | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [startedAt, setStartedAt] = useState(nowLocalIsoMinutes());
  const [endedAt, setEndedAt] = useState("");
  const [amountMl, setAmountMl] = useState("");
  const [diaperType, setDiaperType] = useState<DiaperType>("pee");
  const [note, setNote] = useState("");

  const dialogRef = useRef<HTMLDivElement>(null);

  // Açık olan tür için son kayıt (20 dk içinde aynı türde varsa uyar)
  const recentSameKind = useMemo(() => {
    if (!open || !recentLogs || recentLogs.length === 0) return null;
    const sorted = [...recentLogs]
      .filter((l) => l.kind === open)
      .sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      );
    const last = sorted[0];
    if (!last) return null;
    const mins = minutesAgo(last.startedAt);
    if (mins < 0 || mins > DUPLICATE_WINDOW_MIN) return null;
    return { log: last, minutesAgo: mins };
  }, [open, recentLogs]);

  useEffect(() => {
    if (!open) return;
    setStartedAt(nowLocalIsoMinutes());
    setEndedAt("");
    setAmountMl("");
    setDiaperType("pee");
    setNote("");
    setError(null);

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(null);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !open) return;
    // 20 dk içinde aynı türde kayıt varsa kullanıcıya tekrar sor
    if (recentSameKind) {
      const ok = confirm(
        `${KIND_LABEL[open]} için son kayıt ${recentSameKind.minutesAgo} dakika önce. ` +
          "Yine de yeni bir kayıt eklensin mi?"
      );
      if (!ok) return;
    }
    setError(null);
    setLoading(true);
    try {
      await createCareLog(token, babyId, {
        kind: open,
        startedAt: localToUtcIso(startedAt),
        endedAt: open === "sleep" && endedAt ? localToUtcIso(endedAt) : undefined,
        amountMl:
          open === "feeding" && amountMl ? parseInt(amountMl, 10) : undefined,
        diaperType: open === "diaper" ? diaperType : undefined,
        note: note.trim() || undefined,
      });
      setOpen(null);
      onAdded();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt eklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-2">
        {KIND_OPTIONS.map(({ kind, label, Icon, tone }) => (
          <button
            key={kind}
            type="button"
            onClick={() => setOpen(kind)}
            className="group flex flex-col items-center gap-1.5 rounded-md border border-ink/10 bg-cashmere px-3 py-3 text-center transition hover:border-sage/40 hover:shadow-soft"
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-md transition",
                tone
              )}
            >
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-xs font-medium text-ink/80">{label}</span>
          </button>
        ))}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-add-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4 py-8 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(null);
          }}
        >
          <div
            ref={dialogRef}
            className="w-full max-w-md overflow-hidden rounded-xl border border-ink/5 bg-cashmere shadow-lift"
          >
            <div className="flex items-center justify-between border-b border-ink/5 px-5 py-3">
              <h2 id="quick-add-title" className="font-heading text-base font-semibold text-ink">
                {open === "sleep" && "Uyku kaydı ekle"}
                {open === "feeding" && "Besleme kaydı ekle"}
                {open === "diaper" && "Bez değişimi ekle"}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label="Kapat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/60 hover:bg-ink/[0.04]"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {recentSameKind && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-md border border-sun/50 bg-sun/15 px-3 py-2 text-xs text-ink/80"
                >
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink/70"
                    aria-hidden
                  />
                  <span>
                    Son <strong>{KIND_LABEL[open!].toLowerCase()}</strong> kaydı{" "}
                    <strong>{recentSameKind.minutesAgo} dk</strong> önce
                    eklenmiş. Yine de eklemek istersen kaydet — emin değilsen
                    dashboardda bak.
                  </span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="started_at">
                  {open === "sleep" ? "Başlangıç" : "Saat"}
                </Label>
                <Input
                  id="started_at"
                  type="datetime-local"
                  required
                  value={startedAt}
                  onChange={(e) => setStartedAt(e.target.value)}
                />
              </div>

              {open === "sleep" && (
                <div className="space-y-1.5">
                  <Label htmlFor="ended_at">Bitiş</Label>
                  <Input
                    id="ended_at"
                    type="datetime-local"
                    required
                    value={endedAt}
                    onChange={(e) => setEndedAt(e.target.value)}
                  />
                </div>
              )}

              {open === "feeding" && (
                <div className="space-y-1.5">
                  <Label htmlFor="amount">Miktar (ml)</Label>
                  <Input
                    id="amount"
                    type="number"
                    min={0}
                    max={2000}
                    placeholder="120"
                    value={amountMl}
                    onChange={(e) => setAmountMl(e.target.value)}
                  />
                </div>
              )}

              {open === "diaper" && (
                <div className="space-y-2">
                  <Label>Tür</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { value: "pee", label: "Çiş" },
                        { value: "poop", label: "Kaka" },
                        { value: "both", label: "İkisi" },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setDiaperType(t.value)}
                        className={cn(
                          "rounded-md border px-3 py-2 text-sm font-medium transition",
                          diaperType === t.value
                            ? "border-sage/60 bg-sage/10 text-ink"
                            : "border-ink/10 bg-cashmere text-ink/70 hover:border-sage/30"
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="note">Not (opsiyonel)</Label>
                <Input
                  id="note"
                  maxLength={500}
                  placeholder="Kısa not..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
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

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setOpen(null)}
                  className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-ink/15 bg-cashmere text-sm font-medium text-ink/70 transition hover:bg-ink/[0.03]"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={cn(
                    "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-sage text-sm font-medium text-cashmere shadow-soft transition",
                    loading ? "opacity-80" : "hover:bg-sage/90"
                  )}
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Plus className="h-4 w-4" aria-hidden />
                  )}
                  Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
