"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Compass, Loader2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  GUIDE_CATEGORY_LABELS,
  listGuides,
  type GuideCategory,
  type GuideArticleSummary,
} from "@/lib/api-guides";

type Filter = GuideCategory | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tümü" },
  { value: "pregnancy", label: GUIDE_CATEGORY_LABELS.pregnancy },
  { value: "newborn", label: GUIDE_CATEGORY_LABELS.newborn },
  { value: "infant", label: GUIDE_CATEGORY_LABELS.infant },
  { value: "older_infant", label: GUIDE_CATEGORY_LABELS.older_infant },
  { value: "toddler", label: GUIDE_CATEGORY_LABELS.toddler },
];

export default function GuidesPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [items, setItems] = useState<GuideArticleSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listGuides(filter === "all" ? undefined : filter)
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filter]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="flex items-start gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-md bg-sage/15 text-sage">
          <Compass className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Rehber
          </h1>
          <p className="mt-1 text-sm text-ink/65">
            Hamilelik ve bebek gelişimi için yaşa göre düzenlenmiş kısa
            içerikler. Free dahil tüm kullanıcılar okuyabilir.
          </p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori filtreleri">
        {FILTERS.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-sage/40 bg-sage/15 text-sage"
                  : "border-ink/15 bg-cashmere text-ink/65 hover:border-sage/30"
              }`}
              aria-pressed={active}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-ink/55">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        </div>
      )}

      {error && !loading && (
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {!loading && !error && items.length === 0 && (
        <Card>
          <CardContent className="px-6 py-12 text-center text-sm text-ink/55">
            Bu kategoride henüz yazı yok.
          </CardContent>
        </Card>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((g) => (
          <li key={g.id}>
            <Link
              href={`/guides/${g.slug}`}
              className="block transition hover:-translate-y-0.5"
            >
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Badge variant="default">
                      {GUIDE_CATEGORY_LABELS[g.category]}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2">{g.title}</CardTitle>
                  <CardDescription>{g.summary}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
