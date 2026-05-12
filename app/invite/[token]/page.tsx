"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Users, XCircle } from "lucide-react";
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
      const redirect = encodeURIComponent(`/invite/${inviteToken}`);
      router.replace(`/login?redirect=${redirect}`);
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

  return (
    <main className="mx-auto flex max-w-md flex-col items-center pt-16">
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-4 w-4 text-sage" aria-hidden />
            Aile davet
          </CardTitle>
          <CardDescription>
            Bebek profili paylaşım daveti
          </CardDescription>
        </CardHeader>
        <CardContent>
          {status.kind === "loading" || status.kind === "needs_login" ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-ink/60">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              {status.kind === "needs_login"
                ? "Önce giriş yapman gerekiyor, yönlendiriliyorsun..."
                : "Davet kontrol ediliyor..."}
            </div>
          ) : status.kind === "accepted" ? (
            <div className="space-y-3 py-4 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-sage"
                aria-hidden
              />
              <p className="font-heading text-lg font-semibold text-ink">
                Hoş geldin!
              </p>
              <p className="text-sm text-ink/70">
                Artık <strong>{status.babyName}</strong>'ın bakım kayıtlarına
                erişebiliyorsun.
              </p>
              <p className="text-xs text-ink/45">
                Dashboard'a yönlendiriliyorsun...
              </p>
            </div>
          ) : (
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
