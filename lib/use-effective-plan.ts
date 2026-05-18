"use client";

import { useActiveBaby, useAppStore } from "./store";

/**
 * Per-baby Premium devri:
 *
 * - User Premium veya admin → her zaman Premium hak'larını taşır
 * - Aktif bebek owner'ı Premium ise → o bebek bağlamında Premium UI açılır
 *   (co-parent kendi Free hesabıyla bile)
 * - Kişi-bağlamsız feature'lar (Topluluk Portalı vb.) için bu hook
 *   kullanılmamalı — onlar `user.plan` üzerinden doğrudan kontrol edilir.
 *
 * Proje.md §4.2 Özellik 5 "Aile paylaşımı" Premium'un kendisinin parçası
 * olduğu için bu davranış bilinçli.
 */
export function useEffectivePlan(): "free" | "premium" {
  const user = useAppStore((s) => s.user);
  const activeBaby = useActiveBaby();

  if (!user) return "free";
  if (user.role === "admin") return "premium";
  if (user.plan === "premium") return "premium";
  if (activeBaby?.ownerPlan === "premium") return "premium";
  return "free";
}

/** Bebek-context'te etkili Premium mi? */
export function useIsEffectivelyPremium(): boolean {
  return useEffectivePlan() === "premium";
}
