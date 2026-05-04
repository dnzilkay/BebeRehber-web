"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Baby as BabyIcon, Check, ChevronsUpDown, Plus } from "lucide-react";
import { useAppStore, type Baby } from "@/lib/store";
import { babyAge, babyInitial } from "./baby-utils";
import { cn } from "@/lib/utils";

interface BabySwitcherProps {
  babies: Baby[];
  activeBabyId: string | null;
}

export function BabySwitcher({ babies, activeBabyId }: BabySwitcherProps) {
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const active = babies.find((b) => b.id === activeBabyId) ?? null;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-lg border border-ink/5 bg-cashmere p-3 text-left transition hover:border-sage/30 hover:shadow-soft"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-peach/40 font-heading text-sm font-semibold text-ink">
          {active ? babyInitial(active.name) : <BabyIcon className="h-4 w-4" aria-hidden />}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block truncate text-sm font-medium text-ink">
            {active?.name ?? "Bebek seç"}
          </span>
          <span className="block truncate text-[11px] text-ink/55">
            {active ? babyAge(active).label : "Henüz bebek yok"}
          </span>
        </span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 text-ink/40" aria-hidden />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute bottom-full left-0 z-20 mb-2 w-full overflow-hidden rounded-md border border-ink/5 bg-cashmere shadow-lift"
        >
          {babies.length === 0 ? (
            <p className="px-4 py-3 text-xs text-ink/55">Henüz bebek yok.</p>
          ) : (
            <ul className="max-h-60 overflow-y-auto py-1">
              {babies.map((b) => {
                const isActive = b.id === activeBabyId;
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveBabyId(b.id);
                        setOpen(false);
                      }}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition",
                        isActive
                          ? "bg-sage/10 text-ink"
                          : "text-ink/80 hover:bg-ink/[0.04]"
                      )}
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-peach/40 text-xs font-semibold text-ink">
                        {babyInitial(b.name)}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block truncate font-medium">{b.name}</span>
                        <span className="block truncate text-[11px] text-ink/55">
                          {babyAge(b).label}
                        </span>
                      </span>
                      {isActive && (
                        <Check className="h-3.5 w-3.5 text-sage" aria-hidden />
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="border-t border-ink/5 p-1">
            <Link
              href="/onboarding"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-sage transition hover:bg-sage/10"
            >
              <Plus className="h-4 w-4" aria-hidden /> Yeni bebek ekle
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
