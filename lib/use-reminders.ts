"use client";

import { useCallback, useEffect, useState } from "react";
import { listReminders, type Reminder } from "./api-reminders";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseRemindersResult {
  reminders: Reminder[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useReminders(
  babyId: string | null,
  opts?: { upcoming?: boolean }
): UseRemindersResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const upcoming = opts?.upcoming;

  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setReminders([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listReminders(token, babyId, { upcoming })
      .then((rows) => {
        if (!cancelled) setReminders(rows);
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
  }, [hydrated, token, babyId, upcoming, tick]);

  return { reminders, loading, error, reload };
}
