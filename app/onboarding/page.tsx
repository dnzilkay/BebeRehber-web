"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Baby as BabyIcon, Heart, Loader2, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { createBaby, type BabyGender } from "@/lib/api-babies";
import { cn } from "@/lib/utils";

const GENDERS: { value: BabyGender; label: string; tone: string }[] = [
  { value: "girl", label: "Kız", tone: "bg-peach/40 text-ink" },
  { value: "boy", label: "Erkek", tone: "bg-serene/30 text-ink" },
  { value: "unspecified", label: "Belirtmek istemiyorum", tone: "bg-ink/[0.05] text-ink/70" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = useAppStore((s) => s.token);
  const setBabies = useAppStore((s) => s.setBabies);
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const existingBabies = useAppStore((s) => s.babies);

  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [gender, setGender] = useState<BabyGender>("unspecified");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const next = params.get("next") ?? "/dashboard";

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

      <section className="overflow-hidden rounded-xl border border-ink/5 bg-gradient-to-br from-sage/15 via-cashmere to-peach/20 p-8 shadow-soft md:p-10">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative max-w-xl">
          <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-md bg-peach/40">
            <BabyIcon className="h-5 w-5 text-ink" aria-hidden />
          </div>
          <h1 className="font-heading text-3xl font-bold leading-tight text-balance text-ink md:text-4xl">
            Bebeğini tanıyalım.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink/70 md:text-base">
            Bakım kayıtları, gelişim notları ve hatırlatıcılar bebeğin profiline
            bağlı. Birkaç saniye sürer; sonra istediğin zaman değiştirebilirsin.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-ink/5 bg-cashmere p-6 shadow-soft md:p-8">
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
