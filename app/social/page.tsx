import {
  Calendar,
  Eye,
  Heart,
  Plus,
  Share2,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  mockSocialPosts,
  platformLabel,
  statusLabel,
} from "@/lib/mock/social";

const statusTone: Record<string, "default" | "peach" | "serene" | "sun" | "muted"> = {
  draft: "muted",
  scheduled: "peach",
  published: "default",
};

export default function SocialPage() {
  const published = mockSocialPosts.filter((p) => p.status === "published");
  const totalReach = published.reduce((acc, p) => acc + (p.reach ?? 0), 0);
  const avgEngagement =
    published.reduce((acc, p) => acc + (p.engagement ?? 0), 0) /
    Math.max(published.length, 1);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-ink">
            Sosyal Medya Yönetimi
          </h1>
          <p className="mt-1 text-sm text-ink/60">
            BebeRehber markası içerik takvimi ve etkileşim takibi.
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-md bg-sage px-4 py-2.5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90">
          <Plus className="h-4 w-4" aria-hidden /> Yeni içerik
        </button>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-peach/40">
                <Calendar className="h-5 w-5 text-ink" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
                  Planlanmış
                </p>
                <p className="font-heading text-xl font-semibold text-ink">
                  {mockSocialPosts.filter((p) => p.status === "scheduled").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-serene/30">
                <Eye className="h-5 w-5 text-ink" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
                  Toplam erişim
                </p>
                <p className="font-heading text-xl font-semibold text-ink">
                  {totalReach.toLocaleString("tr-TR")}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="px-5 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-md bg-sage/15">
                <TrendingUp className="h-5 w-5 text-sage" aria-hidden />
              </span>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
                  Ort. etkileşim
                </p>
                <p className="font-heading text-xl font-semibold text-ink">
                  %{avgEngagement.toFixed(1)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>İçerik takvimi</CardTitle>
          <CardDescription>Tüm platformlardaki paylaşımlar</CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="divide-y divide-ink/5">
            {mockSocialPosts.map((post) => (
              <div
                key={post.id}
                className="flex items-center gap-4 px-5 py-3 transition hover:bg-ink/[0.02]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-ink/[0.04]">
                  <Share2 className="h-4 w-4 text-ink/60" aria-hidden />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-ink">{post.title}</span>
                    <Badge variant="muted">
                      {platformLabel[post.platform]}
                    </Badge>
                    <Badge variant={statusTone[post.status]}>
                      {statusLabel[post.status]}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-ink/55">
                    {post.scheduledAt}
                  </p>
                </div>
                {post.status === "published" && post.reach && (
                  <div className="hidden items-center gap-4 text-xs text-ink/55 md:flex">
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" aria-hidden />
                      {post.reach.toLocaleString("tr-TR")}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5" aria-hidden />
                      %{post.engagement?.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
