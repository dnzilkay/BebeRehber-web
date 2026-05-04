export interface AdminUser {
  id: string;
  name: string;
  email: string;
  plan: "free" | "premium";
  status: "active" | "suspended";
  joinedAt: string;
  babies: number;
}

export const mockAdminUsers: AdminUser[] = [
  {
    id: "u1",
    name: "Zeynep Kara",
    email: "zeynep@example.com",
    plan: "premium",
    status: "active",
    joinedAt: "2026-02-12",
    babies: 1,
  },
  {
    id: "u2",
    name: "Mehmet Tunç",
    email: "mehmet@example.com",
    plan: "free",
    status: "active",
    joinedAt: "2026-03-04",
    babies: 1,
  },
  {
    id: "u3",
    name: "Selin Ay",
    email: "selin@example.com",
    plan: "premium",
    status: "active",
    joinedAt: "2026-03-19",
    babies: 2,
  },
  {
    id: "u4",
    name: "Test Kullanıcı",
    email: "test@example.com",
    plan: "free",
    status: "suspended",
    joinedAt: "2026-04-01",
    babies: 0,
  },
];

export const adminMetrics = {
  totalUsers: 1_284,
  activePremium: 312,
  monthlyRevenue: 24_648, // TL
  newSignups7d: 96,
};
