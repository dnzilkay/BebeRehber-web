"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getSocialStats,
  listSocialPosts,
  type SocialPost,
  type SocialPlatform,
  type SocialPostStatus,
  type SocialStats,
} from "./api-social";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UseSocialPostsResult {
  posts: SocialPost[];
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useSocialPosts(opts?: {
  platform?: SocialPlatform;
  status?: SocialPostStatus;
}): UseSocialPostsResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const platform = opts?.platform;
  const status = opts?.status;

  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token) {
      setPosts([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    listSocialPosts(token, { platform, status })
      .then((rows) => {
        if (!cancelled) setPosts(rows);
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
  }, [hydrated, token, platform, status, tick]);

  return { posts, loading, error, reload };
}

interface UseSocialStatsResult {
  stats: SocialStats | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useSocialStats(): UseSocialStatsResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const [stats, setStats] = useState<SocialStats | null>(null);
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
    getSocialStats(token)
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
