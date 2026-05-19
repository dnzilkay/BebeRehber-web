"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Album as AlbumIcon,
  BookOpenText,
  Calendar,
  Download,
  ImagePlus,
  Loader2,
  Play,
  Plus,
  Sparkles,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { downloadExport } from "@/lib/api-timeline";
import { FamilyCard } from "@/components/journal/family-card";
import { Lightbox } from "@/components/ui/lightbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  createAlbum,
  createEntry,
  deleteAlbum,
  deleteEntry,
  deleteMedia,
  uploadMedia,
  type Album,
  type JournalEntry,
  type MediaAsset,
} from "@/lib/api-journal";
import { useAlbums, useEntries } from "@/lib/use-journal";
import { useAppStore, useActiveBaby } from "@/lib/store";
import { babyAge } from "@/components/baby/baby-utils";
import { cn } from "@/lib/utils";

// Backend ile birebir aynı sınırlar (app/core/limits.py)
const FREE_MAX_ALBUMS = 3;
const FREE_MAX_MEDIA_PER_ALBUM = 30;
const FREE_MAX_VIDEO_SEC = 30;
const PREMIUM_MAX_VIDEO_SEC = 180;

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function JournalPage() {
  const token = useAppStore((s) => s.token);
  const user = useAppStore((s) => s.user);
  const isPremium = user?.plan === "premium" || user?.role === "admin";
  const activeBaby = useActiveBaby();
  const babyId = activeBaby?.id ?? null;

  const { albums, reload: reloadAlbums } = useAlbums(babyId);
  const { entries, loading, reload: reloadEntries } = useEntries(babyId);

  const [albumFilter, setAlbumFilter] = useState<number | "all">("all");
  const filteredEntries = useMemo(
    () =>
      albumFilter === "all"
        ? entries
        : entries.filter((e) => e.albumId === albumFilter),
    [entries, albumFilter]
  );

  if (!activeBaby) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 pt-8">
        <Card>
          <CardContent className="space-y-3 py-12 text-center">
            <BookOpenText
              className="mx-auto h-10 w-10 text-ink/40"
              aria-hidden
            />
            <h2 className="font-heading text-xl font-semibold text-ink">
              Önce bir bebek profili ekle
            </h2>
            <p className="text-sm text-ink/60">
              Dijital günlük bebek profiline bağlıdır.
            </p>
            <Link
              href="/onboarding"
              className="inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-sm font-medium text-cashmere shadow-soft hover:bg-sage/90"
            >
              <Plus className="h-4 w-4" aria-hidden /> Bebek ekle
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (!token) return null;

  return (
    <main className="mx-auto max-w-5xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Dijital Günlük
          </h1>
          <p className="text-sm text-ink/60">
            {activeBaby.name} ·{" "}
            {babyAge({ birthDate: activeBaby.birthDate }).label}
          </p>
        </div>
        <BackupButton
          babyId={babyId!}
          babyName={activeBaby.name}
          token={token}
          isPremium={isPremium}
        />
      </header>

      <FamilyCard babyId={babyId!} isPremium={isPremium} />

      <AlbumsSection
        babyId={babyId!}
        token={token}
        albums={albums}
        selected={albumFilter}
        onSelect={setAlbumFilter}
        isPremium={isPremium}
        onChange={() => {
          reloadAlbums();
          reloadEntries();
        }}
      />

      <EntriesSection
        babyId={babyId!}
        token={token}
        albums={albums}
        entries={filteredEntries}
        loading={loading}
        isPremium={isPremium}
        onChange={() => {
          reloadEntries();
          reloadAlbums(); // entries_count güncelle
        }}
      />
    </main>
  );
}

// ---------------- Backup button ----------------

function BackupButton({
  babyId,
  babyName,
  token,
  isPremium,
}: {
  babyId: string;
  babyName: string;
  token: string;
  isPremium: boolean;
}) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isPremium) {
    return (
      <Link
        href="/upgrade?from=/journal"
        className="inline-flex h-9 items-center gap-2 rounded-md border border-sun/40 bg-sun/15 px-3 text-xs font-medium text-ink/75 transition hover:bg-sun/25"
        title="Premium: tüm verini ZIP olarak indir"
      >
        <Sparkles className="h-3.5 w-3.5" aria-hidden />
        Premium: yedek al
      </Link>
    );
  }

  async function handleDownload() {
    setError(null);
    setDownloading(true);
    try {
      await downloadExport(token, babyId, babyName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Yedek indirilemedi.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-md border border-ink/15 bg-cashmere px-3 text-xs font-medium text-ink/75 transition hover:border-sage/40 hover:text-ink",
          downloading && "opacity-70"
        )}
      >
        {downloading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
        ) : (
          <Download className="h-3.5 w-3.5" aria-hidden />
        )}
        Yedek indir (ZIP)
      </button>
      {error && (
        <p role="alert" className="text-[11px] text-peach">
          {error}
        </p>
      )}
    </div>
  );
}

// ---------------- Albums ----------------

function AlbumsSection({
  babyId,
  token,
  albums,
  selected,
  onSelect,
  isPremium,
  onChange,
}: {
  babyId: string;
  token: string;
  albums: Album[];
  selected: number | "all";
  onSelect: (id: number | "all") => void;
  isPremium: boolean;
  onChange: () => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const albumLimitReached = !isPremium && albums.length >= FREE_MAX_ALBUMS;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setError(null);
    setSubmitting(true);
    try {
      await createAlbum(token, babyId, name);
      setName("");
      setShowForm(false);
      onChange();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(album: Album) {
    if (!confirm(`"${album.name}" albümü silinsin mi? Girişler kalır.`)) return;
    try {
      await deleteAlbum(token, babyId, album.id);
      if (selected === album.id) onSelect("all");
      onChange();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Albümler</CardTitle>
            <CardDescription>
              Anılarını albümlerde organize et.
              {!isPremium && (
                <span className="ml-1 text-ink/50">
                  (Free pakette {albums.length}/{FREE_MAX_ALBUMS} albüm)
                </span>
              )}
            </CardDescription>
          </div>
          {!albumLimitReached && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-cashmere px-3 py-1.5 text-xs font-medium text-ink/70 transition hover:border-sage/40 hover:text-ink"
            >
              {showForm ? (
                <>
                  <X className="h-3 w-3" aria-hidden /> Vazgeç
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" aria-hidden /> Albüm
                </>
              )}
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {albumLimitReached && (
          <Link
            href="/upgrade?from=/journal"
            className="flex items-center gap-2 rounded-md border border-sun/40 bg-sun/15 px-3 py-2.5 text-xs font-medium text-ink/80 transition hover:bg-sun/25"
          >
            <Sparkles className="h-3.5 w-3.5 text-ink/60" aria-hidden />
            <span className="flex-1">
              Free pakette {FREE_MAX_ALBUMS} albüm sınırına ulaştın. Sınırsız
              albüm için Premium'a geç.
            </span>
            <span className="text-sage">Yükselt →</span>
          </Link>
        )}
        {error && (
          <p
            role="alert"
            className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
          >
            {error}
          </p>
        )}
        {showForm && !albumLimitReached && (
          <form
            onSubmit={handleCreate}
            className="flex items-center gap-2 rounded-md border border-ink/10 bg-cashmere p-3"
          >
            <Input
              required
              maxLength={80}
              placeholder="Albüm adı (Örn. İlk yıl)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1"
            />
            <button
              type="submit"
              disabled={submitting}
              className={cn(
                "inline-flex h-9 items-center gap-2 rounded-md bg-sage px-4 text-sm font-medium text-cashmere shadow-soft transition",
                submitting ? "opacity-80" : "hover:bg-sage/90"
              )}
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden />
              )}
              Ekle
            </button>
          </form>
        )}

        <div className="flex flex-wrap gap-2">
          <AlbumChip
            label="Tümü"
            count={null}
            active={selected === "all"}
            onClick={() => onSelect("all")}
          />
          {albums.map((a) => (
            <AlbumChip
              key={a.id}
              label={a.name}
              count={a.entriesCount}
              active={selected === a.id}
              onClick={() => onSelect(a.id)}
              onDelete={() => handleDelete(a)}
            />
          ))}
          {albums.length === 0 && !showForm && (
            <p className="text-xs text-ink/55">
              Henüz albüm yok. İstersen anılarını gruplar halinde sakla.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function AlbumChip({
  label,
  count,
  active,
  onClick,
  onDelete,
}: {
  label: string;
  count: number | null;
  active: boolean;
  onClick: () => void;
  onDelete?: () => void;
}) {
  return (
    <div
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition",
        active
          ? "border-sage/60 bg-sage/10 text-ink"
          : "border-ink/10 bg-cashmere text-ink/70 hover:border-sage/30"
      )}
    >
      <button type="button" onClick={onClick} className="flex items-center gap-1.5">
        <AlbumIcon className="h-3.5 w-3.5" aria-hidden />
        {label}
        {count !== null && (
          <span className="text-[10px] text-ink/40">({count})</span>
        )}
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Albümü sil"
          className="ml-1 opacity-0 transition group-hover:opacity-100 hover:text-ink"
        >
          <X className="h-3 w-3" aria-hidden />
        </button>
      )}
    </div>
  );
}

// ---------------- Entries ----------------

function EntriesSection({
  babyId,
  token,
  albums,
  entries,
  loading,
  isPremium,
  onChange,
}: {
  babyId: string;
  token: string;
  albums: Album[];
  entries: JournalEntry[];
  loading: boolean;
  isPremium: boolean;
  onChange: () => void;
}) {
  const [showForm, setShowForm] = useState(false);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div>
            <CardTitle>Anı kayıtları</CardTitle>
            <CardDescription>
              Fotoğraflar, kısa notlar ve önemli anlar.
            </CardDescription>
          </div>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-sage px-3 py-1.5 text-xs font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
          >
            {showForm ? (
              <>
                <X className="h-3 w-3" aria-hidden /> Vazgeç
              </>
            ) : (
              <>
                <Plus className="h-3 w-3" aria-hidden /> Yeni anı
              </>
            )}
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {showForm && (
          <EntryForm
            babyId={babyId}
            token={token}
            albums={albums}
            isPremium={isPremium}
            onDone={() => {
              setShowForm(false);
              onChange();
            }}
          />
        )}

        {loading && entries.length === 0 ? (
          <div className="flex items-center justify-center gap-2 py-6 text-sm text-ink/55">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Yükleniyor...
          </div>
        ) : entries.length === 0 ? (
          <p className="rounded-md border border-dashed border-ink/15 bg-cashmere px-4 py-12 text-center text-sm text-ink/55">
            Henüz anı yok. İlk anını ekle — başlık ve tarih yeterli, fotoğrafları
            sonra da yükleyebilirsin.
          </p>
        ) : (
          <ul className="space-y-3">
            {entries.map((e) => (
              <EntryRow
                key={e.id}
                entry={e}
                albums={albums}
                babyId={babyId}
                token={token}
                onChange={onChange}
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function EntryForm({
  babyId,
  token,
  albums,
  isPremium,
  onDone,
}: {
  babyId: string;
  token: string;
  albums: Album[];
  isPremium: boolean;
  onDone: () => void;
}) {
  const maxVideoSec = isPremium ? PREMIUM_MAX_VIDEO_SEC : FREE_MAX_VIDEO_SEC;
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [occurredOn, setOccurredOn] = useState(todayIso());
  const [albumId, setAlbumId] = useState<number | "">("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const entry = await createEntry(token, babyId, {
        title,
        body: body.trim() || null,
        occurredOn,
        albumId: albumId === "" ? null : albumId,
      });
      if (files && files.length > 0) {
        for (const f of Array.from(files)) {
          await uploadMedia(token, babyId, entry.id, f);
        }
      }
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Eklenemedi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-md border border-ink/10 bg-cashmere p-4"
    >
      <div className="grid gap-3 md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="je-title">Başlık</Label>
          <Input
            id="je-title"
            required
            maxLength={160}
            placeholder="Örn. İlk kez kuma dokundu"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="je-date">Tarih</Label>
          <Input
            id="je-date"
            type="date"
            required
            max={todayIso()}
            value={occurredOn}
            onChange={(e) => setOccurredOn(e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="je-album">Albüm (opsiyonel)</Label>
          <select
            id="je-album"
            value={albumId === "" ? "" : String(albumId)}
            onChange={(e) =>
              setAlbumId(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="block h-10 w-full rounded-md border border-ink/10 bg-cashmere px-3 text-sm text-ink focus:border-sage/60 focus:outline-none focus:ring-2 focus:ring-sage/20"
          >
            <option value="">— Albümsüz —</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="je-body">Not (opsiyonel)</Label>
        <Textarea
          id="je-body"
          rows={3}
          maxLength={10_000}
          placeholder="Detaylar, duyguların, hatırlamak istediklerin..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="je-files">
          <ImagePlus className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Fotoğraf /
          video
        </Label>
        <input
          id="je-files"
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={(e) => setFiles(e.target.files)}
          className="block w-full text-xs text-ink/70 file:mr-3 file:rounded-md file:border-0 file:bg-sage/10 file:px-3 file:py-2 file:text-xs file:font-medium file:text-sage hover:file:bg-sage/15"
        />
        <p className="flex items-center gap-1 text-[11px] text-ink/50">
          <Video className="h-3 w-3" aria-hidden />
          Video uzunluğu en fazla {maxVideoSec} sn
          {!isPremium && (
            <Link
              href="/upgrade?from=/journal"
              className="ml-1 text-sage hover:underline"
            >
              (Premium → {PREMIUM_MAX_VIDEO_SEC} sn)
            </Link>
          )}
        </p>
        {files && files.length > 0 && (
          <p className="text-xs text-ink/55">{files.length} dosya seçildi</p>
        )}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-peach/60 bg-peach/20 px-3 py-2 text-xs font-medium text-ink"
        >
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className={cn(
            "inline-flex h-10 items-center gap-2 rounded-md bg-sage px-5 text-sm font-medium text-cashmere shadow-soft transition",
            submitting ? "opacity-80" : "hover:bg-sage/90"
          )}
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Plus className="h-3.5 w-3.5" aria-hidden />
          )}
          Anıyı kaydet
        </button>
      </div>
    </form>
  );
}

function EntryRow({
  entry,
  albums,
  babyId,
  token,
  onChange,
}: {
  entry: JournalEntry;
  albums: Album[];
  babyId: string;
  token: string;
  onChange: () => void;
}) {
  const albumName = albums.find((a) => a.id === entry.albumId)?.name;
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  async function handleDelete() {
    if (!confirm(`"${entry.title}" silinsin mi? Tüm medya da silinir.`)) return;
    try {
      await deleteEntry(token, babyId, entry.id);
      onChange();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  async function handleDeleteMedia(m: MediaAsset) {
    if (!confirm("Bu medya silinsin mi?")) return;
    try {
      await deleteMedia(token, babyId, entry.id, m.id);
      onChange();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Silinemedi.");
    }
  }

  return (
    <li className="rounded-md border border-ink/5 bg-cashmere p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="font-heading text-base font-semibold text-ink">
            {entry.title}
          </p>
          <p className="mt-0.5 flex items-center gap-3 text-xs text-ink/55">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" aria-hidden />
              {formatDate(entry.occurredOn)}
            </span>
            {albumName && (
              <span className="inline-flex items-center gap-1">
                <AlbumIcon className="h-3 w-3" aria-hidden />
                {albumName}
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleDelete}
          aria-label="Anıyı sil"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink/55 transition hover:bg-peach/30 hover:text-ink"
        >
          <Trash2 className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {entry.body && (
        <p className="mt-2 whitespace-pre-wrap text-sm text-ink/80">
          {entry.body}
        </p>
      )}

      {entry.media.length > 0 && (
        <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
          {entry.media.map((m, i) => (
            <MediaTile
              key={m.id}
              media={m}
              onOpen={() => setLightboxIndex(i)}
              onDelete={() => handleDeleteMedia(m)}
            />
          ))}
        </div>
      )}

      {lightboxIndex !== null && entry.media.length > 0 && (
        <Lightbox
          media={entry.media.map((m) => ({
            id: m.id,
            url: m.url,
            kind: m.kind,
            alt: entry.title,
          }))}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </li>
  );
}

function MediaTile({
  media,
  onOpen,
  onDelete,
}: {
  media: MediaAsset;
  onOpen: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-md border border-ink/5 bg-ink/[0.03]">
      <button
        type="button"
        onClick={onOpen}
        aria-label={media.kind === "image" ? "Fotoğrafı büyüt" : "Videoyu oynat"}
        className="absolute inset-0 z-0 cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-sage/40"
      >
        {media.kind === "image" ? (
          <Image
            src={media.url}
            alt=""
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            unoptimized
            className="object-cover transition group-hover:scale-105"
          />
        ) : (
          <>
            <video
              src={media.url}
              muted
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/30 transition group-hover:bg-ink/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cashmere/90 text-ink shadow-soft">
                <Play className="h-4 w-4 fill-current" aria-hidden />
              </span>
            </span>
            <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-ink/55 px-1.5 py-0.5 text-[10px] font-semibold text-cashmere">
              <Video className="h-2.5 w-2.5" aria-hidden /> Video
            </span>
          </>
        )}
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        aria-label="Medyayı sil"
        className="absolute right-1 top-1 z-10 inline-flex h-7 w-7 items-center justify-center rounded-md bg-cashmere/90 text-ink/70 opacity-0 transition group-hover:opacity-100 hover:bg-peach/40 hover:text-ink"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
