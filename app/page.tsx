import Link from "next/link";

const modules = [
  {
    href: "/dashboard",
    title: "Dashboard",
    description: "Uyku, beslenme ve gelişim verilerini grafiklerle incele.",
    color: "bg-sage",
  },
  {
    href: "/social",
    title: "Sosyal Medya Yönetimi",
    description: "Marka içeriklerini planla, yayınla ve etkileşimi takip et.",
    color: "bg-peach",
  },
  {
    href: "/community",
    title: "Topluluk Portalı",
    description: "Diğer ebeveynlerle deneyim paylaş ve uzman içeriklere ulaş.",
    color: "bg-serene",
  },
  {
    href: "/admin",
    title: "Admin Panel",
    description: "Kullanıcı, içerik ve abonelik yönetimini tek yerden yap.",
    color: "bg-sun",
  },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <header className="mb-12 text-center">
        <h1 className="mb-4 text-5xl font-bold text-sage">BebeRehber</h1>
        <p className="text-lg text-ink/70">
          Ebeveynliğin dijital rehberi, her an yanınızda.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        {modules.map((m) => (
          <Link
            key={m.href}
            href={m.href}
            className={`${m.color} rounded-2xl p-8 text-ink shadow-sm transition hover:shadow-md`}
          >
            <h2 className="mb-2 text-2xl font-semibold">{m.title}</h2>
            <p className="text-sm">{m.description}</p>
          </Link>
        ))}
      </section>
    </main>
  );
}
