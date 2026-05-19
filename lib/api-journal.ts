import { ApiError, api, apiFetch, API_BASE_URL } from "./api";
import { mapActor, type Actor } from "./actor";
import type { BabyRelationship } from "./api-baby-sharing";
import { useAppStore } from "./store";

export type MediaKind = "image" | "video";

export interface Album {
  id: number;
  babyId: number;
  name: string;
  coverUrl: string | null;
  entriesCount: number;
  createdAt: string;
}

export interface MediaAsset {
  id: number;
  entryId: number;
  kind: MediaKind;
  contentType: string;
  sizeBytes: number;
  durationSec: number | null;
  url: string;
  createdAt: string;
  createdBy: Actor | null;
}

export interface JournalEntry {
  id: number;
  babyId: number;
  albumId: number | null;
  title: string;
  body: string | null;
  occurredOn: string; // YYYY-MM-DD
  createdAt: string;
  createdBy: Actor | null;
  media: MediaAsset[];
}

// --- API DTO ---

interface ApiAlbum {
  id: number;
  baby_id: number;
  name: string;
  cover_url: string | null;
  entries_count: number;
  created_at: string;
}

interface ApiActor {
  id: number;
  name: string;
  relationship: BabyRelationship | null;
  relationship_label: string | null;
}

interface ApiMedia {
  id: number;
  entry_id: number;
  kind: MediaKind;
  content_type: string;
  size_bytes: number;
  duration_sec: number | null;
  url: string;
  created_at: string;
  created_by: ApiActor | null;
}

interface ApiEntry {
  id: number;
  baby_id: number;
  album_id: number | null;
  title: string;
  body: string | null;
  occurred_on: string;
  created_at: string;
  created_by: ApiActor | null;
  media: ApiMedia[];
}

function mapAlbum(a: ApiAlbum): Album {
  return {
    id: a.id,
    babyId: a.baby_id,
    name: a.name,
    coverUrl: a.cover_url,
    entriesCount: a.entries_count,
    createdAt: a.created_at,
  };
}

function mapMedia(m: ApiMedia): MediaAsset {
  return {
    id: m.id,
    entryId: m.entry_id,
    kind: m.kind,
    contentType: m.content_type,
    sizeBytes: m.size_bytes,
    durationSec: m.duration_sec,
    url: m.url,
    createdAt: m.created_at,
    createdBy: mapActor(m.created_by),
  };
}

function mapEntry(e: ApiEntry): JournalEntry {
  return {
    id: e.id,
    babyId: e.baby_id,
    albumId: e.album_id,
    title: e.title,
    body: e.body,
    occurredOn: e.occurred_on,
    createdAt: e.created_at,
    createdBy: mapActor(e.created_by),
    media: e.media.map(mapMedia),
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) return new Error("Sunucuya bağlanılamadı.");
  return err instanceof Error ? err : new Error(fallback);
}

// --- Albums ---

export async function listAlbums(token: string, babyId: string): Promise<Album[]> {
  try {
    const rows = await api.get<ApiAlbum[]>(`/babies/${babyId}/albums`, { token });
    return rows.map(mapAlbum);
  } catch (err) {
    throw humanError(err, "Albümler alınamadı.");
  }
}

export async function createAlbum(
  token: string,
  babyId: string,
  name: string
): Promise<Album> {
  try {
    const a = await api.post<ApiAlbum>(
      `/babies/${babyId}/albums`,
      { name: name.trim() },
      { token }
    );
    return mapAlbum(a);
  } catch (err) {
    throw humanError(err, "Albüm oluşturulamadı.");
  }
}

export async function deleteAlbum(
  token: string,
  babyId: string,
  albumId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/albums/${albumId}`, { token });
  } catch (err) {
    throw humanError(err, "Albüm silinemedi.");
  }
}

// --- Entries ---

export interface EntryInput {
  title: string;
  body?: string | null;
  occurredOn: string;
  albumId?: number | null;
}

export async function listEntries(
  token: string,
  babyId: string,
  opts?: { albumId?: number; limit?: number }
): Promise<JournalEntry[]> {
  try {
    const query: Record<string, string | number> = {};
    if (opts?.albumId != null) query.album_id = opts.albumId;
    if (opts?.limit != null) query.limit = opts.limit;
    const rows = await api.get<ApiEntry[]>(`/babies/${babyId}/entries`, {
      token,
      query,
    });
    return rows.map(mapEntry);
  } catch (err) {
    throw humanError(err, "Günlük girişleri alınamadı.");
  }
}

export async function createEntry(
  token: string,
  babyId: string,
  input: EntryInput
): Promise<JournalEntry> {
  try {
    const body = {
      title: input.title.trim(),
      body: input.body ?? null,
      occurred_on: input.occurredOn,
      album_id: input.albumId ?? null,
    };
    const e = await api.post<ApiEntry>(`/babies/${babyId}/entries`, body, {
      token,
    });
    return mapEntry(e);
  } catch (err) {
    throw humanError(err, "Günlük girişi oluşturulamadı.");
  }
}

export async function deleteEntry(
  token: string,
  babyId: string,
  entryId: number
): Promise<void> {
  try {
    await api.delete(`/babies/${babyId}/entries/${entryId}`, { token });
  } catch (err) {
    throw humanError(err, "Günlük girişi silinemedi.");
  }
}

// --- Media upload ---

export async function uploadMedia(
  token: string,
  babyId: string,
  entryId: number,
  file: File
): Promise<MediaAsset> {
  try {
    const form = new FormData();
    form.append("file", file);
    const m = await apiFetch<ApiMedia>(
      `/babies/${babyId}/entries/${entryId}/media`,
      {
        method: "POST",
        body: form,
        token,
      }
    );
    return mapMedia(m);
  } catch (err) {
    throw humanError(err, "Medya yüklenemedi.");
  }
}

export async function deleteMedia(
  token: string,
  babyId: string,
  entryId: number,
  mediaId: number
): Promise<void> {
  try {
    await api.delete(
      `/babies/${babyId}/entries/${entryId}/media/${mediaId}`,
      { token }
    );
  } catch (err) {
    throw humanError(err, "Medya silinemedi.");
  }
}

// Re-export for convenience
export { API_BASE_URL, useAppStore };
