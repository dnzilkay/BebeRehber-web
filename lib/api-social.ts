import { ApiError, api } from "./api";

export type SocialPlatform = "instagram" | "tiktok" | "x" | "facebook";
export type SocialPostStatus = "draft" | "scheduled" | "published";

export const PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  facebook: "Facebook",
};

export const STATUS_LABELS: Record<SocialPostStatus, string> = {
  draft: "Taslak",
  scheduled: "Planlandı",
  published: "Yayında",
};

export interface SocialPost {
  id: number;
  platform: SocialPlatform;
  title: string;
  body: string;
  imageUrl: string | null;
  scheduledFor: string | null;
  status: SocialPostStatus;
  likes: number;
  commentsCount: number;
  shares: number;
  reach: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SocialStats {
  totalPosts: number;
  drafts: number;
  scheduled: number;
  published: number;
  totalReach: number;
  totalEngagement: number;
}

interface ApiPost {
  id: number;
  platform: SocialPlatform;
  title: string;
  body: string;
  image_url: string | null;
  scheduled_for: string | null;
  status: SocialPostStatus;
  likes: number;
  comments_count: number;
  shares: number;
  reach: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

interface ApiStats {
  total_posts: number;
  drafts: number;
  scheduled: number;
  published: number;
  total_reach: number;
  total_engagement: number;
}

function mapPost(p: ApiPost): SocialPost {
  return {
    id: p.id,
    platform: p.platform,
    title: p.title,
    body: p.body,
    imageUrl: p.image_url,
    scheduledFor: p.scheduled_for,
    status: p.status,
    likes: p.likes,
    commentsCount: p.comments_count,
    shares: p.shares,
    reach: p.reach,
    publishedAt: p.published_at,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  };
}

function mapStats(s: ApiStats): SocialStats {
  return {
    totalPosts: s.total_posts,
    drafts: s.drafts,
    scheduled: s.scheduled,
    published: s.published,
    totalReach: s.total_reach,
    totalEngagement: s.total_engagement,
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) {
    const e = new Error(err.message || fallback);
    (e as Error & { status?: number }).status = err.status;
    return e;
  }
  if (err instanceof TypeError) return new Error("Sunucuya bağlanılamadı.");
  return err instanceof Error ? err : new Error(fallback);
}

export async function listSocialPosts(
  token: string,
  opts?: { platform?: SocialPlatform; status?: SocialPostStatus }
): Promise<SocialPost[]> {
  try {
    const query: Record<string, string> = {};
    if (opts?.platform) query.platform = opts.platform;
    if (opts?.status) query.status = opts.status;
    const rows = await api.get<ApiPost[]>("/admin/social-posts", {
      token,
      query,
    });
    return rows.map(mapPost);
  } catch (err) {
    throw humanError(err, "İçerikler alınamadı.");
  }
}

export interface SocialPostInput {
  platform: SocialPlatform;
  title: string;
  body?: string;
  imageUrl?: string | null;
  scheduledFor?: string | null;
  status?: SocialPostStatus;
}

export async function createSocialPost(
  token: string,
  input: SocialPostInput
): Promise<SocialPost> {
  try {
    const body = {
      platform: input.platform,
      title: input.title.trim(),
      body: input.body ?? "",
      image_url: input.imageUrl ?? null,
      scheduled_for: input.scheduledFor ?? null,
      status: input.status ?? "draft",
    };
    const p = await api.post<ApiPost>("/admin/social-posts", body, { token });
    return mapPost(p);
  } catch (err) {
    throw humanError(err, "İçerik oluşturulamadı.");
  }
}

export interface SocialPostUpdate {
  platform?: SocialPlatform;
  title?: string;
  body?: string;
  imageUrl?: string | null;
  scheduledFor?: string | null;
  status?: SocialPostStatus;
  likes?: number;
  commentsCount?: number;
  shares?: number;
  reach?: number;
}

export async function updateSocialPost(
  token: string,
  postId: number,
  update: SocialPostUpdate
): Promise<SocialPost> {
  try {
    const body: Record<string, unknown> = {};
    if (update.platform !== undefined) body.platform = update.platform;
    if (update.title !== undefined) body.title = update.title.trim();
    if (update.body !== undefined) body.body = update.body;
    if (update.imageUrl !== undefined) body.image_url = update.imageUrl;
    if (update.scheduledFor !== undefined)
      body.scheduled_for = update.scheduledFor;
    if (update.status !== undefined) body.status = update.status;
    if (update.likes !== undefined) body.likes = update.likes;
    if (update.commentsCount !== undefined)
      body.comments_count = update.commentsCount;
    if (update.shares !== undefined) body.shares = update.shares;
    if (update.reach !== undefined) body.reach = update.reach;
    const p = await api.patch<ApiPost>(
      `/admin/social-posts/${postId}`,
      body,
      { token }
    );
    return mapPost(p);
  } catch (err) {
    throw humanError(err, "İçerik güncellenemedi.");
  }
}

export async function deleteSocialPost(
  token: string,
  postId: number
): Promise<void> {
  try {
    await api.delete(`/admin/social-posts/${postId}`, { token });
  } catch (err) {
    throw humanError(err, "İçerik silinemedi.");
  }
}

export async function getSocialStats(token: string): Promise<SocialStats> {
  try {
    const s = await api.get<ApiStats>("/admin/social-posts/stats", {
      token,
    });
    return mapStats(s);
  } catch (err) {
    throw humanError(err, "İstatistikler alınamadı.");
  }
}
