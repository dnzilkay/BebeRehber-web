"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Award,
  BookOpen,
  Calendar,
  Loader2,
  Play,
  Sparkles,
  Video,
} from "lucide-react";
import { Lightbox } from "@/components/ui/lightbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTimeline } from "@/lib/use-timeline";
import { useAppStore, useActiveBaby } from "@/lib/store";
import { babyAge } from "@/components/baby/baby-utils";
import {
  CATEGORY_LABELS,
  CATEGORY_STYLES,
} from "@/lib/milestone-presets";
import type { TimelineItem } from "@/lib/api-timeline";
import { cn } from "@/lib/utils";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function TimelinePage() {
  const user = useAppStore((s) => s.user);
  const isPremium = user?.plan === "premium" || user?.role === "admin";
  const activeBaby = useActiveBaby();
  const babyId = activeBaby?.id ?? null;

  const { items, loading, error, status } = useTimeline(babyId);

  // Tarihe göre gruplar (ay-yıl başlıkları)
  const grouped = useMemo(() => {
    const groups = new Map<string, TimelineItem[]>();
    for (const it of items) {
      const d = new Date(it.date);
      const key = d.toLocaleDateString("tr-TR", {
        month: "long",
        year: "numeric",
      });
      const list = groups.get(key) ?? [];
      list.push(it);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [items]);

  if (!activeBaby) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 pt-8">
        <Card>
          <CardContent className="space-y-3 py-12 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-ink/40" aria-hidden />
            <p className="text-sm text-ink/60">
              Önce bir bebek profili ekle.
            </p>
            <Link
              href="/onboarding"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-sm font-medium text-cashmere shadow-soft hover:bg-sage/90"
            >
              Bebek ekle
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  // Backend 403 dönerse paywall göster
  if (error && status === 403) {
    return (
      <main className="mx-auto max-w-2xl pt-8">
        <PremiumGate message={error} />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold text-ink">
          Zaman Tüneli
        </h1>
        <p className="text-sm text-ink/60">
          {activeBaby.name} ·{" "}
          {babyAge({ birthDate: activeBaby.birthDate }).label} · tüm anılar ve
          gelişim notları birlikte
        </p>
      </header>

      {!isPremium && (
        // Şu anda 403 client-side de tetiklenir ama defense in depth
        <PremiumGate message="Timeline görünümü Premium pakette yer alır." />
      )}

      {loading && items.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-2 py-12 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </CardContent>
        </Card>
      ) : items.length === 0 && isPremium ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-ink/55">
            Henüz timeline'da kayıt yok. Günlük girişleri ve gelişim notları
            buraya birleşik gelir.
          </CardContent>
        </Card>
      ) : (
        grouped.map(([label, group]) => (
          <section key={label} className="space-y-3">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-ink/55">
              {label}
            </h2>
            <ul className="space-y-2">
              {group.map((it) =>
                it.kind === "journal_entry" ? (
                  <EntryRow key={`e-${it.id}`} item={it} />
                ) : (
                  <MilestoneRow key={`m-${it.id}`} item={it} />
                )
              )}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}

function PremiumGate({ message }: { message: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-sage" aria-hidden />
          Premium özelliği
        </CardTitle>
        <CardDescription>{message}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border border-sun/40 bg-gradient-to-br from-sun/30 via-cashmere to-peach/20 p-6">
          <h3 className="font-heading text-lg font-semibold text-ink">
            Tüm anılar kronolojik bir akışta.
          </h3>
          <p className="mt-1 text-sm text-ink/70">
            Bebeğinin günlük girişleri ve gelişim notlarını ay ay birlikte gör,
            timeline'ı aileyle paylaş.
          </p>
          <Link
            href="/upgrade?from=/timeline"
            className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-sage px-5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Premium'a yükselt
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function EntryRow({
  item,
}: {
  item: Extract<TimelineItem, { kind: "journal_entry" }>;
}) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  return (
    <li className="rounded-md border border-ink/5 bg-cashmere p-4">
      <div className="flex items-center gap-2">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-peach/30">
          <BookOpen className="h-3.5 w-3.5 text-ink/80" aria-hidden />
        </span>
        <p className="flex-1 font-heading text-base font-semibold text-ink">
          {item.title}
        </p>
      </div>
      <p className="mt-1 flex items-center gap-3 text-xs text-ink/55">
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" aria-hidden />
          {formatDate(item.date)}
        </span>
        {item.albumName && (
          <span className="rounded-md bg-ink/[0.04] px-1.5 py-0.5">
            {item.albumName}
          </span>
        )}
      </p>
      {item.body && (
        <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">
          {item.body}
        </p>
      )}
      {item.media.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2 md:grid-cols-5">
          {item.media.map((m, i) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setLightboxIndex(i)}
              aria-label={
                m.kind === "image" ? "Fotoğrafı büyüt" : "Videoyu oynat"
              }
              className="group relative aspect-square overflow-hidden rounded-md border border-ink/5 bg-ink/[0.03] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
            >
              {m.kind === "image" ? (
                <Image
                  src={m.url}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 33vw, 20vw"
                  unoptimized
                  className="object-cover transition group-hover:scale-105"
                />
              ) : (
                <>
                  <video
                    src={m.url}
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-ink/30 transition group-hover:bg-ink/40">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cashmere/90 text-ink shadow-soft">
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                    </span>
                  </span>
                  <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-ink/55 px-1.5 py-0.5 text-[10px] font-semibold text-cashmere">
                    <Video className="h-2.5 w-2.5" aria-hidden /> Video
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && item.media.length > 0 && (
        <Lightbox
          media={item.media.map((m) => ({
            id: m.id,
            url: m.url,
            kind: m.kind,
            alt: item.title,
          }))}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </li>
  );
}

function MilestoneRow({
  item,
}: {
  item: Extract<TimelineItem, { kind: "milestone" }>;
}) {
  const style = CATEGORY_STYLES[item.category];
  return (
    <li className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5">
      <span
        className={cn(
          "inline-flex h-7 w-7 items-center justify-center rounded-md",
          style.chip
        )}
      >
        <Award className="h-3.5 w-3.5" aria-hidden />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-ink">{item.title}</p>
          <span
            className={cn(
              "shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
              style.chip
            )}
          >
            {CATEGORY_LABELS[item.category]}
          </span>
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink/55">
          <Calendar className="h-3 w-3" aria-hidden />
          {formatDate(item.date)}
          {item.note && (
            <span className="ml-1 truncate text-ink/40">· {item.note}</span>
          )}
        </p>
      </div>
    </li>
  );
}
