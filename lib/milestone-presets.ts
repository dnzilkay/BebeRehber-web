export type MilestoneCategory =
  | "motor"
  | "cognitive"
  | "social"
  | "language"
  | "physical"
  | "other";

export interface MilestonePreset {
  /** Stabil ID — backend'de saklanır */
  id: string;
  title: string;
  category: MilestoneCategory;
  /** Tipik gerçekleşme yaşı (ay olarak). Sıralama ve "yakındaki" filtrelemesi için. */
  typicalAgeMonths: number;
}

/**
 * 0–24 ay arası bebekler için yaygın gelişim kilometre taşları.
 * Sıralama: tipik yaşa göre artan.
 */
export const MILESTONE_PRESETS: MilestonePreset[] = [
  // Sosyal & duygusal
  { id: "first_smile", title: "İlk sosyal gülümseme", category: "social", typicalAgeMonths: 2 },
  { id: "stranger_anxiety", title: "Yabancı kaygısı", category: "social", typicalAgeMonths: 7 },
  { id: "waves_bye", title: "El sallayarak baybay yapar", category: "social", typicalAgeMonths: 9 },
  { id: "imitates_action", title: "Bir hareketi taklit eder", category: "social", typicalAgeMonths: 9 },

  // Motor — kaba ve ince
  { id: "head_control", title: "Başını dik tutar", category: "motor", typicalAgeMonths: 3 },
  { id: "rolls_over", title: "Yuvarlanır (sırt → karın)", category: "motor", typicalAgeMonths: 4 },
  { id: "sits_unsupported", title: "Desteksiz oturur", category: "motor", typicalAgeMonths: 6 },
  { id: "crawls", title: "Emekler", category: "motor", typicalAgeMonths: 9 },
  { id: "pulls_to_stand", title: "Tutunarak ayağa kalkar", category: "motor", typicalAgeMonths: 10 },
  { id: "first_steps", title: "İlk bağımsız adımlar", category: "motor", typicalAgeMonths: 12 },
  { id: "walks_well", title: "Düzgün yürür", category: "motor", typicalAgeMonths: 15 },
  { id: "runs", title: "Koşar", category: "motor", typicalAgeMonths: 18 },
  { id: "kicks_ball", title: "Topu tekmeler", category: "motor", typicalAgeMonths: 18 },

  // Dil
  { id: "coos", title: "Ses çıkarır / cıvıldar", category: "language", typicalAgeMonths: 3 },
  { id: "babbles", title: "Babıldar (ba-ba, ma-ma)", category: "language", typicalAgeMonths: 6 },
  { id: "first_word", title: "İlk anlamlı kelime", category: "language", typicalAgeMonths: 12 },
  { id: "follows_command", title: "Basit komutu yerine getirir", category: "language", typicalAgeMonths: 12 },
  { id: "two_word_phrase", title: "İki kelimelik cümle", category: "language", typicalAgeMonths: 18 },
  { id: "vocab_50_words", title: "50+ kelime bilir", category: "language", typicalAgeMonths: 24 },

  // Bilişsel
  { id: "object_permanence", title: "Nesne kalıcılığı", category: "cognitive", typicalAgeMonths: 8 },
  { id: "points_at_things", title: "Bir şeyleri işaret eder", category: "cognitive", typicalAgeMonths: 12 },
  { id: "pretend_play", title: "Hayalî oyun oynar", category: "cognitive", typicalAgeMonths: 18 },
  { id: "sorts_shapes", title: "Şekilleri ayırır", category: "cognitive", typicalAgeMonths: 24 },

  // Fiziksel
  { id: "sleeps_through_night", title: "Geceleri uyur", category: "physical", typicalAgeMonths: 4 },
  { id: "first_tooth", title: "İlk diş çıkar", category: "physical", typicalAgeMonths: 6 },
  { id: "starts_solids", title: "Katı gıdaya başlar", category: "physical", typicalAgeMonths: 6 },
  { id: "drinks_from_cup", title: "Bardaktan içer", category: "physical", typicalAgeMonths: 12 },
  { id: "self_feeds_spoon", title: "Kaşıkla kendisi yer", category: "physical", typicalAgeMonths: 18 },
];

export const PRESET_BY_ID: Record<string, MilestonePreset> = Object.fromEntries(
  MILESTONE_PRESETS.map((p) => [p.id, p])
);

export const CATEGORY_LABELS: Record<MilestoneCategory, string> = {
  motor: "Motor",
  cognitive: "Bilişsel",
  social: "Sosyal",
  language: "Dil",
  physical: "Fiziksel",
  other: "Diğer",
};

export const CATEGORY_STYLES: Record<MilestoneCategory, { chip: string; dot: string }> = {
  motor: { chip: "bg-sage/15 text-sage", dot: "bg-sage" },
  cognitive: { chip: "bg-serene/30 text-ink", dot: "bg-serene" },
  social: { chip: "bg-peach/40 text-ink", dot: "bg-peach" },
  language: { chip: "bg-sun/50 text-ink", dot: "bg-sun" },
  physical: { chip: "bg-ink/[0.06] text-ink/70", dot: "bg-ink/40" },
  other: { chip: "bg-ink/[0.04] text-ink/60", dot: "bg-ink/30" },
};

/**
 * Bebeğin yaşına yakın olan preset'leri öne çıkarır.
 * Tüm preset'leri döner ama "yaşa yakın" olanlar başta gelir.
 */
export function sortPresetsByAge(
  presets: MilestonePreset[],
  ageMonths: number | null
): MilestonePreset[] {
  if (ageMonths == null) return [...presets].sort((a, b) => a.typicalAgeMonths - b.typicalAgeMonths);
  return [...presets].sort((a, b) => {
    const da = Math.abs(a.typicalAgeMonths - ageMonths);
    const db = Math.abs(b.typicalAgeMonths - ageMonths);
    if (da !== db) return da - db;
    return a.typicalAgeMonths - b.typicalAgeMonths;
  });
}
