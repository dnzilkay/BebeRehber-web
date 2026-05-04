"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listCareLogs,
  getCareSummary,
  type CareLog,
  type CareSummary,
} from "./api-care-logs";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface CareDataState {
  logs: CareLog[];
  summary: CareSummary | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useCareData(babyId: string | null, days = 7): CareDataState {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();

  const [logs, setLogs] = useState<CareLog[]>([]);
  const [summary, setSummary] = useState<CareSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setLogs([]);
      setSummary(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      listCareLogs(token, babyId, { days }),
      getCareSummary(token, babyId, days),
    ])
      .then(([rows, s]) => {
        if (cancelled) return;
        setLogs(rows);
        setSummary(s);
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
  }, [hydrated, token, babyId, days, tick]);

  return { logs, summary, loading, error, reload };
}
