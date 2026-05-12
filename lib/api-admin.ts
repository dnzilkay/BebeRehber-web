import { ApiError, api } from "./api";

export type AdminUserPlan = "free" | "premium";
export type AdminUserRole = "user" | "admin";

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  plan: AdminUserPlan;
  role: AdminUserRole;
  isActive: boolean;
  babyCount: number;
  createdAt: string;
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  premiumUsers: number;
  adminUsers: number;
  newUsersLast7Days: number;
  totalBabies: number;
  totalJournalEntries: number;
  totalMedia: number;
  totalCommunityPosts: number;
  expertPosts: number;
  totalCommunityComments: number;
}

interface ApiUser {
  id: number;
  email: string;
  name: string;
  plan: AdminUserPlan;
  role: AdminUserRole;
  is_active: boolean;
  baby_count: number;
  created_at: string;
}

interface ApiStats {
  total_users: number;
  active_users: number;
  premium_users: number;
  admin_users: number;
  new_users_last_7_days: number;
  total_babies: number;
  total_journal_entries: number;
  total_media: number;
  total_community_posts: number;
  expert_posts: number;
  total_community_comments: number;
}

function mapUser(u: ApiUser): AdminUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    plan: u.plan,
    role: u.role,
    isActive: u.is_active,
    babyCount: u.baby_count,
    createdAt: u.created_at,
  };
}

function mapStats(s: ApiStats): AdminStats {
  return {
    totalUsers: s.total_users,
    activeUsers: s.active_users,
    premiumUsers: s.premium_users,
    adminUsers: s.admin_users,
    newUsersLast7Days: s.new_users_last_7_days,
    totalBabies: s.total_babies,
    totalJournalEntries: s.total_journal_entries,
    totalMedia: s.total_media,
    totalCommunityPosts: s.total_community_posts,
    expertPosts: s.expert_posts,
    totalCommunityComments: s.total_community_comments,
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

export async function listAdminUsers(
  token: string,
  opts?: { q?: string; plan?: AdminUserPlan; limit?: number; offset?: number }
): Promise<AdminUser[]> {
  try {
    const query: Record<string, string | number> = {};
    if (opts?.q) query.q = opts.q;
    if (opts?.plan) query.plan = opts.plan;
    if (opts?.limit != null) query.limit = opts.limit;
    if (opts?.offset != null) query.offset = opts.offset;
    const rows = await api.get<ApiUser[]>("/admin/users", { token, query });
    return rows.map(mapUser);
  } catch (err) {
    throw humanError(err, "Kullanıcılar alınamadı.");
  }
}

export interface AdminUserUpdate {
  plan?: AdminUserPlan;
  role?: AdminUserRole;
  isActive?: boolean;
  name?: string;
}

export async function updateAdminUser(
  token: string,
  userId: number,
  update: AdminUserUpdate
): Promise<AdminUser> {
  try {
    const body: Record<string, unknown> = {};
    if (update.plan !== undefined) body.plan = update.plan;
    if (update.role !== undefined) body.role = update.role;
    if (update.isActive !== undefined) body.is_active = update.isActive;
    if (update.name !== undefined) body.name = update.name;
    const u = await api.patch<ApiUser>(`/admin/users/${userId}`, body, {
      token,
    });
    return mapUser(u);
  } catch (err) {
    throw humanError(err, "Kullanıcı güncellenemedi.");
  }
}

export async function deleteAdminUser(
  token: string,
  userId: number
): Promise<void> {
  try {
    await api.delete(`/admin/users/${userId}`, { token });
  } catch (err) {
    throw humanError(err, "Kullanıcı silinemedi.");
  }
}

export async function getAdminStats(token: string): Promise<AdminStats> {
  try {
    const s = await api.get<ApiStats>("/admin/stats", { token });
    return mapStats(s);
  } catch (err) {
    throw humanError(err, "İstatistikler alınamadı.");
  }
}
