"use client";

import { useCallback, useEffect, useState } from "react";
import { listMilestones, type Milestone } from "./api-milestones";
import type { MilestoneCategory } from "./milestone-presets";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseMilestonesResult {
  milestones: Milestone[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useMilestones(
  babyId: string | null,
  opts?: { category?: MilestoneCategory; limit?: number }
): UseMilestonesResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const category = opts?.category;
  const limit = opts?.limit;

  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setMilestones([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listMilestones(token, babyId, { category, limit })
      .then((rows) => {
        if (!cancelled) setMilestones(rows);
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
  }, [hydrated, token, babyId, category, limit, tick]);

  return { milestones, loading, error, reload };
}
