"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Crown,
  Loader2,
  Mail,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  RELATIONSHIP_LABELS,
  createInvite,
  removeMember,
  type BabyInvite,
  type BabyMember,
} from "@/lib/api-baby-sharing";
import { useBabyMembers } from "@/lib/use-baby-members";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";

interface FamilyCardProps {
  babyId: string;
  isPremium: boolean;
}

export function FamilyCard({ babyId, isPremium }: FamilyCardProps) {
  const token = useAppStore((s) => s.token);
  const currentUser = useAppStore((s) => s.user);
  const { members, loading, reload } = useBabyMembers(babyId);

  const me = members.find((m) => String(m.userId) === currentUser?.id);
  const isOwner = me?.role === "owner";

  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestInvite, setLatestInvite] = useState<BabyInvite | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreateInvite() {
    if (!token) return;
    setError(null);
    setInviting(true);
    try {
      const inv = await createInvite(token, babyId);
      setLatestInvite(inv);
      setCopied(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Davet oluşturulamadı.");
    } finally {
      setInviting(false);
    }
  }

  async function handleCopy() {
    if (!latestInvite) return;
    try {
      await navigator.clipboard.writeText(latestInvite.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // sessizce yut
    }
  }

  async function handleRemove(m: BabyMember) {
    if (!token) return;
    if (!confirm(`${m.userName} bebek erişiminden çıkarılsın mı?`)) return;
    try {
      await removeMember(token, babyId, m.userId);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Üye çıkarılamadı.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-ink/70" aria-hidden />
              Aile
            </CardTitle>
            <CardDescription>
              Bebeğine erişimi olan ebeveynler
            </CardDescription>
          </div>
          {isOwner && isPremium && (
            <button
              type="button"
              onClick={handleCreateInvite}
              disabled={inviting}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md bg-sage px-3 py-1.5 text-xs font-medium text-cashmere shadow-soft transition hover:bg-sage/90",
                inviting && "opacity-80"
              )}
            >
              {inviting ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
              ) : (
                <Mail className="h-3 w-3" aria-hidden />
              )}
              Davet linki üret
            </button>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {isOwner && !isPremium && (
          <Link
            href="/upgrade?from=/journal"
            className="flex items-center gap-2 rounded-md border border-sun/40 bg-sun/15 px-3 py-2.5 text-xs font-medium text-ink/80 transition hover:bg-sun/25"
          >
            <Sparkles className="h-3.5 w-3.5 text-ink/60" aria-hidden />
            <span className="flex-1">
              Aile paylaşımı Premium pakette. Eşin/babaannenin de bebek
              profiline erişmesi için Premium'a geç.
            </span>
            <span className="text-sage">Yükselt →</span>
          </Link>
        )}

        {latestInvite && (
          <div className="space-y-2 rounded-md border border-sage/30 bg-sage/5 p-3">
            <p className="text-xs font-medium text-ink/75">
              Yeni davet linki — 7 gün geçerli. Eşine bu linki paylaş.
            </p>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={latestInvite.url}
                className="flex-1 rounded-md border border-ink/10 bg-cashmere px-2 py-1.5 text-xs text-ink/80"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-ink/15 bg-cashmere px-3 text-xs font-medium text-ink/75 hover:border-sage/40 hover:text-ink"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-sage" aria-hidden />
                    Kopyalandı
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden />
                    Kopyala
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
          >
            {error}
          </p>
        )}

        {loading && members.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </div>
        ) : (
          <ul className="space-y-2">
            {members.map((m) => (
              <li
                key={m.userId}
                className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2"
              >
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold text-cashmere",
                    m.role === "owner" ? "bg-sage" : "bg-serene"
                  )}
                  aria-hidden
                >
                  {m.userName.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-medium text-ink">
                    {m.userName}
                    {m.role === "owner" && (
                      <Crown
                        className="h-3 w-3 text-sage"
                        aria-label="Sahip"
                      />
                    )}
                    {m.relationship && (
                      <span className="rounded-md bg-ink/[0.04] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-ink/65">
                        {m.relationship === "other"
                          ? m.relationshipLabel || "Diğer"
                          : RELATIONSHIP_LABELS[m.relationship]}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-ink/50">{m.userEmail}</p>
                </div>
                {isOwner && m.role !== "owner" && (
                  <button
                    type="button"
                    onClick={() => handleRemove(m)}
                    aria-label="Üyeyi çıkar"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-peach/30 hover:text-ink"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
