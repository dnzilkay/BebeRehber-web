import { ApiError, api } from "./api";

export type BabyMemberRole = "owner" | "co_parent";

export type BabyRelationship =
  | "mother"
  | "father"
  | "caregiver"
  | "grandmother"
  | "grandfather"
  | "other";

export const RELATIONSHIP_LABELS: Record<BabyRelationship, string> = {
  mother: "Anne",
  father: "Baba",
  caregiver: "Bakıcı",
  grandmother: "Büyükanne",
  grandfather: "Büyükbaba",
  other: "Diğer",
};

export interface BabyMember {
  userId: number;
  userName: string;
  userEmail: string;
  role: BabyMemberRole;
  relationship: BabyRelationship | null;
  relationshipLabel: string | null;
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
  relationship: BabyRelationship | null;
  relationship_label: string | null;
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
    relationship: m.relationship,
    relationshipLabel: m.relationship_label,
    createdAt: m.created_at,
  };
}

export async function updateMyRelationship(
  token: string,
  babyId: string,
  input: { relationship: BabyRelationship | null; relationshipLabel?: string | null }
): Promise<BabyMember> {
  try {
    const r = await api.patch<ApiMember>(
      `/babies/${babyId}/members/me/relationship`,
      {
        relationship: input.relationship,
        relationship_label: input.relationshipLabel ?? null,
      },
      { token }
    );
    return mapMember(r);
  } catch (err) {
    throw humanError(err, "İlişki güncellenemedi.");
  }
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
