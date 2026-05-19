import { ApiError, api } from "./api";
import { mapActor, type Actor } from "./actor";

export type CareKind = "sleep" | "feeding" | "diaper";
export type DiaperType = "pee" | "poop" | "both";

export interface CareLog {
  id: number;
  babyId: number;
  kind: CareKind;
  startedAt: string;
  endedAt: string | null;
  amountMl: number | null;
  diaperType: DiaperType | null;
  note: string | null;
  createdAt: string;
  createdBy: Actor | null;
}

export interface CareSummary {
  sleepMinutes: number;
  feedingCount: number;
  feedingTotalMl: number;
  diaperCount: number;
}

interface ApiCareLog {
  id: number;
  baby_id: number;
  kind: CareKind;
  started_at: string;
  ended_at: string | null;
  amount_ml: number | null;
  diaper_type: DiaperType | null;
  note: string | null;
  created_at: string;
  created_by: {
    id: number;
    name: string;
    relationship: import("./api-baby-sharing").BabyRelationship | null;
    relationship_label: string | null;
  } | null;
}

interface ApiCareSummary {
  sleep_minutes: number;
  feeding_count: number;
  feeding_total_ml: number;
  diaper_count: number;
}

function mapLog(l: ApiCareLog): CareLog {
  return {
    id: l.id,
    babyId: l.baby_id,
    kind: l.kind,
    startedAt: l.started_at,
    endedAt: l.ended_at,
    amountMl: l.amount_ml,
    diaperType: l.diaper_type,
    note: l.note,
    createdAt: l.created_at,
    createdBy: mapActor(l.created_by),
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) {
    return new Error("Sunucuya bağlanılamadı. API çalışıyor mu?");
  }
  return err instanceof Error ? err : new Error(fallback);
}

export interface CareLogInput {
  kind: CareKind;
  startedAt: string;
  endedAt?: string;
  amountMl?: number;
  diaperType?: DiaperType;
  note?: string;
}

export async function listCareLogs(
  token: string,
  babyId: string,
  opts?: { kind?: CareKind; days?: number }
): Promise<CareLog[]> {
  try {
    const query: Record<string, string | number> = {};
    if (opts?.kind) query.kind = opts.kind;
    if (opts?.days) query.days = opts.days;
    const rows = await api.get<ApiCareLog[]>(`/babies/${babyId}/care-logs`, {
      token,
      query,
    });
    return rows.map(mapLog);
  } catch (err) {
    throw humanError(err, "Bakım kayıtları alınamadı.");
  }
}

export async function createCareLog(
  token: string,
  babyId: string,
  input: CareLogInput
): Promise<CareLog> {
  try {
    const body: Record<string, unknown> = {
      kind: input.kind,
      started_at: input.startedAt,
    };
    if (input.endedAt) body.ended_at = input.endedAt;
    if (input.amountMl !== undefined) body.amount_ml = input.amountMl;
    if (input.diaperType) body.diaper_type = input.diaperType;
    if (input.note) body.note = input.note;
    const created = await api.post<ApiCareLog>(
      `/babies/${babyId}/care-logs`,
      body,
      { token }
    );
    return mapLog(created);
  } catch (err) {
    throw humanError(err, "Bakım kaydı oluşturulamadı.");
  }
}

export async function deleteCareLog(
  token: string,
  babyId: string,
  logId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/care-logs/${logId}`, { token });
  } catch (err) {
    throw humanError(err, "Kayıt silinemedi.");
  }
}

export async function getCareSummary(
  token: string,
  babyId: string,
  days = 1
): Promise<CareSummary> {
  try {
    const r = await api.get<ApiCareSummary>(
      `/babies/${babyId}/care-logs/summary`,
      { token, query: { days } }
    );
    return {
      sleepMinutes: r.sleep_minutes,
      feedingCount: r.feeding_count,
      feedingTotalMl: r.feeding_total_ml,
      diaperCount: r.diaper_count,
    };
  } catch (err) {
    throw humanError(err, "Bakım özeti alınamadı.");
  }
}
