"use client";

import { useCallback, useEffect, useState } from "react";
import { listMembers, type BabyMember } from "./api-baby-sharing";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseBabyMembersResult {
  members: BabyMember[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useBabyMembers(babyId: string | null): UseBabyMembersResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();

  const [members, setMembers] = useState<BabyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setMembers([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listMembers(token, babyId)
      .then((rows) => {
        if (!cancelled) setMembers(rows);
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
  }, [hydrated, token, babyId, tick]);

  return { members, loading, error, reload };
}
