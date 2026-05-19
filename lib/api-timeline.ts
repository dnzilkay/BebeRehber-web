import { ApiError, api, API_BASE_URL } from "./api";
import type { MediaAsset } from "./api-journal";
import type { MilestoneCategory } from "./milestone-presets";

export interface TimelineEntry {
  kind: "journal_entry";
  id: number;
  date: string; // YYYY-MM-DD
  title: string;
  body: string | null;
  albumId: number | null;
  albumName: string | null;
  media: MediaAsset[];
  createdAt: string;
}

export interface TimelineMilestone {
  kind: "milestone";
  id: number;
  date: string;
  title: string;
  category: MilestoneCategory;
  presetId: string | null;
  note: string | null;
  createdAt: string;
}

export type TimelineItem = TimelineEntry | TimelineMilestone;

interface ApiMedia {
  id: number;
  entry_id: number;
  kind: "image" | "video";
  content_type: string;
  size_bytes: number;
  duration_sec: number | null;
  url: string;
  created_at: string;
}

interface ApiTimelineEntry {
  kind: "journal_entry";
  id: number;
  date: string;
  title: string;
  body: string | null;
  album_id: number | null;
  album_name: string | null;
  media: ApiMedia[];
  created_at: string;
}

interface ApiTimelineMilestone {
  kind: "milestone";
  id: number;
  date: string;
  title: string;
  category: MilestoneCategory;
  preset_id: string | null;
  note: string | null;
  created_at: string;
}

type ApiTimelineItem = ApiTimelineEntry | ApiTimelineMilestone;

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
    createdBy: null, // Timeline endpoint'i şu an actor döndürmüyor
  };
}

function mapItem(it: ApiTimelineItem): TimelineItem {
  if (it.kind === "journal_entry") {
    return {
      kind: "journal_entry",
      id: it.id,
      date: it.date,
      title: it.title,
      body: it.body,
      albumId: it.album_id,
      albumName: it.album_name,
      media: it.media.map(mapMedia),
      createdAt: it.created_at,
    };
  }
  return {
    kind: "milestone",
    id: it.id,
    date: it.date,
    title: it.title,
    category: it.category,
    presetId: it.preset_id,
    note: it.note,
    createdAt: it.created_at,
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

export async function getTimeline(
  token: string,
  babyId: string
): Promise<TimelineItem[]> {
  try {
    const rows = await api.get<ApiTimelineItem[]>(
      `/babies/${babyId}/timeline`,
      { token }
    );
    return rows.map(mapItem);
  } catch (err) {
    throw humanError(err, "Timeline alınamadı.");
  }
}

/**
 * Bebeğin tüm verisini ZIP olarak indirir ve tarayıcıda kullanıcı download'ı tetikler.
 */
export async function downloadExport(
  token: string,
  babyId: string,
  babyName: string
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/babies/${babyId}/export`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    let msg = "Yedek indirilemedi.";
    try {
      const data = await res.json();
      if (data?.detail) msg = String(data.detail);
    } catch {
      // ignore
    }
    const err = new Error(msg);
    (err as Error & { status?: number }).status = res.status;
    throw err;
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    const safeName = babyName.replace(/[^a-zA-Z0-9-_]/g, "") || "baby";
    link.download = `beberehber-${safeName}-${babyId}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } finally {
    URL.revokeObjectURL(url);
  }
}
