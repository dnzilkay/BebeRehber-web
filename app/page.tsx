import Link from "next/link";
import { ArrowRight, Heart, Moon, Sparkles } from "lucide-react";
import { navItems, accentClasses } from "@/components/layout/nav-config";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <section className="relative overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 via-cashmere to-peach/20 p-8 shadow-soft md:p-12">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-2xl">
          <Badge variant="default" className="mb-4">
            <Heart className="h-3 w-3" aria-hidden /> Ebeveynliğin dijital rehberi
          </Badge>
          <h1 className="font-heading text-4xl font-bold leading-tight text-balance text-ink md:text-5xl">
            Bebeğinin gelişimini tek bir{" "}
            <span className="text-sage">yumuşak</span> akışta takip et.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink/70 md:text-lg">
            Uyku, beslenme ve gelişim verileri; aile paylaşımı; topluluk
            desteği — hepsi tek uygulamada.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-md bg-sage px-5 py-2.5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
            >
              Dashboard'a git <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/community"
              className="inline-flex items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-5 py-2.5 text-sm font-medium text-ink transition hover:border-sage/50 hover:bg-sage/5"
            >
              Topluluğu keşfet
            </Link>
          </div>
        </div>
      </section>

      <section>
        <header className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="font-heading text-xl font-semibold text-ink">
              Modüller
            </h2>
            <p className="text-sm text-ink/55">
              BebeRehber web platformu dört modülden oluşur.
            </p>
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const accent = accentClasses[item.accent];
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative overflow-hidden rounded-lg border border-ink/5 bg-cashmere p-6 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2",
                  accent.ring
                )}
              >
                <div
                  className={cn(
                    "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br opacity-70 blur-2xl",
                    accent.gradient
                  )}
                  aria-hidden
                />
                <div className="relative">
                  <div className="mb-4 flex items-center justify-between">
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-md",
                        accent.bgSoft
                      )}
                    >
                      <Icon
                        className={cn("h-5 w-5", accent.text)}
                        aria-hidden
                      />
                    </span>
                    {item.requires === "premium" && (
                      <PlanBadge plan="premium" />
                    )}
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink/65">
                    {item.description}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-sage transition group-hover:gap-2.5">
                    Modüle git
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <FeatureTile
          icon={Moon}
          accent="sage"
          title="Uyku takibi"
          desc="Düzeni anla, kademeli iyileşmeyi gör."
        />
        <FeatureTile
          icon={Heart}
          accent="peach"
          title="Bakım kayıtları"
          desc="Beslenme, bez, ilaç — tek akışta."
        />
        <FeatureTile
          icon={Sparkles}
          accent="sun"
          title="Premium analiz"
          desc="Sınırsız geçmiş, kişisel öneriler."
        />
      </section>
    </div>
  );
}

function FeatureTile({
  icon: Icon,
  accent,
  title,
  desc,
}: {
  icon: typeof Heart;
  accent: keyof typeof accentClasses;
  title: string;
  desc: string;
}) {
  const a = accentClasses[accent];
  return (
    <div className="rounded-lg border border-ink/5 bg-cashmere p-5 shadow-soft">
      <div
        className={cn(
          "mb-3 inline-flex h-9 w-9 items-center justify-center rounded-md",
          a.bgSoft
        )}
      >
        <Icon className={cn("h-4 w-4", a.text)} aria-hidden />
      </div>
      <h3 className="font-heading font-semibold text-ink">{title}</h3>
      <p className="mt-1 text-sm text-ink/60">{desc}</p>
    </div>
  );
}
