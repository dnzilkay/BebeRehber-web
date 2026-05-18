import { ApiError, api } from "./api";

export type GuideCategory =
  | "pregnancy"
  | "newborn"
  | "infant"
  | "older_infant"
  | "toddler";

export const GUIDE_CATEGORY_LABELS: Record<GuideCategory, string> = {
  pregnancy: "Hamilelik",
  newborn: "0-3 ay",
  infant: "3-6 ay",
  older_infant: "6-12 ay",
  toddler: "12+ ay",
};

export interface GuideArticleSummary {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  createdAt: string;
  updatedAt: string;
}

export interface GuideArticle extends GuideArticleSummary {
  body: string;
}

interface ApiGuideSummary {
  id: number;
  slug: string;
  title: string;
  summary: string;
  category: GuideCategory;
  created_at: string;
  updated_at: string;
}

interface ApiGuide extends ApiGuideSummary {
  body: string;
}

function mapSummary(r: ApiGuideSummary): GuideArticleSummary {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    summary: r.summary,
    category: r.category,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

function humanError(err: unknown, fallback: string): Error {
  if (err instanceof ApiError) return new Error(err.message || fallback);
  if (err instanceof TypeError) {
    return new Error("Sunucuya bağlanılamadı. API çalışıyor mu?");
  }
  return err instanceof Error ? err : new Error(fallback);
}

export async function listGuides(
  category?: GuideCategory
): Promise<GuideArticleSummary[]> {
  try {
    const query: Record<string, string> = {};
    if (category) query.category = category;
    const rows = await api.get<ApiGuideSummary[]>(`/guides`, { query });
    return rows.map(mapSummary);
  } catch (err) {
    throw humanError(err, "Rehber yazıları alınamadı.");
  }
}

export async function getGuide(slug: string): Promise<GuideArticle> {
  try {
    const r = await api.get<ApiGuide>(`/guides/${slug}`);
    return { ...mapSummary(r), body: r.body };
  } catch (err) {
    throw humanError(err, "Rehber yazısı alınamadı.");
  }
}

export interface GuideInput {
  title: string;
  summary: string;
  body: string;
  category: GuideCategory;
  slug?: string;
}

export async function createGuide(
  token: string,
  input: GuideInput
): Promise<GuideArticle> {
  try {
    const r = await api.post<ApiGuide>(`/guides`, input, { token });
    return { ...mapSummary(r), body: r.body };
  } catch (err) {
    throw humanError(err, "Rehber yazısı oluşturulamadı.");
  }
}

export async function updateGuide(
  token: string,
  id: number,
  patch: Partial<GuideInput>
): Promise<GuideArticle> {
  try {
    const r = await api.patch<ApiGuide>(`/guides/${id}`, patch, { token });
    return { ...mapSummary(r), body: r.body };
  } catch (err) {
    throw humanError(err, "Rehber yazısı güncellenemedi.");
  }
}

export async function deleteGuide(token: string, id: number): Promise<void> {
  try {
    await api.delete(`/guides/${id}`, { token });
  } catch (err) {
    throw humanError(err, "Rehber yazısı silinemedi.");
  }
}
