export type SocialPlatform = "instagram" | "tiktok" | "x" | "facebook";
export type SocialStatus = "draft" | "scheduled" | "published";

export interface SocialPost {
  id: string;
  platform: SocialPlatform;
  status: SocialStatus;
  title: string;
  scheduledAt: string;
  reach?: number;
  engagement?: number;
}

export const mockSocialPosts: SocialPost[] = [
  {
    id: "s1",
    platform: "instagram",
    status: "scheduled",
    title: "Story 4 — Uyku takibi özelliği tanıtımı",
    scheduledAt: "2026-05-06 18:00",
  },
  {
    id: "s2",
    platform: "tiktok",
    status: "draft",
    title: "İlk 100 gün — kısa video",
    scheduledAt: "—",
  },
  {
    id: "s3",
    platform: "instagram",
    status: "published",
    title: "Lansman duyurusu",
    scheduledAt: "2026-05-01 12:00",
    reach: 12_400,
    engagement: 8.4,
  },
  {
    id: "s4",
    platform: "x",
    status: "published",
    title: "Premium özellikleri thread",
    scheduledAt: "2026-04-28 09:00",
    reach: 3_200,
    engagement: 4.1,
  },
];

export const platformLabel: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  x: "X",
  facebook: "Facebook",
};

export const statusLabel: Record<SocialStatus, string> = {
  draft: "Taslak",
  scheduled: "Planlandı",
  published: "Yayında",
};
