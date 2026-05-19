"use client";

import { useState } from "react";
import {
  Bell,
  Calendar,
  Check,
  Loader2,
  Plus,
  Stethoscope,
  Syringe,
  Trash2,
  X,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { useReminders } from "@/lib/use-reminders";
import {
  createReminder,
  deleteReminder,
  toggleReminder,
  type Reminder,
  type ReminderKind,
} from "@/lib/api-reminders";
import { cn } from "@/lib/utils";

const KIND_META: Record<ReminderKind, {
  label: string;
  Icon: typeof Bell;
  tone: string;
  badgeVariant: "default" | "peach" | "serene" | "sun" | "muted";
}> = {
  vaccine: {
    label: "Aşı",
    Icon: Syringe,
    tone: "bg-sage/15 text-sage",
    badgeVariant: "default",
  },
  appointment: {
    label: "Randevu",
    Icon: Stethoscope,
    tone: "bg-serene/30 text-ink",
    badgeVariant: "serene",
  },
  general: {
    label: "Genel",
    Icon: Bell,
    tone: "bg-peach/40 text-ink",
    badgeVariant: "peach",
  },
};

interface RemindersCardProps {
  babyId: string;
}

function nowLocalIsoMinutes(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 60); // varsayılan 1 saat sonrası
  d.setSeconds(0, 0);
  const tz = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 16);
}

export function RemindersCard({ babyId }: RemindersCardProps) {
  const token = useAppStore((s) => s.token);
  const { reminders, loading, reload } = useReminders(babyId, { upcoming: true });

  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<ReminderKind>("vaccine");
  const [dueAt, setDueAt] = useState(nowLocalIsoMinutes());
  const [note, setNote] = useState("");

  function resetForm() {
    setTitle("");
    setKind("vaccine");
    setDueAt(nowLocalIsoMinutes());
    setNote("");
    setError(null);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSubmitting(true);
    try {
      await createReminder(token, babyId, {
        title,
        kind,
        dueAt: new Date(dueAt).toISOString(),
        note: note.trim() || undefined,
      });
      resetForm();
      setShowForm(false);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleComplete(r: Reminder) {
    if (!token) return;
    setError(null);
    try {
      await toggleReminder(token, babyId, r.id, true);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Güncellenemedi.");
    }
  }

  async function handleDelete(r: Reminder) {
    if (!token) return;
    if (!confirm(`"${r.title}" hatırlatıcısı silinsin mi?`)) return;
    setError(null);
    try {
      await deleteReminder(token, babyId, r.id);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Yaklaşan hatırlatıcılar</CardTitle>
            <CardDescription>Aşı, randevu ve diğer notlar</CardDescription>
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
                <Plus className="h-3 w-3" aria-hidden /> Yeni
              </>
            )}
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {error && !showForm && (
          <p
            role="alert"
            className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
          >
            {error}
          </p>
        )}
        {showForm && (
          <form
            onSubmit={handleAdd}
            className="space-y-3 rounded-md border border-ink/10 bg-cashmere p-4"
          >
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="rem-title">Başlık</Label>
                <Input
                  id="rem-title"
                  required
                  maxLength={160}
                  placeholder="2 aylık aşıları"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rem-due">Tarih / saat</Label>
                <Input
                  id="rem-due"
                  type="datetime-local"
                  required
                  value={dueAt}
                  onChange={(e) => setDueAt(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Tür</Label>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(KIND_META) as ReminderKind[]).map((k) => {
                  const m = KIND_META[k];
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setKind(k)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition",
                        kind === k
                          ? "border-sage/60 bg-sage/10 text-ink"
                          : "border-ink/10 bg-cashmere text-ink/70 hover:border-sage/30"
                      )}
                    >
                      <m.Icon className="h-3.5 w-3.5" aria-hidden /> {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rem-note">Not (opsiyonel)</Label>
              <Input
                id="rem-note"
                placeholder="Pediatri kontrolü..."
                maxLength={500}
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
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                )}
                Hatırlatıcı ekle
              </button>
            </div>
          </form>
        )}

        {loading && reminders.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </div>
        ) : reminders.length === 0 ? (
          <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-8 text-center text-sm text-ink/55">
            Yaklaşan hatırlatıcı yok. Aşı veya randevu için yeni ekle.
          </p>
        ) : (
          <ul className="space-y-2">
            {reminders.map((r) => (
              <ReminderRow
                key={r.id}
                reminder={r}
                onComplete={() => handleComplete(r)}
                onDelete={() => handleDelete(r)}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ReminderRow({
  reminder,
  onComplete,
  onDelete,
}: {
  reminder: Reminder;
  onComplete: () => void;
  onDelete: () => void;
}) {
  const m = KIND_META[reminder.kind];
  const due = new Date(reminder.dueAt);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDay = new Date(due);
  dueDay.setHours(0, 0, 0, 0);
  const days = Math.round(
    (dueDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  let when: string;
  if (days < 0) when = `${Math.abs(days)} gün geçti`;
  else if (days === 0) when = "Bugün";
  else if (days === 1) when = "Yarın";
  else when = `${days} gün sonra`;

  const isOverdue = days < 0;

  return (
    <li className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5">
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-md",
          m.tone
        )}
      >
        <m.Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="flex-1 min-w-0">
        <p className="truncate text-sm font-medium text-ink">{reminder.title}</p>
        <p className="text-xs text-ink/55">
          <Calendar className="mr-1 inline h-3 w-3" aria-hidden />
          {due.toLocaleString("tr-TR", {
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={isOverdue ? "peach" : m.badgeVariant} className="hidden md:inline-flex">
          {when}
        </Badge>
        <button
          type="button"
          onClick={onComplete}
          aria-label="Tamamlandı olarak işaretle"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-sage/10 hover:text-sage"
        >
          <Check className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Sil"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-peach/30 hover:text-ink"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </li>
  );
}
