"use client";

import { useCallback, useEffect, useState } from "react";
import { getTimeline, type TimelineItem } from "./api-timeline";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseTimelineResult {
  items: TimelineItem[];
  loading: boolean;
  error: string | null;
  status: number | null;
  reload: () => void;
}

export function useTimeline(babyId: string | null): UseTimelineResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();

  const [items, setItems] = useState<TimelineItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setItems([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setStatus(null);
    getTimeline(token, babyId)
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch((err: Error & { status?: number }) => {
        if (!cancelled) {
          setError(err.message);
          setStatus(err.status ?? null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hydrated, token, babyId, tick]);

  return { items, loading, error, status, reload };
}
