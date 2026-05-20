import type { LucideIcon } from "lucide-react";
import {
  BookOpenText,
  Clock,
  Compass,
  LayoutDashboard,
  Share2,
  Users,
  ShieldCheck,
} from "lucide-react";
import type { User } from "@/lib/store";

export type Plan = "free" | "premium" | "admin";

// "free" = giriş yapmış herkes; "premium" = ücretli plan veya admin; "admin" = sadece admin.

export interface NavItem {
  href: string;
  title: string;
  short: string;
  description: string;
  icon: LucideIcon;
  accent: "sage" | "peach" | "serene" | "sun";
  requires: Plan;
}

export const navItems: NavItem[] = [
  {
    href: "/dashboard",
    title: "Dashboard",
    short: "Dashboard",
    description:
      "Uyku, beslenme ve gelişim verilerini grafiklerle incele.",
    icon: LayoutDashboard,
    accent: "sage",
    requires: "free",
  },
  {
    href: "/journal",
    title: "Dijital Günlük",
    short: "Günlük",
    description:
      "Bebeğinin fotoğraflarını, notlarını ve önemli anlarını sakla.",
    icon: BookOpenText,
    accent: "peach",
    requires: "free",
  },
  {
    href: "/timeline",
    title: "Zaman Tüneli",
    short: "Timeline",
    description:
      "Tüm anılarını ve gelişim notlarını kronolojik tek akışta gör.",
    icon: Clock,
    accent: "serene",
    requires: "premium",
  },
  {
    href: "/guides",
    title: "Rehber",
    short: "Rehber",
    description:
      "Hamilelik ve bebek gelişimi için yaşa göre uzman içerikler.",
    icon: Compass,
    accent: "sage",
    requires: "free",
  },
  {
    href: "/community",
    title: "Topluluk Portalı",
    short: "Topluluk",
    description:
      "Diğer ebeveynlerle deneyim paylaş ve uzman içeriklere ulaş.",
    icon: Users,
    accent: "serene",
    requires: "premium",
  },
  {
    href: "/social",
    title: "Sosyal Medya",
    short: "Sosyal",
    description:
      "Topluluk paylaşımlarını yönet; admin tüm içerikleri görür.",
    icon: Share2,
    accent: "peach",
    requires: "premium",
  },
  {
    href: "/admin",
    title: "Admin Panel",
    short: "Admin",
    description:
      "Kullanıcı, içerik ve abonelik yönetimini tek yerden yap.",
    icon: ShieldCheck,
    accent: "sun",
    requires: "admin",
  },
];

/**
 * Sidebar / mobil nav'da kullanıcıya göre filtrelenmiş modül listesi:
 * - Giriş yapılmamışsa hiçbir modül gösterilme (sidebar boş kalır).
 * - Admin-only modüller (örn. Admin Panel, Sosyal Medya) sadece role===admin'e.
 * - Premium modüller Free user'a da görünür; tıklayınca paywall ekranı gelir.
 */
export function visibleNavItems(user: User | null): NavItem[] {
  if (!user) return [];
  return navItems.filter((item) => {
    if (item.requires === "admin") return user.role === "admin";
    return true;
  });
}

export const accentClasses: Record<
  NavItem["accent"],
  { bg: string; bgSoft: string; text: string; ring: string; gradient: string }
> = {
  sage: {
    bg: "bg-sage",
    bgSoft: "bg-sage/15",
    text: "text-sage",
    ring: "ring-sage/30",
    gradient: "from-sage/20 to-sage/0",
  },
  peach: {
    bg: "bg-peach",
    bgSoft: "bg-peach/30",
    text: "text-ink",
    ring: "ring-peach/40",
    gradient: "from-peach/30 to-peach/0",
  },
  serene: {
    bg: "bg-serene",
    bgSoft: "bg-serene/25",
    text: "text-ink",
    ring: "ring-serene/40",
    gradient: "from-serene/25 to-serene/0",
  },
  sun: {
    bg: "bg-sun",
    bgSoft: "bg-sun/40",
    text: "text-ink",
    ring: "ring-sun/50",
    gradient: "from-sun/40 to-sun/0",
  },
};
