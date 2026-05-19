import { ApiError, api } from "./api";
import { mapActor, type Actor } from "./actor";
import type { BabyRelationship } from "./api-baby-sharing";

export type ReminderKind = "vaccine" | "appointment" | "general";

export interface Reminder {
  id: number;
  babyId: number;
  title: string;
  kind: ReminderKind;
  dueAt: string;
  note: string | null;
  completedAt: string | null;
  createdAt: string;
  createdBy: Actor | null;
}

interface ApiActor {
  id: number;
  name: string;
  relationship: BabyRelationship | null;
  relationship_label: string | null;
}

interface ApiReminder {
  id: number;
  baby_id: number;
  title: string;
  kind: ReminderKind;
  due_at: string;
  note: string | null;
  completed_at: string | null;
  created_at: string;
  created_by: ApiActor | null;
}

function map(r: ApiReminder): Reminder {
  return {
    id: r.id,
    babyId: r.baby_id,
    title: r.title,
    kind: r.kind,
    dueAt: r.due_at,
    note: r.note,
    completedAt: r.completed_at,
    createdAt: r.created_at,
    createdBy: mapActor(r.created_by),
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) return new Error("Sunucuya bağlanılamadı.");
  return err instanceof Error ? err : new Error(fallback);
}

export interface ReminderInput {
  title: string;
  kind?: ReminderKind;
  dueAt: string;
  note?: string;
}

export async function listReminders(
  token: string,
  babyId: string,
  opts?: { upcoming?: boolean; kind?: ReminderKind }
): Promise<Reminder[]> {
  try {
    const query: Record<string, string | number | boolean> = {};
    if (opts?.upcoming) query.upcoming = true;
    if (opts?.kind) query.kind = opts.kind;
    const rows = await api.get<ApiReminder[]>(
      `/babies/${babyId}/reminders`,
      { token, query }
    );
    return rows.map(map);
  } catch (err) {
    throw humanError(err, "Hatırlatıcılar alınamadı.");
  }
}

export async function createReminder(
  token: string,
  babyId: string,
  input: ReminderInput
): Promise<Reminder> {
  try {
    const body = {
      title: input.title.trim(),
      kind: input.kind ?? "general",
      due_at: input.dueAt,
      note: input.note ?? null,
    };
    const r = await api.post<ApiReminder>(
      `/babies/${babyId}/reminders`,
      body,
      { token }
    );
    return map(r);
  } catch (err) {
    throw humanError(err, "Hatırlatıcı oluşturulamadı.");
  }
}

export async function toggleReminder(
  token: string,
  babyId: string,
  reminderId: number,
  completed: boolean
): Promise<Reminder> {
  try {
    const r = await api.patch<ApiReminder>(
      `/babies/${babyId}/reminders/${reminderId}`,
      { completed },
      { token }
    );
    return map(r);
  } catch (err) {
    throw humanError(err, "Hatırlatıcı güncellenemedi.");
  }
}

export async function deleteReminder(
  token: string,
  babyId: string,
  reminderId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/reminders/${reminderId}`, { token });
  } catch (err) {
    throw humanError(err, "Hatırlatıcı silinemedi.");
  }
}
