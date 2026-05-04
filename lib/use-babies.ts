"use client";

import { useEffect, useRef, useState } from "react";
import { listBabies } from "./api-babies";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseBabiesResult {
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Hydrate sonrasında bebek listesini API'dan çeker ve store'a yerleştirir.
 * Her ekstra çağrı önceki sonucu kullanır; reload() ile zorlanabilir.
 */
export function useBabies(): UseBabiesResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const setBabies = useAppStore((s) => s.setBabies);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!hydrated || !token) return;
    if (loadedRef.current && tick === 0) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    listBabies(token)
      .then((rows) => {
        if (cancelled) return;
        loadedRef.current = true;
        setBabies(rows);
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
  }, [hydrated, token, tick, setBabies]);

  // Token değişirse cache'i sıfırla (logout/login)
  useEffect(() => {
    loadedRef.current = false;
  }, [token]);

  return {
    loading,
    error,
    reload: () => setTick((v) => v + 1),
  };
}
