export interface SleepEntry {
  date: string;
  hours: number;
  quality: "low" | "ok" | "good";
}

export interface FeedingEntry {
  date: string;
  count: number;
  totalMl: number;
}

export interface MilestoneEntry {
  id: string;
  title: string;
  date: string;
  category: "motor" | "language" | "social" | "growth";
}

export const mockSleep: SleepEntry[] = [
  { date: "Pzt", hours: 11.5, quality: "ok" },
  { date: "Sal", hours: 12.2, quality: "good" },
  { date: "Çar", hours: 10.8, quality: "ok" },
  { date: "Per", hours: 13.1, quality: "good" },
  { date: "Cum", hours: 11.0, quality: "ok" },
  { date: "Cmt", hours: 13.5, quality: "good" },
  { date: "Paz", hours: 12.8, quality: "good" },
];

export const mockFeeding: FeedingEntry[] = [
  { date: "Pzt", count: 7, totalMl: 720 },
  { date: "Sal", count: 8, totalMl: 800 },
  { date: "Çar", count: 6, totalMl: 660 },
  { date: "Per", count: 7, totalMl: 740 },
  { date: "Cum", count: 8, totalMl: 820 },
  { date: "Cmt", count: 7, totalMl: 760 },
  { date: "Paz", count: 8, totalMl: 800 },
];

export const mockMilestones: MilestoneEntry[] = [
  {
    id: "m1",
    title: "İlk gülümseme",
    date: "2026-04-12",
    category: "social",
  },
  {
    id: "m2",
    title: "Başını dik tutmaya başladı",
    date: "2026-04-21",
    category: "motor",
  },
  {
    id: "m3",
    title: "Agulama sesleri çıkardı",
    date: "2026-04-29",
    category: "language",
  },
];

export const mockBabyProfile = {
  id: "b1",
  name: "Ela",
  birthDate: "2026-02-14",
  weightKg: 5.4,
  heightCm: 58,
  ageWeeks: 11,
};
