import { ApiError, api } from "./api";

export type SuggestionCategory =
  | "milestone"
  | "sleep"
  | "feeding"
  | "diaper"
  | "tip";

export type SuggestionSeverity = "info" | "watch" | "tip";

export interface Suggestion {
  id: string;
  category: SuggestionCategory;
  severity: SuggestionSeverity;
  title: string;
  body: string;
}

export async function listSuggestions(
  token: string,
  babyId: string
): Promise<Suggestion[]> {
  try {
    return await api.get<Suggestion[]>(`/babies/${babyId}/suggestions`, {
      token,
    });
  } catch (err) {
    if (err instanceof ApiError && err.status === 403) {
      // Premium gate — UI tarafında ayrı ele alıyoruz
      throw err;
    }
    if (err instanceof TypeError) {
      throw new Error("Sunucuya bağlanılamadı. API çalışıyor mu?");
    }
    throw err instanceof Error ? err : new Error("Öneriler alınamadı.");
  }
}
