"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, UserPlus, Mail, KeyRound, User as UserIcon } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { registerWithEmail } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAppStore((s) => s.setSession);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Şifren en az 8 karakter olmalı.");
      return;
    }
    setLoading(true);
    try {
      const result = await registerWithEmail({ name, email, password });
      setSession(result);
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt başarısız.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-gradient-to-br from-peach/30 via-cashmere to-serene/25 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="bg-grain pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative">
          <Logo size="lg" />
        </div>
        <div className="relative max-w-md">
          <h2 className="font-heading text-3xl font-bold leading-tight text-balance text-ink">
            Bebeğinle ilk dijital adımını birlikte atalım.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink/65">
            Ücretsiz kaydol, Free pakette günlük kayıtlara hemen başla. Premium
            özellikleri istediğin zaman keşfedebilirsin.
          </p>
        </div>
        <div className="relative grid grid-cols-2 gap-3 text-xs text-ink/65">
          <Bullet color="bg-sage">Uyku takibi</Bullet>
          <Bullet color="bg-peach">Beslenme akışı</Bullet>
          <Bullet color="bg-serene">Hatırlatıcılar</Bullet>
          <Bullet color="bg-sun">Premium grafikler</Bullet>
        </div>
      </section>

      <section className="flex flex-col px-6 py-10 md:px-12">
        <div className="lg:hidden">
          <Logo />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Hesap oluştur
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            E-posta ile saniyeler içinde başla.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Ad Soyad</Label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <Input
                  id="name"
                  required
                  autoComplete="name"
                  placeholder="Ad Soyad"
                  className="pl-9"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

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
              <Label htmlFor="password">Şifre</Label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="En az 8 karakter"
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
                <UserPlus className="h-4 w-4" aria-hidden />
              )}
              Hesap oluştur
            </button>

            <p className="text-[11px] leading-relaxed text-ink/55">
              Devam ederek <span className="text-ink/75">Kullanım Şartları</span>{" "}
              ve <span className="text-ink/75">Gizlilik Politikası</span>'nı
              kabul etmiş olursun.
            </p>
          </form>

          <p className="mt-6 text-center text-sm text-ink/60">
            Zaten üye misin?{" "}
            <Link href="/login" className="font-medium text-sage hover:underline">
              Giriş yap
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

function Bullet({
  color,
  children,
}: {
  color: string;
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn("h-2 w-2 rounded-full", color)} aria-hidden />
      {children}
    </span>
  );
}
