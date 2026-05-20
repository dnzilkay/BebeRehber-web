"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Crown,
  Edit3,
  Loader2,
  LogOut,
  Mail,
  Plus,
  Save,
  Shield,
  Ticket,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAppStore, type Baby } from "@/lib/store";
import { useBabies } from "@/lib/use-babies";
import {
  type BabyGender,
  deleteBaby,
  listBabies,
  updateBaby,
} from "@/lib/api-babies";
import {
  RELATIONSHIP_LABELS,
  acceptInvite,
  listMembers,
  updateMyRelationship,
  type BabyMember,
  type BabyRelationship,
} from "@/lib/api-baby-sharing";
import { babyAge, babyInitial } from "@/components/baby/baby-utils";
import { FamilyCard } from "@/components/journal/family-card";
import { cn } from "@/lib/utils";

const GENDERS: { value: BabyGender; label: string }[] = [
  { value: "girl", label: "Kız" },
  { value: "boy", label: "Erkek" },
  { value: "unspecified", label: "Belirtilmemiş" },
];

export default function ProfilePage() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const logout = useAppStore((s) => s.logout);

  if (!user) {
    // AuthGuard zaten /login'e atar; defansif olarak null döner
    return null;
  }

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const planLabel =
    user.role === "admin"
      ? "Admin"
      : user.plan === "premium"
        ? "Premium"
        : "Free";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="font-heading text-2xl font-semibold text-ink">Profil</h1>
        <p className="mt-1 text-sm text-ink/60">
          Hesap bilgilerini ve bebek profillerini buradan yönet.
        </p>
      </header>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle>Hesap bilgileri</CardTitle>
          <CardDescription>
            Ad ve e-posta değişikliği şu an demo kapsamı dışında — read-only
            görünür.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage text-base font-semibold text-cashmere">
                {user.name.charAt(0).toUpperCase()}
              </span>
              <div>
                <p className="font-heading text-base font-semibold text-ink">
                  {user.name}
                </p>
                <p className="text-xs text-ink/55">{user.email}</p>
              </div>
              <span
                className={cn(
                  "ml-auto inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold",
                  user.role === "admin"
                    ? "bg-ink text-cashmere"
                    : user.plan === "premium"
                      ? "bg-sun/50 text-ink"
                      : "bg-sage/15 text-sage"
                )}
              >
                {planLabel === "Admin" && (
                  <Shield className="h-3 w-3" aria-hidden />
                )}
                {planLabel === "Premium" && (
                  <Crown className="h-3 w-3" aria-hidden />
                )}
                {planLabel}
              </span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <Label>Ad Soyad</Label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                  <Input value={user.name} readOnly className="pl-9 bg-ink/[0.02]" />
                </div>
              </div>
              <div className="space-y-1">
                <Label>E-posta</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
                  <Input value={user.email} readOnly className="pl-9 bg-ink/[0.02]" />
                </div>
              </div>
            </div>

            {user.plan === "free" && (
              <Link
                href="/upgrade"
                className="inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-cashmere transition hover:bg-ink/85"
              >
                <Crown className="h-4 w-4" aria-hidden /> Premium'a yükselt
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      <InviteCodeSection />

      <MyRelationshipSection />

      <FamilyShareSection />

      <BabiesSection />

      <Card className="border-peach/40">
        <CardContent className="flex items-center justify-between gap-3 px-6 py-5">
          <div>
            <p className="text-sm font-semibold text-ink">Çıkış yap</p>
            <p className="text-xs text-ink/55">
              Bu cihazda BebeRehber oturumunu sonlandır.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-md border border-peach/50 bg-peach/15 px-4 py-2 text-sm font-medium text-ink transition hover:bg-peach/25"
          >
            <LogOut className="h-4 w-4" aria-hidden /> Çıkış
          </button>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// Bu bebek için ben kimim? (anne / baba / bakıcı / büyükanne / büyükbaba / diğer)
// ============================================================================

const RELATIONSHIP_OPTIONS: BabyRelationship[] = [
  "mother",
  "father",
  "caregiver",
  "grandmother",
  "grandfather",
  "other",
];

function FamilyShareSection() {
  const user = useAppStore((s) => s.user);
  const activeBabyId = useAppStore((s) => s.activeBabyId);
  const babies = useAppStore((s) => s.babies);
  // useBabies'i tetikle ki babies null kalmasın
  useBabies();

  if (!user) return null;

  const activeBaby = babies?.find((b) => b.id === activeBabyId) ?? null;
  // Aktif bebek yoksa ilk bebeğe düş
  const targetBaby = activeBaby ?? babies?.[0] ?? null;

  if (!targetBaby) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Aile paylaşımı</CardTitle>
          <CardDescription>
            Aile davet linki üretmek için önce bir bebek ekle.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const isPremium =
    user.plan === "premium" ||
    user.role === "admin" ||
    targetBaby.ownerPlan === "premium";

  return <FamilyCard babyId={targetBaby.id} isPremium={isPremium} />;
}

function MyRelationshipSection() {
  const token = useAppStore((s) => s.token);
  const user = useAppStore((s) => s.user);
  const activeBabyId = useAppStore((s) => s.activeBabyId);
  const babies = useAppStore((s) => s.babies);
  const activeBaby = babies?.find((b) => b.id === activeBabyId) ?? null;

  const [member, setMember] = useState<BabyMember | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otherLabel, setOtherLabel] = useState("");

  // Aktif bebek için kullanıcının member kaydını çek
  async function refresh() {
    if (!token || !activeBabyId || !user) {
      setMember(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const members = await listMembers(token, activeBabyId);
      const me = members.find((m) => String(m.userId) === user.id) ?? null;
      setMember(me);
      setOtherLabel(me?.relationshipLabel ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, activeBabyId, user?.id]);

  async function pick(rel: BabyRelationship | null) {
    if (!token || !activeBabyId) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateMyRelationship(token, activeBabyId, {
        relationship: rel,
        relationshipLabel: rel === "other" ? otherLabel.trim() || null : null,
      });
      setMember(updated);
      setSuccess("İlişki güncellendi.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Güncellenemedi.");
    } finally {
      setSaving(false);
    }
  }

  if (!activeBaby) {
    return null; // bebek yoksa bu section anlamsız
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sage/15 text-sage">
            <UserIcon className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <CardTitle>{activeBaby.name} için sen kimsin?</CardTitle>
            <CardDescription>
              Bebeğin profiline rolünle birlikte görüneceksin. Diğer veliler
              hangi kaydı kim girdiğini görür.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading && !member ? (
          <div className="flex items-center gap-2 py-2 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor…
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
              {RELATIONSHIP_OPTIONS.map((rel) => {
                const active = member?.relationship === rel;
                return (
                  <button
                    key={rel}
                    type="button"
                    disabled={saving}
                    onClick={() => pick(rel)}
                    className={cn(
                      "rounded-md border px-3 py-2 text-sm font-medium transition disabled:opacity-60",
                      active
                        ? "border-sage/60 bg-sage/10 text-ink"
                        : "border-ink/10 bg-cashmere text-ink/70 hover:border-sage/30"
                    )}
                  >
                    {RELATIONSHIP_LABELS[rel]}
                  </button>
                );
              })}
            </div>
            {member?.relationship === "other" && (
              <div className="mt-3 flex flex-col gap-2 md:flex-row">
                <Input
                  value={otherLabel}
                  onChange={(e) => setOtherLabel(e.target.value)}
                  placeholder="Örn. Vaftiz annesi"
                  maxLength={60}
                  className="flex-1"
                />
                <button
                  type="button"
                  onClick={() => pick("other")}
                  disabled={saving || otherLabel.trim().length < 2}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md bg-sage px-4 py-2 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90 disabled:opacity-60"
                >
                  Kaydet
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => pick(null)}
              disabled={saving || !member?.relationship}
              className="mt-3 text-xs font-medium text-ink/55 transition hover:text-ink disabled:opacity-40"
            >
              Temizle
            </button>
            {error && (
              <p className="mt-2 rounded-md border border-peach/50 bg-peach/15 px-3 py-2 text-xs font-medium text-ink">
                {error}
              </p>
            )}
            {success && (
              <p className="mt-2 rounded-md border border-sage/40 bg-sage/10 px-3 py-2 text-xs font-medium text-ink">
                {success}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Davet kodu ile bebek profiline katıl
// ============================================================================

function InviteCodeSection() {
  const token = useAppStore((s) => s.token);
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const setBabies = useAppStore((s) => s.setBabies);
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSuccess(null);
    const normalized = code.trim().toUpperCase().replace(/[\s-]/g, "");
    if (normalized.length < 6) {
      setError("Davet kodu en az 6 karakter olmalı.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await acceptInvite(token, normalized);
      // Bebek listesini hemen yenile
      const babies = await listBabies(token);
      setBabies(babies);
      setActiveBabyId(String(result.babyId));
      setSuccess(`Hoş geldin! Artık ${result.babyName}'ın profiline erişebilirsin.`);
      setCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Davet kabul edilemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-sage/15 text-sage">
            <Ticket className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <CardTitle>Davet kodu ile katıl</CardTitle>
            <CardDescription>
              Bir Premium ebeveynden aldığın 10 haneli kodu gir, bebek
              profiline ortak erişim aç.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Örn. A7K2RV9P3M"
            className="flex-1 font-heading tracking-[0.2em] uppercase"
            maxLength={20}
          />
          <button
            type="submit"
            disabled={submitting || code.trim().length < 6}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-sage px-4 py-2 text-sm font-semibold text-cashmere shadow-soft transition hover:bg-sage/90 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            )}
            Daveti kabul et
          </button>
        </form>
        {error && (
          <p className="mt-2 rounded-md border border-peach/50 bg-peach/15 px-3 py-2 text-xs font-medium text-ink">
            {error}
          </p>
        )}
        {success && (
          <p className="mt-2 rounded-md border border-sage/40 bg-sage/10 px-3 py-2 text-xs font-medium text-ink">
            {success}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Babies section — CRUD
// ============================================================================

function BabiesSection() {
  const babies = useAppStore((s) => s.babies);
  const { loading, reload } = useBabies();
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Bebek profilleri</CardTitle>
            <CardDescription>
              Bilgileri güncelle veya kaldır. Yeni bebek eklemek için onboarding
              sayfasına git.
            </CardDescription>
          </div>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-1.5 rounded-md border border-sage/40 bg-sage/10 px-3 py-1.5 text-xs font-medium text-sage transition hover:bg-sage/15"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden /> Yeni bebek
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        {loading && babies === null ? (
          <div className="flex justify-center py-6 text-ink/55">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          </div>
        ) : !babies || babies.length === 0 ? (
          <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-8 text-center text-sm text-ink/55">
            Henüz bebek profili yok.{" "}
            <Link href="/onboarding" className="font-medium text-sage hover:underline">
              İlk bebeğini ekle
            </Link>
          </p>
        ) : (
          <ul className="space-y-2">
            {babies.map((baby) =>
              editingId === baby.id ? (
                <BabyEditRow
                  key={baby.id}
                  baby={baby}
                  onCancel={() => setEditingId(null)}
                  onSaved={() => {
                    setEditingId(null);
                    reload();
                  }}
                />
              ) : (
                <BabyRow
                  key={baby.id}
                  baby={baby}
                  onEdit={() => setEditingId(baby.id)}
                  onDeleted={reload}
                />
              )
            )}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function BabyRow({
  baby,
  onEdit,
  onDeleted,
}: {
  baby: Baby;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const token = useAppStore((s) => s.token);
  const setActiveBabyId = useAppStore((s) => s.setActiveBabyId);
  const activeBabyId = useAppStore((s) => s.activeBabyId);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const age = babyAge(baby);
  const isActive = activeBabyId === baby.id;

  async function handleDelete() {
    if (!token) return;
    const ok = confirm(
      `${baby.name} profili silinsin mi? Tüm kayıtları (uyku, beslenme, milestone, günlük, hatırlatıcı) kaybolur.`
    );
    if (!ok) return;
    setError(null);
    setDeleting(true);
    try {
      await deleteBaby(token, baby.id);
      if (isActive) setActiveBabyId(null);
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Silinemedi.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <li className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5">
      <span className="flex h-10 w-10 items-center justify-center rounded-md bg-peach/40 font-heading text-sm font-semibold text-ink">
        {babyInitial(baby.name)}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink truncate">{baby.name}</p>
          {isActive && <Badge variant="default">Aktif</Badge>}
        </div>
        <p className="text-xs text-ink/55">
          {age.label} · Doğum {new Date(baby.birthDate).toLocaleDateString("tr-TR")}
        </p>
        {error && <p className="mt-1 text-xs text-peach">{error}</p>}
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label="Düzenle"
        className="rounded-md border border-ink/15 bg-cashmere px-2 py-1 text-xs font-medium text-ink/70 transition hover:border-sage/40 hover:text-ink"
      >
        <Edit3 className="h-3.5 w-3.5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        aria-label="Sil"
        className="rounded-md border border-peach/40 bg-peach/15 px-2 py-1 text-xs font-medium text-ink transition hover:bg-peach/25 disabled:opacity-60"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
        )}
      </button>
    </li>
  );
}

function BabyEditRow({
  baby,
  onCancel,
  onSaved,
}: {
  baby: Baby;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const token = useAppStore((s) => s.token);
  const [name, setName] = useState(baby.name);
  const [birthDate, setBirthDate] = useState(baby.birthDate);
  const [gender, setGender] = useState<BabyGender>("unspecified");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError(null);
    setSaving(true);
    try {
      await updateBaby(token, baby.id, { name, birthDate, gender });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Güncellenemedi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <li className="rounded-md border border-sage/30 bg-sage/[0.04] px-4 py-3">
      <form onSubmit={handleSave} className="space-y-3">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1">
            <Label>Ad</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={80}
            />
          </div>
          <div className="space-y-1">
            <Label>Doğum tarihi</Label>
            <Input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              required
              max={new Date().toISOString().slice(0, 10)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Cinsiyet</Label>
          <div className="grid grid-cols-3 gap-2">
            {GENDERS.map((g) => (
              <button
                key={g.value}
                type="button"
                onClick={() => setGender(g.value)}
                className={cn(
                  "rounded-md border px-3 py-1.5 text-xs font-medium transition",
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
          <p className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs text-ink">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-md bg-sage px-3 py-1.5 text-xs font-semibold text-cashmere shadow-soft transition hover:bg-sage/90 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
            ) : (
              <Save className="h-3.5 w-3.5" aria-hidden />
            )}
            Kaydet
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-cashmere px-3 py-1.5 text-xs font-medium text-ink/70 hover:border-ink/30"
          >
            <X className="h-3.5 w-3.5" aria-hidden /> Vazgeç
          </button>
        </div>
      </form>
    </li>
  );
}
