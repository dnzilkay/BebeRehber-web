import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-6 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-ink/60 transition hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Ana sayfa
      </Link>

      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-sage">
          BebeRehber
        </p>
        <h1 className="font-heading text-3xl font-bold text-ink">
          Kullanım Şartları
        </h1>
        <p className="text-sm leading-relaxed text-ink/65">
          BebeRehber, akademik değerlendirme ve portföy sunumu amacıyla
          geliştirilmiş bir ürün prototipidir.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft">
        <PolicyItem title="Ticari hizmet değildir">
          Uygulamadaki Free ve Premium paketleri ürün modelini göstermek içindir.
          Aktif abonelik, ödeme veya mağaza satışı sunulmaz.
        </PolicyItem>
        <PolicyItem title="Tıbbi tavsiye sunmaz">
          Rehberler ve öneriler bilgilendirme amaçlı prototip içeriklerdir.
          Sağlıkla ilgili kararlar için yetkili bir uzmana başvurulmalıdır.
        </PolicyItem>
        <PolicyItem title="Yerel kullanım">
          Kaynak koddan çalıştırılan kurulumun, veritabanının ve erişim
          bilgilerinin güvenliğinden kurulumu yapan kişi sorumludur.
        </PolicyItem>
      </section>
    </article>
  );
}

function PolicyItem({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="font-heading text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-ink/65">{children}</p>
    </div>
  );
}
