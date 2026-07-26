"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation"; // useRouter sadece login success redirect için
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogIn,
  Mail,
  User as UserIcon,
  UserPlus,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { Input, Label } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import {
  DEMO_CREDENTIALS,
  loginWithEmail,
  registerWithEmail,
} from "@/lib/auth";
import { getSafeInternalPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";

export type AuthMode = "login" | "register";

/**
 * Login/Register tek bir sayfada — paneller yer değiştirir (slide animation).
 * Register tamamlanınca otomatik olarak login moduna döner ve e-posta alanı
 * doldurulur; üstte "kayıt başarılı" bildirimi görünür.
 */
export function AuthScreen({ initialMode }: { initialMode: AuthMode }) {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = getSafeInternalPath(params?.get("redirect"), "/");
  const setSession = useAppStore((s) => s.setSession);

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  // URL ile mode senkron: kullanıcı browser back/forward yaparsa state güncellensin
  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  function switchMode(target: AuthMode) {
    if (target === mode) return;
    setMode(target);
    // URL değişmez — mode tamamen state'te yaşıyor. Bu sayede Next.js route
    // transition'ı tetiklenmez, slide animasyonu pürüzsüz akar.
  }

  function handleRegisterSuccess(email: string) {
    setRegisteredEmail(email);
    switchMode("login");
  }

  function handleLoginSuccess(result: { user: import("@/lib/store").User; token: string }) {
    setSession(result);
    router.push(redirect);
  }

  function toggle() {
    switchMode(mode === "login" ? "register" : "login");
  }

  return (
    <main className="relative grid min-h-screen lg:block lg:overflow-hidden">
      {/* Mobile: dikey yığın; Desktop: 2 absolute panel yer değiştirir */}
      <WelcomePanel
        mode={mode}
        className={cn(
          "lg:absolute lg:inset-y-0 lg:w-1/2 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          mode === "login"
            ? "lg:left-0 lg:translate-x-0"
            : "lg:left-0 lg:translate-x-full"
        )}
      />
      <FormPanel
        mode={mode}
        registeredEmail={registeredEmail}
        clearRegistered={() => setRegisteredEmail(null)}
        onToggle={toggle}
        onRegisterSuccess={handleRegisterSuccess}
        onLoginSuccess={handleLoginSuccess}
        className={cn(
          "lg:absolute lg:inset-y-0 lg:w-1/2 transition-transform duration-[850ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
          mode === "login"
            ? "lg:left-1/2 lg:translate-x-0"
            : "lg:left-1/2 lg:-translate-x-full"
        )}
      />

      <ModeToggleFab mode={mode} onToggle={toggle} />
    </main>
  );
}

/**
 * Sayfanın sağ alt köşesinde sabit duran "diğer moda geç" butonu.
 * Mode'a göre yön ve etiket değişir; ok ikonu 180° dönerek geçişi vurgular.
 */
function ModeToggleFab({
  mode,
  onToggle,
}: {
  mode: AuthMode;
  onToggle: () => void;
}) {
  const label = mode === "login" ? "Kaydol" : "Giriş yap";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={
        mode === "login" ? "Kaydolma moduna geç" : "Giriş moduna geç"
      }
      className="fixed bottom-8 left-1/2 z-40 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-cashmere shadow-lift transition duration-300 hover:bg-ink/85 hover:scale-105 active:scale-95"
    >
      {mode === "login" && <ArrowLeft className="h-4 w-4" aria-hidden />}
      <span>{label}</span>
      {mode === "register" && <ArrowRight className="h-4 w-4" aria-hidden />}
    </button>
  );
}

// ----- Welcome side ------------------------------------------------------

function WelcomePanel({
  mode,
  className,
}: {
  mode: AuthMode;
  className?: string;
}) {
  const copy =
    mode === "login"
      ? {
          title: "Tekrar hoş geldin.",
          body: "Hesabına giriş yap ve bebeğinin günlük akışına dön. Son kaydından kaldığın yerden devam edebilirsin.",
          gradient: "from-sage/20 via-cashmere to-peach/20",
        }
      : {
          title: "Seni aramızda görmek için sabırsızlanıyoruz.",
          body: "Ücretsiz hesap aç, Free pakette günlük kayıtlara hemen başla. Premium özelliklerini istediğin zaman keşfedebilirsin.",
          gradient: "from-peach/30 via-cashmere to-serene/25",
        };

  return (
    <section
      aria-hidden
      className={cn(
        "relative hidden overflow-hidden bg-gradient-to-br lg:flex lg:flex-col lg:justify-between lg:p-12",
        copy.gradient,
        className
      )}
    >
      <div className="bg-grain pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <Logo size="lg" />
      </div>
      <div className="relative max-w-md">
        <h2
          key={mode + "-title"}
          className="font-heading text-3xl font-bold leading-tight text-balance text-ink animate-slide-in-left"
        >
          {copy.title}
        </h2>
        <p
          key={mode + "-body"}
          className="mt-4 text-sm leading-relaxed text-ink/65 animate-slide-in-left [animation-delay:80ms]"
        >
          {copy.body}
        </p>
      </div>
      <div className="relative grid grid-cols-2 gap-3 text-xs text-ink/65">
        <Bullet color="bg-sage">Uyku takibi</Bullet>
        <Bullet color="bg-peach">Beslenme akışı</Bullet>
        <Bullet color="bg-serene">Hatırlatıcılar</Bullet>
        <Bullet color="bg-sun">Premium grafikler</Bullet>
      </div>
    </section>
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

// ----- Form side --------------------------------------------------------

interface FormPanelProps {
  mode: AuthMode;
  registeredEmail: string | null;
  clearRegistered: () => void;
  onToggle: () => void;
  onRegisterSuccess: (email: string) => void;
  onLoginSuccess: (result: {
    user: import("@/lib/store").User;
    token: string;
  }) => void;
  className?: string;
}

function FormPanel({
  mode,
  registeredEmail,
  clearRegistered,
  onToggle,
  onRegisterSuccess,
  onLoginSuccess,
  className,
}: FormPanelProps) {
  return (
    <section
      className={cn(
        "flex flex-col bg-cashmere px-6 py-10 md:px-12",
        className
      )}
    >
      <div className="lg:hidden">
        <Logo />
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
        {mode === "login" ? (
          <LoginContent
            key="login"
            registeredEmail={registeredEmail}
            clearRegistered={clearRegistered}
            onToggle={onToggle}
            onLoginSuccess={onLoginSuccess}
          />
        ) : (
          <RegisterContent
            key="register"
            onToggle={onToggle}
            onRegisterSuccess={onRegisterSuccess}
          />
        )}
      </div>
    </section>
  );
}

// ----- Login form -------------------------------------------------------

function LoginContent({
  registeredEmail,
  clearRegistered,
  onToggle,
  onLoginSuccess,
}: {
  registeredEmail: string | null;
  clearRegistered: () => void;
  onToggle: () => void;
  onLoginSuccess: FormPanelProps["onLoginSuccess"];
}) {
  const [email, setEmail] = useState(registeredEmail ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Register'dan dönülmüşse e-posta alanını otomatik doldur
  useEffect(() => {
    if (registeredEmail) setEmail(registeredEmail);
  }, [registeredEmail]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await loginWithEmail(email, password);
      onLoginSuccess(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Giriş başarısız.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="animate-slide-in-right">
      <h1 className="font-heading text-2xl font-semibold text-ink">
        Hesabına giriş yap
      </h1>
      <p className="mt-1 text-sm text-ink/60">
        E-posta ve şifrenle saniyeler içinde gir.
      </p>

      {registeredEmail && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-md border border-sage/40 bg-sage/10 px-3 py-2.5"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-sage"
            aria-hidden
          />
          <div className="flex-1 text-xs leading-relaxed text-ink/80">
            <p className="font-semibold text-ink">Hesabın oluşturuldu.</p>
            <p className="text-ink/70">
              Şimdi <span className="font-medium">{registeredEmail}</span> ile giriş
              yapabilirsin.
            </p>
          </div>
          <button
            type="button"
            onClick={clearRegistered}
            className="text-[10px] font-medium text-ink/50 hover:text-ink"
            aria-label="Bildirimi kapat"
          >
            Kapat
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">E-posta</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <Input
              id="login-email"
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
            <Label htmlFor="login-password">Şifre</Label>
            <span className="text-[11px] text-ink/45">Şifremi unuttum</span>
          </div>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <Input
              id="login-password"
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

      <div className="mt-6 rounded-md border border-ink/5 bg-ink/[0.02] p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/50">
          Demo hesaplar
        </p>
        <ul className="mt-1.5 space-y-1">
          {DEMO_CREDENTIALS.map((d) => (
            <li
              key={d.email}
              className="flex items-center justify-between gap-2"
            >
              <span className="text-xs text-ink/75">{d.label}</span>
              <button
                type="button"
                onClick={() => fillDemo(d.email, d.password)}
                className="rounded-md px-2 py-0.5 text-[11px] font-medium text-ink/55 transition hover:bg-ink/[0.04] hover:text-ink"
                title="Bu hesabı forma doldur"
              >
                {d.email}
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] text-ink/45">
          Şifre tümü için <span className="font-medium">demo1234</span>
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-ink/60">
        Hesabın yok mu?{" "}
        <button
          type="button"
          onClick={onToggle}
          className="font-medium text-sage hover:underline"
        >
          Hemen kaydol
        </button>
      </p>
    </div>
  );
}

// ----- Register form ----------------------------------------------------

function RegisterContent({
  onToggle,
  onRegisterSuccess,
}: {
  onToggle: () => void;
  onRegisterSuccess: (email: string) => void;
}) {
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
      await registerWithEmail({ name, email, password });
      onRegisterSuccess(email.trim().toLowerCase());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kayıt başarısız.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-slide-in-right">
      <h1 className="font-heading text-2xl font-semibold text-ink">
        Hesap oluştur
      </h1>
      <p className="mt-1 text-sm text-ink/60">
        E-posta ile saniyeler içinde başla.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="reg-name">Ad Soyad</Label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <Input
              id="reg-name"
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
          <Label htmlFor="reg-email">E-posta</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <Input
              id="reg-email"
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
          <Label htmlFor="reg-password">Şifre</Label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
            <Input
              id="reg-password"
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
          Devam ederek <Link href="/terms" className="text-ink/75 hover:underline">Kullanım Şartları</Link>{" "}
          ve <Link href="/privacy" className="text-ink/75 hover:underline">Gizlilik Politikası</Link>'nı
          kabul etmiş olursun.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-ink/60">
        Zaten üye misin?{" "}
        <button
          type="button"
          onClick={onToggle}
          className="font-medium text-sage hover:underline"
        >
          Giriş yap
        </button>
      </p>
    </div>
  );
}
