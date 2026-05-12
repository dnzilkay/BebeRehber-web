import { ApiError, api } from "./api";

export type BabyMemberRole = "owner" | "co_parent";

export interface BabyMember {
  userId: number;
  userName: string;
  userEmail: string;
  role: BabyMemberRole;
  createdAt: string;
}

export interface BabyInvite {
  token: string;
  url: string;
  expiresAt: string;
  createdAt: string;
}

export interface InviteAcceptResult {
  babyId: number;
  babyName: string;
}

interface ApiMember {
  user_id: number;
  user_name: string;
  user_email: string;
  role: BabyMemberRole;
  created_at: string;
}

interface ApiInvite {
  token: string;
  url: string;
  expires_at: string;
  created_at: string;
}

interface ApiAccept {
  baby_id: number;
  baby_name: string;
}

function mapMember(m: ApiMember): BabyMember {
  return {
    userId: m.user_id,
    userName: m.user_name,
    userEmail: m.user_email,
    role: m.role,
    createdAt: m.created_at,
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

export async function listMembers(
  token: string,
  babyId: string
): Promise<BabyMember[]> {
  try {
    const rows = await api.get<ApiMember[]>(`/babies/${babyId}/members`, {
      token,
    });
    return rows.map(mapMember);
  } catch (err) {
    throw humanError(err, "Üyeler alınamadı.");
  }
}

export async function createInvite(
  token: string,
  babyId: string
): Promise<BabyInvite> {
  try {
    const i = await api.post<ApiInvite>(
      `/babies/${babyId}/invites`,
      undefined,
      { token }
    );
    return {
      token: i.token,
      url: i.url,
      expiresAt: i.expires_at,
      createdAt: i.created_at,
    };
  } catch (err) {
    throw humanError(err, "Davet oluşturulamadı.");
  }
}

export async function removeMember(
  token: string,
  babyId: string,
  userId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/members/${userId}`, { token });
  } catch (err) {
    throw humanError(err, "Üye çıkarılamadı.");
  }
}

export async function acceptInvite(
  token: string,
  inviteToken: string
): Promise<InviteAcceptResult> {
  try {
    const r = await api.post<ApiAccept>(
      `/invites/accept/${inviteToken}`,
      undefined,
      { token }
    );
    return { babyId: r.baby_id, babyName: r.baby_name };
  } catch (err) {
    throw humanError(err, "Davet kabul edilemedi.");
  }
}
