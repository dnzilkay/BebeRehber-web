import {
  CircleDollarSign,
  Crown,
  Search,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge, PlanBadge } from "@/components/ui/badge";
import { adminMetrics, mockAdminUsers } from "@/lib/mock/admin";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section>
        <h1 className="font-heading text-2xl font-semibold text-ink">
          Admin Panel
        </h1>
        <p className="mt-1 text-sm text-ink/60">
          Kullanıcı, içerik ve abonelik yönetimi.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-4">
        <Metric
          icon={Users}
          tone="sage"
          label="Toplam kullanıcı"
          value={adminMetrics.totalUsers.toLocaleString("tr-TR")}
        />
        <Metric
          icon={Crown}
          tone="sun"
          label="Aktif Premium"
          value={adminMetrics.activePremium.toLocaleString("tr-TR")}
        />
        <Metric
          icon={CircleDollarSign}
          tone="peach"
          label="Aylık gelir"
          value={`₺${adminMetrics.monthlyRevenue.toLocaleString("tr-TR")}`}
        />
        <Metric
          icon={UserPlus}
          tone="serene"
          label="Son 7 gün kayıt"
          value={`+${adminMetrics.newSignups7d}`}
        />
      </section>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle>Kullanıcılar</CardTitle>
              <CardDescription>
                Plan ve durum yönetimi
              </CardDescription>
            </div>
            <div className="flex items-center gap-2 rounded-md border border-ink/10 bg-cashmere px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-ink/50" aria-hidden />
              <input
                placeholder="Kullanıcı ara..."
                className="w-48 bg-transparent text-sm placeholder:text-ink/40 focus:outline-none"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-y border-ink/5 bg-ink/[0.015] text-left text-[11px] uppercase tracking-wider text-ink/50">
                  <th className="px-5 py-2 font-medium">Kullanıcı</th>
                  <th className="px-5 py-2 font-medium">Plan</th>
                  <th className="px-5 py-2 font-medium">Durum</th>
                  <th className="px-5 py-2 font-medium">Bebek</th>
                  <th className="px-5 py-2 font-medium">Kayıt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {mockAdminUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="transition hover:bg-ink/[0.02]"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage/15 text-xs font-semibold text-sage">
                          {u.name.charAt(0)}
                        </span>
                        <div>
                          <p className="font-medium text-ink">{u.name}</p>
                          <p className="text-xs text-ink/55">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <PlanBadge plan={u.plan} />
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant={u.status === "active" ? "default" : "outline"}>
                        {u.status === "active" ? "Aktif" : "Askıda"}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-ink/70">{u.babies}</td>
                    <td className="px-5 py-3 text-ink/55">
                      {new Date(u.joinedAt).toLocaleDateString("tr-TR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({
  icon: Icon,
  tone,
  label,
  value,
}: {
  icon: typeof Users;
  tone: "sage" | "peach" | "serene" | "sun";
  label: string;
  value: string;
}) {
  const tones = {
    sage: "bg-sage/15 text-sage",
    peach: "bg-peach/40 text-ink",
    serene: "bg-serene/30 text-ink",
    sun: "bg-sun/50 text-ink",
  } as const;
  return (
    <Card>
      <CardContent className="flex items-center gap-3 px-5 py-5">
        <span className={`flex h-10 w-10 items-center justify-center rounded-md ${tones[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-ink/50">
            {label}
          </p>
          <p className="font-heading text-xl font-semibold text-ink">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
