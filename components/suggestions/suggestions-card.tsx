"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertCircle, Crown, Info, Lightbulb, Loader2, Sparkles } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  listSuggestions,
  type Suggestion,
} from "@/lib/api-suggestions";
import { useAppStore } from "@/lib/store";
import { useIsEffectivelyPremium } from "@/lib/use-effective-plan";

interface SuggestionsCardProps {
  babyId: string;
}

export function SuggestionsCard({ babyId }: SuggestionsCardProps) {
  const token = useAppStore((s) => s.token);
  const user = useAppStore((s) => s.user);
  const isPremium = useIsEffectivelyPremium();

  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token || !babyId || !isPremium) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    listSuggestions(token, babyId)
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
  }, [token, babyId, isPremium]);

  if (!isPremium) {
    return (
      <Card className="border-sun/40 bg-sun/10">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sun/60 text-ink">
              <Crown className="h-5 w-5" aria-hidden />
            </span>
            <div className="flex-1">
              <CardTitle>Kişiselleştirilmiş öneriler</CardTitle>
              <CardDescription>
                Bebeğinin yaşı ve son 7 gün bakım pattern'ine göre hazırlanmış
                öneriler — Premium pakette.
              </CardDescription>
            </div>
            <Link
              href="/upgrade"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-cashmere transition hover:bg-ink/85"
            >
              Premium'a geç
            </Link>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Kişiselleştirilmiş öneriler</CardTitle>
            <CardDescription>
              Yaş ve son 7 gün pattern'ine göre — bilgi amaçlı, tıbbi tavsiye
              değildir.
            </CardDescription>
          </div>
          {loading && (
            <Loader2
              className="h-4 w-4 animate-spin text-ink/40"
              aria-hidden
            />
          )}
        </div>
      </CardHeader>
      <CardContent>
        {error && (
          <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {!error && !loading && items.length === 0 && (
          <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-6 text-center text-sm text-ink/55">
            Bu hafta için özel bir öneri yok. Düzenli kayıt tutmaya devam et.
          </p>
        )}
        {items.length > 0 && (
          <ul className="space-y-2.5">
            {items.map((s) => (
              <SuggestionRow key={s.id} suggestion={s} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function SuggestionRow({ suggestion }: { suggestion: Suggestion }) {
  const meta = describeSuggestion(suggestion);
  return (
    <li className="flex gap-3 rounded-md border border-ink/5 bg-cashmere px-4 py-3">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${meta.tone}`}
      >
        <meta.Icon className="h-4 w-4" aria-hidden />
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink">{suggestion.title}</p>
          {meta.badge && (
            <Badge variant={meta.badgeVariant}>{meta.badge}</Badge>
          )}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-ink/70">
          {suggestion.body}
        </p>
      </div>
    </li>
  );
}

function describeSuggestion(s: Suggestion) {
  if (s.severity === "watch") {
    return {
      Icon: AlertCircle,
      tone: "bg-peach/40 text-ink",
      badge: "Dikkat",
      badgeVariant: "peach" as const,
    };
  }
  if (s.category === "milestone") {
    return {
      Icon: Sparkles,
      tone: "bg-sage/15 text-sage",
      badge: "Gelişim",
      badgeVariant: "default" as const,
    };
  }
  if (s.category === "tip") {
    return {
      Icon: Lightbulb,
      tone: "bg-sun/50 text-ink",
      badge: "İpucu",
      badgeVariant: "muted" as const,
    };
  }
  return {
    Icon: Info,
    tone: "bg-serene/30 text-ink",
    badge: null,
    badgeVariant: "default" as const,
  };
}
