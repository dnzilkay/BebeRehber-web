import { ApiError, api } from "./api";
import type { Baby } from "./store";

export type BabyGender = "girl" | "boy" | "unspecified";

interface ApiBabyOut {
  id: number;
  owner_id: number;
  owner_plan: "free" | "premium";
  name: string;
  birth_date: string;
  gender: BabyGender;
  avatar_url: string | null;
  created_at: string;
}

export interface BabyInput {
  name: string;
  birthDate: string; // ISO yyyy-mm-dd
  gender?: BabyGender;
  avatarUrl?: string | null;
}

function mapBaby(b: ApiBabyOut): Baby {
  return {
    id: String(b.id),
    name: b.name,
    birthDate: b.birth_date,
    avatar: b.avatar_url ?? undefined,
    ownerPlan: b.owner_plan,
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) {
    return new Error("Sunucuya bağlanılamadı. API çalışıyor mu?");
  }
  return err instanceof Error ? err : new Error(fallback);
}

export async function listBabies(token: string): Promise<Baby[]> {
  try {
    const rows = await api.get<ApiBabyOut[]>("/babies", { token });
    return rows.map(mapBaby);
  } catch (err) {
    throw humanError(err, "Bebek listesi alınamadı.");
  }
}

export async function createBaby(token: string, input: BabyInput): Promise<Baby> {
  try {
    const body = {
      name: input.name.trim(),
      birth_date: input.birthDate,
      gender: input.gender ?? "unspecified",
      avatar_url: input.avatarUrl ?? null,
    };
    const created = await api.post<ApiBabyOut>("/babies", body, { token });
    return mapBaby(created);
  } catch (err) {
    throw humanError(err, "Bebek profili oluşturulamadı.");
  }
}

export async function updateBaby(
  token: string,
  id: string,
  input: Partial<BabyInput>
): Promise<Baby> {
  try {
    const body: Record<string, unknown> = {};
    if (input.name !== undefined) body.name = input.name.trim();
    if (input.birthDate !== undefined) body.birth_date = input.birthDate;
    if (input.gender !== undefined) body.gender = input.gender;
    if (input.avatarUrl !== undefined) body.avatar_url = input.avatarUrl;
    const updated = await api.patch<ApiBabyOut>(`/babies/${id}`, body, { token });
    return mapBaby(updated);
  } catch (err) {
    throw humanError(err, "Bebek profili güncellenemedi.");
  }
}

export async function deleteBaby(token: string, id: string): Promise<void> {
  try {
    await api.delete(`/babies/${id}`, { token });
  } catch (err) {
    throw humanError(err, "Bebek profili silinemedi.");
  }
}
