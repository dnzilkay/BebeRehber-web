"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Baby as BabyIcon,
  BellRing,
  BookOpenText,
  Compass,
  Crown,
  Heart,
  Loader2,
  Moon,
  Sparkles,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { createBaby, type BabyGender } from "@/lib/api-babies";
import { getSafeInternalPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

const GENDERS: { value: BabyGender; label: string; tone: string }[] = [
  { value: "girl", label: "Kız", tone: "bg-peach/40 text-ink" },
  { value: "boy", label: "Erkek", tone: "bg-serene/30 text-ink" },
  { value: "unspecified", label: "Belirtmek istemiyorum", tone: "bg-ink/[0.05] text-ink/70" },
];

interface FeatureItem {
  icon: LucideIcon;
  title: string;
  body: string;
  tone: "sage" | "peach" | "serene" | "sun";
}

const FEATURES: FeatureItem[] = [
  {
    icon: Moon,
    title: "Günlük bakım kayıtları",
    body: "Uyku, beslenme ve bez değişimini saniyeler içinde kaydet; bugün ortalamayı gör.",
    tone: "sage",
  },
  {
    icon: BookOpenText,
    title: "Dijital günlük",
    body: "Fotoğraflar, notlar ve önemli anlarını albümler altında topla.",
    tone: "peach",
  },
  {
    icon: BellRing,
    title: "Hatırlatıcılar",
    body: "Aşı zamanları, doktor randevuları ve rutin kontroller hiç kaçmasın.",
    tone: "serene",
  },
  {
    icon: Compass,
    title: "Yaşa göre rehber",
    body: "Hamilelik ve 0-12+ ay dönemlerine özel uzman içeriklere ücretsiz eriş.",
    tone: "sun",
  },
];

const TONE_CLASSES = {
  sage: "bg-sage/15 text-sage",
  peach: "bg-peach/40 text-ink",
  serene: "bg-serene/30 text-ink",
  sun: "bg-sun/50 text-ink",
} as const;

export default function OnboardingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = useAppStore((s) => s.token);
  const user = useAppStore((s) => s.user);
  const setBabies = useAppStore((s) => s.setBabies);
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const existingBabies = useAppStore((s) => s.babies);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<BabyGender>("unspecified");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const next = getSafeInternalPath(params.get("next"), "/dashboard");
  const isFirstBaby = !existingBabies || existingBabies.length === 0;
  const greeting = user?.name?.split(" ")[0] ?? "ebeveyn";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!token) {
      setError("Önce giriş yapmalısınız.");
      return;
    }
    setLoading(true);
    try {
      const created = await createBaby(token, {
        name,
        birthDate,
        gender,
      });
      setBabies([...(existingBabies ?? []), created]);
      setActiveBabyId(created.id);
      router.replace(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bir şeyler ters gitti.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-6">
      <header className="flex items-center justify-between">
        <Logo size="md" />
        <span className="inline-flex items-center gap-1.5 rounded-md bg-sage/10 px-2.5 py-1 text-xs font-medium text-sage">
          <Heart className="h-3 w-3" aria-hidden /> İlk adım
        </span>
      </header>

      <section className="relative overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 via-cashmere to-peach/20 p-8 shadow-soft md:p-10">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-xl">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-md bg-peach/40">
            <BabyIcon className="h-5 w-5 text-ink" aria-hidden />
          </div>
          <h1 className="font-heading text-3xl font-bold leading-tight text-balance text-ink md:text-4xl">
            Hoş geldin {greeting}, BebeRehber'e başlayalım.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink/70 md:text-base">
            BebeRehber, bebeğinin günlük bakımını, gelişim anlarını ve önemli
            hatırlatıcıları tek bir yerde topluyor. Önce kısaca neler
            yapabileceğine bakalım; ardından bebeğini tanıtıp başlayalım.
          </p>
        </div>
      </section>

      <section aria-label="Öne çıkan özellikler" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-ink">
            Seni neler bekliyor?
          </h2>
          <span className="text-xs font-medium text-ink/50">Free pakette</span>
        </div>
        <ul className="grid gap-3 md:grid-cols-2">
          {FEATURES.map((f) => (
            <li
              key={f.title}
              className="flex gap-3 rounded-xl border border-ink/5 bg-cashmere p-4 shadow-soft"
            >
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-md",
                  TONE_CLASSES[f.tone]
                )}
              >
                <f.icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{f.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/65">
                  {f.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {user?.plan === "free" && (
        <Link
          href="/upgrade"
          className="flex items-start gap-3 rounded-xl border border-sun/40 bg-gradient-to-br from-sun/30 to-peach/15 p-4 transition hover:shadow-soft"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sun/60 text-ink">
            <Crown className="h-5 w-5" aria-hidden />
          </span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">
              Premium ile sınırsız geçmiş, detaylı analiz ve aile paylaşımı
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink/65">
              Kişiselleştirilmiş öneriler, topluluk portalı ve birden fazla
              ebeveynin ortak erişimi Premium pakette yer alır — istediğin
              zaman geçebilirsin.
            </p>
          </div>
        </Link>
      )}

      <section
        aria-label="Bebek profili"
        className="rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft md:p-8"
      >
        <div className="mb-5">
          <h2 className="font-heading text-lg font-semibold text-ink">
            {isFirstBaby ? "Şimdi bebeğini tanıt" : "Yeni bir bebek ekle"}
          </h2>
          <p className="mt-1 text-xs text-ink/55">
            Bakım kayıtları, gelişim notları ve hatırlatıcılar bu profile bağlı
            olur. Bilgileri sonradan düzenleyebilirsin.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="name">Bebeğin adı</Label>
            <Input
              id="name"
              required
              maxLength={80}
              placeholder="Örn. Ela"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="birthDate">Doğum tarihi</Label>
            <Input
              id="birthDate"
              type="date"
              required
              max={new Date().toISOString().slice(0, 10)}
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Cinsiyet</Label>
            <div className="grid grid-cols-3 gap-2">
              {GENDERS.map((g) => (
                <button
                  key={g.value}
                  type="button"
                  onClick={() => setGender(g.value)}
                  className={cn(
                    "rounded-md border px-3 py-2.5 text-sm font-medium transition",
                    gender === g.value
                      ? "border-sage/60 bg-sage/10 text-ink"
                      : "border-ink/10 bg-cashmere text-ink/70 hover:border-sage/30"
                  )}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn(
              "inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-sage text-sm font-medium text-cashmere shadow-soft transition",
              loading ? "opacity-80" : "hover:bg-sage/90"
            )}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden />
            )}
            {loading ? "Kaydediliyor..." : "Bebek profilini oluştur"}
          </button>

          <p className="text-center text-[11px] text-ink/55">
            Bilgileri sadece sen ve eklediğin aile üyeleri görebilir.
          </p>
        </form>
      </section>
    </main>
  );
}
