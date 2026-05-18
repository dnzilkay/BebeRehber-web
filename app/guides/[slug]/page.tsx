"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  GUIDE_CATEGORY_LABELS,
  getGuide,
  type GuideArticle,
} from "@/lib/api-guides";

export default function GuideDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;
  const [article, setArticle] = useState<GuideArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getGuide(slug)
      .then((r) => {
        if (!cancelled) setArticle(r);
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
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-ink/55">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="mx-auto max-w-2xl pt-12">
        <p className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error ?? "Rehber yazısı bulunamadı."}
        </p>
        <Link
          href="/guides"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink/70 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Tüm yazılara dön
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/guides"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink/65 hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden /> Tüm yazılara dön
      </Link>

      <header className="space-y-3">
        <Badge variant="default">
          {GUIDE_CATEGORY_LABELS[article.category]}
        </Badge>
        <h1 className="font-heading text-3xl font-semibold text-ink">
          {article.title}
        </h1>
        <p className="text-base leading-relaxed text-ink/70">
          {article.summary}
        </p>
      </header>

      <div className="space-y-4 leading-relaxed text-ink/85">
        {article.body.split(/\n\n+/).map((paragraph, i) => (
          <p key={i} className="whitespace-pre-line">
            {renderInline(paragraph)}
          </p>
        ))}
      </div>
    </article>
  );
}

/**
 * `**bold**` markdown'ın çok basit render'ı — fancy parser yerine inline.
 */
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}
