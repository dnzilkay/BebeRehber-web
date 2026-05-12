"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getPost,
  listPosts,
  type CommunityCategory,
  type CommunityPost,
  type CommunityPostDetail,
} from "./api-community";
import { useAppStore } from "./store";
import { useHydrated } from "./use-hydrated";

interface UsePostsResult {
  posts: CommunityPost[];
  loading: boolean;
  error: string | null;
  status: number | null;
  reload: () => void;
}

export function usePosts(opts?: {
  category?: CommunityCategory;
  expertOnly?: boolean;
}): UsePostsResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();
  const category = opts?.category;
  const expertOnly = opts?.expertOnly;

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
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
    setStatus(null);
    listPosts(token, { category, expertOnly })
      .then((rows) => {
        if (!cancelled) setPosts(rows);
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
  }, [hydrated, token, category, expertOnly, tick]);

  return { posts, loading, error, status, reload };
}

interface UsePostResult {
  post: CommunityPostDetail | null;
  loading: boolean;
  error: string | null;
  status: number | null;
  reload: () => void;
}

export function usePost(postId: number | null): UsePostResult {
  const token = useAppStore((s) => s.token);
  const hydrated = useHydrated();

  const [post, setPost] = useState<CommunityPostDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [tick, setTick] = useState(0);

  const reload = useCallback(() => setTick((v) => v + 1), []);

  useEffect(() => {
    if (!hydrated || !token || postId == null) {
      setPost(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    setStatus(null);
    getPost(token, postId)
      .then((p) => {
        if (!cancelled) setPost(p);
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
  }, [hydrated, token, postId, tick]);

  return { post, loading, error, status, reload };
}
