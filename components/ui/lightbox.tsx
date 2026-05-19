"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

export interface LightboxMedia {
  id: number | string;
  url: string;
  kind: "image" | "video";
  alt?: string;
}

interface LightboxProps {
  media: LightboxMedia[];
  index: number;
  onClose: () => void;
  onIndexChange: (next: number) => void;
}

/**
 * Tam ekran (modal) görsel/video önizleyici.
 * - Esc kapatır
 * - Sol/sağ ok tuşları (varsa) önceki/sonraki medyaya geçer
 * - Arka plan tıklamasıyla kapanır, içerik tıklamasıyla kapanmaz
 */
export function Lightbox({ media, index, onClose, onIndexChange }: LightboxProps) {
  const current = media[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < media.length - 1)
        onIndexChange(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onIndexChange(index - 1);
    }
    document.addEventListener("keydown", onKey);
    // Body scroll lock
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = original;
    };
  }, [index, media.length, onClose, onIndexChange]);

  if (!current) return null;

  const canPrev = index > 0;
  const canNext = index < media.length - 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Medya önizleme"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 px-4 py-6 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Kapat"
        className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-cashmere/10 text-cashmere transition hover:bg-cashmere/20"
      >
        <X className="h-5 w-5" aria-hidden />
      </button>

      {canPrev && (
        <button
          type="button"
          onClick={() => onIndexChange(index - 1)}
          aria-label="Önceki"
          className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cashmere/10 text-cashmere transition hover:bg-cashmere/20 sm:left-4"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden />
        </button>
      )}

      {canNext && (
        <button
          type="button"
          onClick={() => onIndexChange(index + 1)}
          aria-label="Sonraki"
          className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cashmere/10 text-cashmere transition hover:bg-cashmere/20 sm:right-4"
        >
          <ChevronRight className="h-6 w-6" aria-hidden />
        </button>
      )}

      <div
        className="relative flex max-h-[88vh] max-w-5xl items-center justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {current.kind === "image" ? (
          <Image
            src={current.url}
            alt={current.alt ?? ""}
            width={1600}
            height={1200}
            unoptimized
            className="max-h-[88vh] w-auto rounded-md object-contain"
            priority
          />
        ) : (
          <video
            src={current.url}
            controls
            autoPlay
            playsInline
            className="max-h-[88vh] w-auto rounded-md"
          />
        )}
      </div>

      {media.length > 1 && (
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md bg-cashmere/10 px-3 py-1 text-xs font-medium text-cashmere">
          {index + 1} / {media.length}
        </span>
      )}
    </div>
  );
}
