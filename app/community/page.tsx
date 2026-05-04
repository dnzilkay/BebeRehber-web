import { MessageCircle, ThumbsUp, BadgeCheck, Plus, Filter } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { mockPosts } from "@/lib/mock/community";

const categoryTone: Record<
  string,
  "default" | "peach" | "serene" | "sun" | "muted"
> = {
  Uyku: "serene",
  Beslenme: "peach",
  Gelişim: "default",
  Sağlık: "sun",
  Genel: "muted",
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-ink/5 bg-gradient-to-br from-serene/20 via-cashmere to-cashmere p-6 shadow-soft md:flex-row md:items-center md:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <h1 className="font-heading text-2xl font-semibold text-ink">
              Topluluk Portalı
            </h1>
            <PlanBadge plan="premium" />
          </div>
          <p className="max-w-xl text-sm text-ink/65">
            Diğer ebeveynlerle deneyim paylaş, sorular sor ve uzman içeriklerine
            ulaş.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-md bg-sage px-4 py-2.5 text-sm font-medium text-cashmere shadow-soft transition hover:bg-sage/90"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Yeni gönderi
        </button>
      </section>

      <section className="flex flex-wrap items-center gap-2">
        <button className="inline-flex items-center gap-1.5 rounded-md border border-ink/10 bg-cashmere px-3 py-1.5 text-xs font-medium text-ink/70 transition hover:border-sage/40">
          <Filter className="h-3 w-3" aria-hidden /> Filtrele
        </button>
        {["Tümü", "Uyku", "Beslenme", "Gelişim", "Sağlık"].map((tab, i) => (
          <button
            key={tab}
            className={
              i === 0
                ? "rounded-md bg-ink/[0.06] px-3 py-1.5 text-xs font-medium text-ink"
                : "rounded-md px-3 py-1.5 text-xs font-medium text-ink/60 hover:bg-ink/[0.04] hover:text-ink"
            }
          >
            {tab}
          </button>
        ))}
      </section>

      <section className="space-y-3">
        {mockPosts.map((post) => (
          <Card key={post.id} className="transition hover:shadow-lift">
            <CardHeader>
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sm font-semibold text-sage">
                  {post.authorInitial}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-ink">
                      {post.author}
                    </span>
                    {post.expert && (
                      <Badge variant="default" className="gap-1">
                        <BadgeCheck className="h-3 w-3" aria-hidden /> Uzman
                      </Badge>
                    )}
                    <span className="text-xs text-ink/50">
                      · {post.createdAt}
                    </span>
                  </div>
                  <CardTitle className="mt-1 text-base">{post.title}</CardTitle>
                  <CardDescription className="mt-1 line-clamp-2">
                    {post.excerpt}
                  </CardDescription>
                </div>
                <Badge variant={categoryTone[post.category]}>
                  {post.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 text-xs text-ink/55">
                <span className="inline-flex items-center gap-1">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden />
                  {post.replies} yanıt
                </span>
                <span className="inline-flex items-center gap-1">
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
                  {post.likes} beğeni
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
