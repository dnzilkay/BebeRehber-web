"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getAdminStats,
  listAdminUsers,
  type AdminStats,
  type AdminUser,
  type AdminUserPlan,
} from "./api-admin";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseAdminUsersResult {
  users: AdminUser[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useAdminUsers(opts?: {
  q?: string;
  plan?: AdminUserPlan;
}): UseAdminUsersResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const q = opts?.q;
  const plan = opts?.plan;

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token) {
      setUsers([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listAdminUsers(token, { q: q || undefined, plan })
      .then((rows) => {
        if (!cancelled) setUsers(rows);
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
  }, [hydrated, token, q, plan, tick]);

  return { users, loading, error, reload };
}

interface UseAdminStatsResult {
  stats: AdminStats | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useAdminStats(): UseAdminStatsResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token) {
      setStats(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAdminStats(token)
      .then((s) => {
        if (!cancelled) setStats(s);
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
  }, [hydrated, token, tick]);

  return { stats, loading, error, reload };
}
