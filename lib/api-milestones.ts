import { ApiError, api } from "./api";
import { mapActor, type Actor } from "./actor";
import type { BabyRelationship } from "./api-baby-sharing";
import type { MilestoneCategory } from "./milestone-presets";

export interface Milestone {
  id: number;
  babyId: number;
  presetId: string | null;
  title: string;
  category: MilestoneCategory;
  reachedOn: string; // YYYY-MM-DD
  note: string | null;
  createdAt: string;
  createdBy: Actor | null;
}

interface ApiActor {
  id: number;
  name: string;
  relationship: BabyRelationship | null;
  relationship_label: string | null;
}

interface ApiMilestone {
  id: number;
  baby_id: number;
  preset_id: string | null;
  title: string;
  category: MilestoneCategory;
  reached_on: string;
  note: string | null;
  created_at: string;
  created_by: ApiActor | null;
}

function map(m: ApiMilestone): Milestone {
  return {
    id: m.id,
    babyId: m.baby_id,
    presetId: m.preset_id,
    title: m.title,
    category: m.category,
    reachedOn: m.reached_on,
    note: m.note,
    createdAt: m.created_at,
    createdBy: mapActor(m.created_by),
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) return new Error("Sunucuya bağlanılamadı.");
  return err instanceof Error ? err : new Error(fallback);
}

export interface MilestoneInput {
  presetId?: string | null;
  title: string;
  category?: MilestoneCategory;
  reachedOn: string;
  note?: string | null;
}

export async function listMilestones(
  token: string,
  babyId: string,
  opts?: { category?: MilestoneCategory; limit?: number }
): Promise<Milestone[]> {
  try {
    const query: Record<string, string | number | boolean> = {};
    if (opts?.category) query.category = opts.category;
    if (opts?.limit != null) query.limit = opts.limit;
    const rows = await api.get<ApiMilestone[]>(
      `/babies/${babyId}/milestones`,
      { token, query }
    );
    return rows.map(map);
  } catch (err) {
    throw humanError(err, "Gelişim notları alınamadı.");
  }
}

export async function createMilestone(
  token: string,
  babyId: string,
  input: MilestoneInput
): Promise<Milestone> {
  try {
    const body = {
      preset_id: input.presetId ?? null,
      title: input.title.trim(),
      category: input.category ?? "other",
      reached_on: input.reachedOn,
      note: input.note ?? null,
    };
    const m = await api.post<ApiMilestone>(
      `/babies/${babyId}/milestones`,
      body,
      { token }
    );
    return map(m);
  } catch (err) {
    throw humanError(err, "Gelişim notu oluşturulamadı.");
  }
}

export async function deleteMilestone(
  token: string,
  babyId: string,
  milestoneId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/milestones/${milestoneId}`, { token });
  } catch (err) {
    throw humanError(err, "Gelişim notu silinemedi.");
  }
}
