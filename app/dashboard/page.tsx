import {
  Activity,
  Baby,
  Droplets,
  Moon,
  Ruler,
  Scale,
  TrendingUp,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { BarChart } from "@/components/charts/bar-chart";
import {
  mockBabyProfile,
  mockFeeding,
  mockMilestones,
  mockSleep,
} from "@/lib/mock/dashboard";

export default function DashboardPage() {
  const avgSleep =
    mockSleep.reduce((sum, e) => sum + e.hours, 0) / mockSleep.length;
  const avgFeeding =
    mockFeeding.reduce((sum, e) => sum + e.count, 0) / mockFeeding.length;
  const totalMl = mockFeeding.reduce((sum, e) => sum + e.totalMl, 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-md bg-peach/40">
            <Baby className="h-6 w-6 text-ink" aria-hidden />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-semibold text-ink">
              {mockBabyProfile.name}
            </h1>
            <p className="text-sm text-ink/60">
              {mockBabyProfile.ageWeeks} haftalık · {mockBabyProfile.weightKg}{" "}
              kg · {mockBabyProfile.heightCm} cm
            </p>
          </div>
        </div>
        <PlanBadge plan="premium" />
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <StatCard
          icon={Moon}
          tone="sage"
          label="Ortalama uyku"
          value={`${avgSleep.toFixed(1)} sa`}
          trend="+0.4 sa"
        />
        <StatCard
          icon={Droplets}
          tone="peach"
          label="Günlük besleme"
          value={`${avgFeeding.toFixed(1)} kez`}
          trend="-1 kez"
        />
        <StatCard
          icon={Scale}
          tone="serene"
          label="Kilo"
          value={`${mockBabyProfile.weightKg} kg`}
          trend="+200 g"
        />
        <StatCard
          icon={Ruler}
          tone="sun"
          label="Boy"
          value={`${mockBabyProfile.heightCm} cm`}
          trend="+2 cm"
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Uyku — son 7 gün</CardTitle>
                <CardDescription>Saat / gün</CardDescription>
              </div>
              <Badge variant="default">
                <TrendingUp className="h-3 w-3" aria-hidden /> Düzenli
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <BarChart
              data={mockSleep.map((d) => ({
                label: d.date,
                value: d.hours,
                tone: "sage",
              }))}
              unit=" sa"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Beslenme — son 7 gün</CardTitle>
                <CardDescription>Toplam {totalMl} ml</CardDescription>
              </div>
              <Badge variant="peach">
                <Activity className="h-3 w-3" aria-hidden /> Stabil
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <BarChart
              data={mockFeeding.map((d) => ({
                label: d.date,
                value: d.count,
                tone: "peach",
              }))}
              unit=" kez"
            />
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle>Gelişim notları</CardTitle>
            <CardDescription>Son milestone'lar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {mockMilestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-md border border-ink/5 bg-cashmere px-3 py-2.5"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-serene/30 text-xs font-semibold text-ink">
                  {m.title.charAt(0)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink">{m.title}</p>
                  <p className="text-xs text-ink/55">
                    {new Date(m.date).toLocaleDateString("tr-TR", {
                      day: "numeric",
                      month: "long",
                    })}
                  </p>
                </div>
                <Badge variant="serene">{categoryLabel(m.category)}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  tone,
  label,
  value,
  trend,
}: {
  icon: typeof Moon;
  tone: "sage" | "peach" | "serene" | "sun";
  label: string;
  value: string;
  trend?: string;
}) {
  const tones = {
    sage: "bg-sage/15 text-sage",
    peach: "bg-peach/40 text-ink",
    serene: "bg-serene/30 text-ink",
    sun: "bg-sun/50 text-ink",
  } as const;

  return (
    <Card>
      <CardContent className="flex items-center gap-3 px-5 pb-5 pt-5">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-md ${tones[tone]}`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
            {label}
          </p>
          <p className="font-heading text-xl font-semibold text-ink">
            {value}
          </p>
          {trend && (
            <p className="text-[11px] font-medium text-ink/55">{trend}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    motor: "Motor",
    language: "Dil",
    social: "Sosyal",
    growth: "Büyüme",
  };
  return labels[category] ?? category;
}
