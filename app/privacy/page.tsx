import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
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
          Gizlilik Politikası
        </h1>
        <p className="text-sm leading-relaxed text-ink/65">
          Bu metin, BebeRehber prototipinin mevcut yayın ve yerel kullanım
          durumunu açıklar.
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft">
        <PolicyItem title="Canlı ürün vitrini">
          Herkese açık tanıtım sitesi oturum açmalı uygulamayı çalıştırmaz ve
          ziyaretçilerden bebek bakım verisi toplamaz.
        </PolicyItem>
        <PolicyItem title="Yerel demo verileri">
          Web, mobil ve API istemcileri kaynak koddan yerel olarak
          çalıştırıldığında girilen veriler, kurulumu yapan kişinin
          yapılandırdığı veritabanı ve medya deposunda tutulur.
        </PolicyItem>
        <PolicyItem title="Üretim kullanımı">
          Gerçek kullanıcılarla yayın öncesinde açık rıza, veri saklama,
          silme, yedekleme ve erişim politikaları ayrıca uygulanmalıdır.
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
