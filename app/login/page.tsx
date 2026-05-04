"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, LogIn, Mail, KeyRound } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { DEMO_CREDENTIALS, loginWithEmail } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const setSession = useAppStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirect = params.get("redirect") ?? "/";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await loginWithEmail(email, password);
      setSession(result);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giriş başarısız.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demo: (typeof DEMO_CREDENTIALS)[number]) {
    setEmail(demo.email);
    setPassword(demo.password);
    setError(null);
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-sage/20 via-cashmere to-peach/30 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative">
          <Logo size="lg" />
        </div>
        <div className="relative max-w-md">
          <h2 className="font-heading text-3xl font-bold leading-tight text-balance text-ink">
            Ebeveynliğin dijital rehberi, her an yanında.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink/65">
            Bebeğinin uyku, beslenme ve gelişim verilerini yumuşak bir akışta
            takip et. Aile paylaşımı ve topluluk desteği ile yalnız değilsin.
          </p>
        </div>
        <div className="relative flex gap-2 text-xs text-ink/50">
          <span className="h-2 w-2 rounded-full bg-sage" />
          <span className="h-2 w-2 rounded-full bg-peach" />
          <span className="h-2 w-2 rounded-full bg-serene" />
          <span className="h-2 w-2 rounded-full bg-sun" />
          <span className="ml-2">Yumuşak palet · 4 modül · tek hesap</span>
        </div>
      </section>

      <section className="flex flex-col px-6 py-10 md:px-12">
        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Tekrar hoş geldin
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            Hesabına giriş yap ve bebeğinin günlük akışına dön.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-posta</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="ornek@beberehber.com"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Şifre</Label>
                <button
                  type="button"
                  className="text-[11px] font-medium text-sage hover:underline"
                >
                  Şifremi unuttum
                </button>
              </div>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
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
                "inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-sage text-sm font-medium text-cashmere shadow-soft transition",
                loading ? "opacity-80" : "hover:bg-sage/90"
              )}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <LogIn className="h-4 w-4" aria-hidden />
              )}
              Giriş yap
            </button>
          </form>

          <div className="mt-6 rounded-md border border-ink/10 bg-ink/[0.02] p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink/55">
              Demo hesaplar
            </p>
            <div className="space-y-1.5">
              {DEMO_CREDENTIALS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => fillDemo(demo)}
                  className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs text-ink/70 transition hover:bg-cashmere"
                >
                  <span className="font-medium text-ink">{demo.label}</span>
                  <span className="text-ink/55">{demo.email}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-ink/60">
            Hesabın yok mu?{" "}
            <Link
              href="/register"
              className="font-medium text-sage hover:underline"
            >
              Hemen kaydol
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
