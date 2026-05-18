"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  LogIn,
  Users,
  UserPlus,
  XCircle,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { acceptInvite } from "@/lib/api-baby-sharing";
import { listBabies } from "@/lib/api-babies";
import { useAppStore } from "@/lib/store";
import { useHydrated } from "@/lib/use-hydrated";

type Status =
  | { kind: "loading" }
  | { kind: "needs_login" }
  | { kind: "accepted"; babyName: string; babyId: number }
  | { kind: "error"; message: string };

export default function InviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = useAppStore((s) => s.token);
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const setBabies = useAppStore((s) => s.setBabies);
  const hydrated = useHydrated();

  const inviteToken = params?.token;
  const [status, setStatus] = useState<Status>({ kind: "loading" });

  useEffect(() => {
    if (!hydrated || !inviteToken) return;

    if (!token) {
      setStatus({ kind: "needs_login" });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const result = await acceptInvite(token, inviteToken);
        if (cancelled) return;
        // Babies listesini hemen yenile ki dashboard/journal race'i atlat
        const babies = await listBabies(token);
        if (cancelled) return;
        setBabies(babies);
        setActiveBabyId(String(result.babyId));
        setStatus({
          kind: "accepted",
          babyName: result.babyName,
          babyId: result.babyId,
        });
        setTimeout(() => router.replace("/dashboard"), 1500);
      } catch (err) {
        if (!cancelled) {
          const e = err as Error;
          setStatus({
            kind: "error",
            message: e.message || "Davet kabul edilemedi.",
          });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [hydrated, token, inviteToken, router, setActiveBabyId, setBabies]);

  const redirectQuery = inviteToken
    ? `?redirect=${encodeURIComponent(`/invite/${inviteToken}`)}`
    : "";

  return (
    <main className="mx-auto flex max-w-md flex-col items-center pt-12">
      <Card className="w-full">
        <CardHeader>
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sage/15 text-sage">
              <Users className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <CardTitle>Aile paylaşımı daveti</CardTitle>
              <CardDescription>
                Bir Premium ebeveyn seni bebek profiline ortak ebeveyn olarak
                davet etti.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {status.kind === "loading" && (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink/60">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              Davet kontrol ediliyor...
            </div>
          )}

          {status.kind === "needs_login" && (
            <div className="space-y-4 py-2">
              {inviteToken && (
                <div className="rounded-md border border-ink/10 bg-ink/[0.02] px-3 py-2.5 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-ink/50">
                    Davet kodu
                  </p>
                  <p className="mt-1 font-heading text-lg font-bold tracking-[0.25em] text-ink">
                    {inviteToken.toUpperCase()}
                  </p>
                </div>
              )}
              <p className="text-sm leading-relaxed text-ink/70">
                Bu daveti kabul etmek için bir hesabın olmalı. Hesabın varsa
                giriş yap; yoksa birkaç saniyede ücretsiz hesap aç.
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link
                  href={`/register${redirectQuery}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-sage px-4 py-2.5 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90"
                >
                  <UserPlus className="h-4 w-4" aria-hidden />
                  Hızlı kaydol
                </Link>
                <Link
                  href={`/login${redirectQuery}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-ink/15 bg-cashmere px-4 py-2.5 text-sm font-medium text-ink/80 transition hover:border-sage/40 hover:text-ink"
                >
                  <LogIn className="h-4 w-4" aria-hidden />
                  Giriş yap
                </Link>
              </div>
              <p className="text-[11px] text-ink/45">
                Hesap açtıktan sonra otomatik olarak buraya döner ve davet
                kabul edilir.
              </p>
            </div>
          )}

          {status.kind === "accepted" && (
            <div className="space-y-3 py-4 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-sage"
                aria-hidden
              />
              <p className="font-heading text-lg font-semibold text-ink">
                Hoş geldin!
              </p>
              <p className="text-sm text-ink/70">
                Artık <strong>{status.babyName}</strong>&apos;ın bakım
                kayıtlarına erişebiliyorsun.
              </p>
              <p className="text-xs text-ink/45">
                Dashboard&apos;a yönlendiriliyorsun...
              </p>
            </div>
          )}

          {status.kind === "error" && (
            <div className="space-y-3 py-4 text-center">
              <XCircle className="mx-auto h-12 w-12 text-peach" aria-hidden />
              <p className="font-heading text-base font-semibold text-ink">
                Davet kabul edilemedi
              </p>
              <p className="text-sm text-ink/70">{status.message}</p>
              <div className="pt-2">
                <Link
                  href="/"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-4 text-sm font-medium text-ink/75 hover:border-sage/40 hover:text-ink"
                >
                  Ana sayfaya dön
                </Link>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
