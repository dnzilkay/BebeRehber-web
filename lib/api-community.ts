import { ApiError, api } from "./api";

export type CommunityCategory =
  | "sleep"
  | "feeding"
  | "development"
  | "health"
  | "general";

export const CATEGORY_LABELS: Record<CommunityCategory, string> = {
  sleep: "Uyku",
  feeding: "Beslenme",
  development: "Gelişim",
  health: "Sağlık",
  general: "Genel",
};

export interface CommunityAuthor {
  id: number;
  name: string;
  role: string;
}

export interface CommunityComment {
  id: number;
  postId: number;
  body: string;
  author: CommunityAuthor;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  title: string;
  body: string;
  category: CommunityCategory;
  isExpert: boolean;
  commentsCount: number;
  author: CommunityAuthor;
  createdAt: string;
}

export interface CommunityPostDetail extends CommunityPost {
  comments: CommunityComment[];
}

interface ApiAuthor {
  id: number;
  name: string;
  role: string;
}

interface ApiComment {
  id: number;
  post_id: number;
  body: string;
  author: ApiAuthor;
  created_at: string;
}

interface ApiPost {
  id: number;
  title: string;
  body: string;
  category: CommunityCategory;
  is_expert: boolean;
  comments_count: number;
  author: ApiAuthor;
  created_at: string;
}

interface ApiPostDetail extends ApiPost {
  comments: ApiComment[];
}

function mapComment(c: ApiComment): CommunityComment {
  return {
    id: c.id,
    postId: c.post_id,
    body: c.body,
    author: c.author,
    createdAt: c.created_at,
  };
}

function mapPost(p: ApiPost): CommunityPost {
  return {
    id: p.id,
    title: p.title,
    body: p.body,
    category: p.category,
    isExpert: p.is_expert,
    commentsCount: p.comments_count,
    author: p.author,
    createdAt: p.created_at,
  };
}

function mapPostDetail(p: ApiPostDetail): CommunityPostDetail {
  return {
    ...mapPost(p),
    comments: p.comments.map(mapComment),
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

export async function listPosts(
  token: string,
  opts?: { category?: CommunityCategory; expertOnly?: boolean }
): Promise<CommunityPost[]> {
  try {
    const query: Record<string, string | boolean> = {};
    if (opts?.category) query.category = opts.category;
    if (opts?.expertOnly) query.expert_only = true;
    const rows = await api.get<ApiPost[]>("/community/posts", {
      token,
      query,
    });
    return rows.map(mapPost);
  } catch (err) {
    throw humanError(err, "Topluluk akışı alınamadı.");
  }
}

export async function getPost(
  token: string,
  postId: number
): Promise<CommunityPostDetail> {
  try {
    const p = await api.get<ApiPostDetail>(`/community/posts/${postId}`, {
      token,
    });
    return mapPostDetail(p);
  } catch (err) {
    throw humanError(err, "Post alınamadı.");
  }
}

export interface PostInput {
  title: string;
  body: string;
  category: CommunityCategory;
}

export async function createPost(
  token: string,
  input: PostInput
): Promise<CommunityPost> {
  try {
    const p = await api.post<ApiPost>(
      "/community/posts",
      {
        title: input.title.trim(),
        body: input.body,
        category: input.category,
      },
      { token }
    );
    return mapPost(p);
  } catch (err) {
    throw humanError(err, "Post oluşturulamadı.");
  }
}

export async function deletePost(
  token: string,
  postId: number
): Promise<void> {
  try {
    await api.delete(`/community/posts/${postId}`, { token });
  } catch (err) {
    throw humanError(err, "Post silinemedi.");
  }
}

export async function createComment(
  token: string,
  postId: number,
  body: string
): Promise<CommunityComment> {
  try {
    const c = await api.post<ApiComment>(
      `/community/posts/${postId}/comments`,
      { body: body.trim() },
      { token }
    );
    return mapComment(c);
  } catch (err) {
    throw humanError(err, "Yorum eklenemedi.");
  }
}

export async function deleteComment(
  token: string,
  commentId: number
): Promise<void> {
  try {
    await api.delete(`/community/comments/${commentId}`, { token });
  } catch (err) {
    throw humanError(err, "Yorum silinemedi.");
  }
}
