import type { CareLog } from "./api-care-logs";

const DAY_LABELS = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

interface DailyAggregate {
  label: string;
  date: string; // yyyy-mm-dd
  sleepHours: number;
  feedingCount: number;
  feedingMl: number;
  diaperCount: number;
}

function dayKey(d: Date): string {
  // Local takvim günü — UTC ile bucket eşleşmesini önler
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Son N günün her birinin agregat verisi (en eski → en yeni).
 */
export function aggregateByDay(logs: CareLog[], days = 7): DailyAggregate[] {
  const buckets = new Map<string, DailyAggregate>();
  const now = new Date();
  const startDay = new Date(now);
  startDay.setHours(0, 0, 0, 0);
  startDay.setDate(startDay.getDate() - (days - 1));

  for (let i = 0; i < days; i++) {
    const d = new Date(startDay);
    d.setDate(startDay.getDate() + i);
    buckets.set(dayKey(d), {
      label: DAY_LABELS[d.getDay()],
      date: dayKey(d),
      sleepHours: 0,
      feedingCount: 0,
      feedingMl: 0,
      diaperCount: 0,
    });
  }

  for (const log of logs) {
    const start = new Date(log.startedAt);
    const k = dayKey(start);
    const bucket = buckets.get(k);
    if (!bucket) continue;

    if (log.kind === "sleep" && log.endedAt) {
      const end = new Date(log.endedAt);
      const hrs = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      bucket.sleepHours += hrs;
    } else if (log.kind === "feeding") {
      bucket.feedingCount += 1;
      bucket.feedingMl += log.amountMl ?? 0;
    } else if (log.kind === "diaper") {
      bucket.diaperCount += 1;
    }
  }

  return Array.from(buckets.values());
}
