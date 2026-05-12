"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listAlbums,
  listEntries,
  type Album,
  type JournalEntry,
} from "./api-journal";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseAlbumsResult {
  albums: Album[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useAlbums(babyId: string | null): UseAlbumsResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();

  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setAlbums([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listAlbums(token, babyId)
      .then((rows) => {
        if (!cancelled) setAlbums(rows);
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

  return { albums, loading, error, reload };
}

interface UseEntriesResult {
  entries: JournalEntry[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useEntries(
  babyId: string | null,
  opts?: { albumId?: number; limit?: number }
): UseEntriesResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const albumId = opts?.albumId;
  const limit = opts?.limit;

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || !babyId) {
      setEntries([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listEntries(token, babyId, { albumId, limit })
      .then((rows) => {
        if (!cancelled) setEntries(rows);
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
  }, [hydrated, token, babyId, albumId, limit, tick]);

  return { entries, loading, error, reload };
}
