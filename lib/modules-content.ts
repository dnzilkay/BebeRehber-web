/**
 * Anonim ziyaretçilere modüllerin ne yaptığını anlatan, login'e atmadan
 * göstereceğimiz tanıtım içerikleri. Her modül için /modules/[slug] route'unda
 * kullanılır.
 */

export type ModulePlan = "free" | "premium" | "admin";
export type ModuleAccent = "sage" | "peach" | "serene" | "sun";

export interface ModuleFeature {
  title: string;
  body: string;
}

export interface ModuleContent {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  features: ModuleFeature[];
  requires: ModulePlan;
  realHref: string;
  accent: ModuleAccent;
  /** Kart başlığı ve sidebar için kısa ad */
  short: string;
}

export const MODULES: Record<string, ModuleContent> = {
  dashboard: {
    slug: "dashboard",
    short: "Dashboard",
    title: "Dashboard — Bebeğinin günlük akışı",
    tagline: "Uyku, beslenme ve gelişim verilerini tek bir yerde gör.",
    description:
      "Bebeğine ait uyku saatleri, beslenme zamanları, bez değişimleri ve gelişim notları " +
      "tek bir panelde özetlenir. Saniyeler içinde kayıt ekle, son 7 günün ortalamalarını " +
      "ve grafiklerini incele, bugün hangi rutinin neresinde olduğunu anla.",
    features: [
      {
        title: "Hızlı kayıt",
        body: "Uyku, besleme ve bez butonları ile tek tıkla kayıt ekle.",
      },
      {
        title: "Bugün özeti",
        body: "Toplam uyku, besleme sayısı ve bez değişimi — gün içi anında görünür.",
      },
      {
        title: "7 günlük grafikler",
        body: "Uyku ve beslenme trendlerini çubuk grafiklerle takip et.",
      },
      {
        title: "Premium ile 30 günlük analiz",
        body: "Premium pakette aylık trendi ve daha uzun dönem ortalamaları açarsın.",
      },
    ],
    requires: "free",
    realHref: "/dashboard",
    accent: "sage",
  },
  journal: {
    slug: "journal",
    short: "Dijital Günlük",
    title: "Dijital Günlük — Anılarını sakla",
    tagline: "Fotoğraflar, notlar ve önemli anlar tek bir albümde.",
    description:
      "Bebeğinin ilk gülümsemesi, ilk sahil günü, ailenin paylaştığı küçük anlar — " +
      "hepsini albümler altında topla. Her giriş tarihli, fotoğraflı ve aile üyelerinle " +
      "paylaşılabilir.",
    features: [
      {
        title: "Albümler",
        body: "Konuya göre albümler oluştur (örn. İlk yıl, Tatil, Aile).",
      },
      {
        title: "Fotoğraf yükleme",
        body: "Anıların yanında fotoğrafları sakla (PNG/JPG, video Premium'da uzun).",
      },
      {
        title: "Free 3 albüm hakkı",
        body: "Free pakette 3 albüm + albüm başına 30 medya. Premium'da sınırsız.",
      },
      {
        title: "Premium ZIP yedek",
        body: "Tüm günlüğünü manifest + medya ile zip indir.",
      },
    ],
    requires: "free",
    realHref: "/journal",
    accent: "peach",
  },
  timeline: {
    slug: "timeline",
    short: "Zaman Tüneli",
    title: "Zaman Tüneli — Tüm anılar kronolojik akışta",
    tagline: "Günlük girişleri ve gelişim notları, ay-yıl grupları halinde.",
    description:
      "Premium pakette günlük girişlerin ve milestone'ların tek bir kronolojik akışta " +
      "birleşir. İlk gülümseme, ilk adım, sahildeki ilk gün — hepsi sıralı, fotoğraflı, " +
      "tarih başlıklarıyla.",
    features: [
      {
        title: "Birleşik akış",
        body: "Anılar ve milestone'lar tarih sırasıyla iç içe görünür.",
      },
      {
        title: "Ay-yıl başlıkları",
        body: "Akış otomatik olarak aylara ayrılır; gezinmek kolaydır.",
      },
      {
        title: "Albüm ve kategori etiketleri",
        body: "Her kayıt nerede / hangi gelişim alanı (motor, sosyal, dil) belirtilir.",
      },
      {
        title: "Premium pakette yer alır",
        body: "Sınırsız geçmiş ve detaylı analiz Premium ile birlikte gelir.",
      },
    ],
    requires: "premium",
    realHref: "/timeline",
    accent: "serene",
  },
  guides: {
    slug: "guides",
    short: "Rehber",
    title: "Rehber — Hamilelik ve bebek gelişimi içerikleri",
    tagline: "Yaşa göre düzenlenmiş kısa, uzman içerikler — Free pakette.",
    description:
      "Hamilelikte ilk 3 ay, yenidoğan bakımı, 3-6 ay gelişim, 6-12 ay ek gıda, 12+ ay " +
      "yürüme ve konuşma — her dönem için BebeRehber editörlüğünde hazırlanmış rehber " +
      "yazılar. Login bile gerektirmez.",
    features: [
      {
        title: "5 kategori",
        body: "Hamilelik / 0-3 ay / 3-6 ay / 6-12 ay / 12+ ay başlıklarında düzenli.",
      },
      {
        title: "Kısa, eyleme dönük",
        body: "Her yazı 3-5 dakikada okunur; pratik öneriler ve dikkat noktaları.",
      },
      {
        title: "Free dahil herkese açık",
        body: "Premium gerekli değildir; ücretsiz ve giriş yapmadan okuyabilirsin.",
      },
      {
        title: "Tıbbi tavsiye değildir",
        body: "İçerik bilgi amaçlıdır; ciddi sorularda pediatristine danış.",
      },
    ],
    requires: "free",
    realHref: "/guides",
    accent: "sun",
  },
  community: {
    slug: "community",
    short: "Topluluk Portalı",
    title: "Topluluk Portalı — Ebeveyn deneyimleri",
    tagline: "Sorularını sor, deneyimini paylaş, uzmanlardan oku.",
    description:
      "Diğer ebeveynlerle bebek uykusu, beslenme, sağlık ve günlük bakım konularında " +
      "deneyim paylaşımı. Uzman ('Pediatristten 0-12 ay aşı takvimi' gibi) yazıları " +
      "rozetli görünür. Yorumlar ve kategori filtreleriyle aradığını bulmak kolay.",
    features: [
      {
        title: "Kategorili paylaşımlar",
        body: "Uyku, Beslenme, Gelişim, Sağlık, Genel — filtrelerle hızlı keşif.",
      },
      {
        title: "Uzman içerikleri",
        body: "Doğrulanmış uzman post'ları ayrı bir rozetle görünür.",
      },
      {
        title: "Yorumlar",
        body: "Her paylaşımın altında yorum ekle, başkalarını yanıtla.",
      },
      {
        title: "Premium pakette",
        body: "Topluluk Premium kullanıcılara açıktır.",
      },
    ],
    requires: "premium",
    realHref: "/community",
    accent: "serene",
  },
  admin: {
    slug: "admin",
    short: "Admin Panel",
    title: "Admin Panel — Platform yönetimi",
    tagline: "Kullanıcı, içerik ve abonelik yönetimi.",
    description:
      "Toplam kullanıcı sayısı, Premium oranı, son 7 günde aktif kullanıcılar; bebek " +
      "profili, medya, topluluk postu, günlük girişi metrikleri tek panelde. Kullanıcıların " +
      "plan/role değişimi, aktif/pasif yönetimi ve hesap silme işlemleri buradan yapılır.",
    features: [
      {
        title: "Platform istatistikleri",
        body: "8 metrik kartı: kullanıcı, plan dağılımı, aktiflik, içerik üretimi.",
      },
      {
        title: "Kullanıcı arama + filtre",
        body: "Ad/e-posta araması + Free/Premium filtre chip'leri.",
      },
      {
        title: "Plan & rol düzenle",
        body: "Free ↔ Premium geçişi anında, hesap aktif/pasif toggle.",
      },
      {
        title: "Rehber yönetimi",
        body: "Bilgilendirici içerikleri admin paneli üzerinden oluştur/düzenle/sil.",
      },
    ],
    requires: "admin",
    realHref: "/admin",
    accent: "sun",
  },
};

export const MODULE_LIST: ModuleContent[] = [
  MODULES.dashboard,
  MODULES.journal,
  MODULES.timeline,
  MODULES.guides,
  MODULES.community,
  MODULES.admin,
];

export function getModule(slug: string): ModuleContent | null {
  return MODULES[slug] ?? null;
}
