import { RELATIONSHIP_LABELS, type BabyRelationship } from "./api-baby-sharing";

/**
 * Bir kaydı oluşturan kullanıcının özet bilgisi. Backend ActorOut'una karşılık.
 * `relationship` aktif bebek bağlamında doldurulur.
 */
export interface Actor {
  id: number;
  name: string;
  relationship: BabyRelationship | null;
  relationshipLabel: string | null;
}

interface ApiActor {
  id: number;
  name: string;
  relationship: BabyRelationship | null;
  relationship_label: string | null;
}

export function mapActor(a: ApiActor | null | undefined): Actor | null {
  if (!a) return null;
  return {
    id: a.id,
    name: a.name,
    relationship: a.relationship,
    relationshipLabel: a.relationship_label,
  };
}

/** Görselleştirme için "Mehmet · Baba" tarzı kısa etiket */
export function actorLabel(actor: Actor | null): string | null {
  if (!actor) return null;
  if (actor.relationship === "other" && actor.relationshipLabel) {
    return `${actor.name} · ${actor.relationshipLabel}`;
  }
  if (actor.relationship) {
    return `${actor.name} · ${RELATIONSHIP_LABELS[actor.relationship]}`;
  }
  return actor.name;
}
