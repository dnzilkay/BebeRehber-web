import type { Baby } from "@/lib/store";

export interface BabyAge {
  ageWeeks: number;
  ageMonths: number;
  label: string;
}

export function babyAge(baby: Pick<Baby, "birthDate">, now: Date = new Date()): BabyAge {
  const birth = new Date(baby.birthDate);
  const ms = now.getTime() - birth.getTime();
  const days = Math.max(0, Math.floor(ms / (1000 * 60 * 60 * 24)));
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30.4375);

  let label: string;
  if (weeks < 8) {
    label = `${weeks} haftalık`;
  } else if (months < 24) {
    label = `${months} aylık`;
  } else {
    const years = Math.floor(months / 12);
    label = `${years} yaşında`;
  }

  return { ageWeeks: weeks, ageMonths: months, label };
}

export function babyInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}
