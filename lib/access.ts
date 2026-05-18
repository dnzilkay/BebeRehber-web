import type { User } from "./store";

export type RequiredAccess = "public" | "user" | "premium" | "admin";

const ROUTE_RULES: { prefix: string; requires: RequiredAccess }[] = [
  { prefix: "/login", requires: "public" },
  { prefix: "/register", requires: "public" },
  { prefix: "/guides", requires: "public" },
  { prefix: "/upgrade", requires: "user" },
  { prefix: "/onboarding", requires: "user" },
  { prefix: "/dashboard", requires: "user" },
  { prefix: "/journal", requires: "user" },
  { prefix: "/timeline", requires: "user" }, // server 403 → in-page paywall
  { prefix: "/invite", requires: "user" }, // login değilse sayfa kendi redirect eder
  { prefix: "/community", requires: "premium" },
  { prefix: "/social", requires: "admin" },
  { prefix: "/admin", requires: "admin" },
];

export function getRequiredAccess(pathname: string): RequiredAccess {
  for (const rule of ROUTE_RULES) {
    if (pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`)) {
      return rule.requires;
    }
  }
  return "public";
}

export type AccessResult =
  | { kind: "allow" }
  | { kind: "redirect"; to: string }
  | { kind: "paywall" }
  | { kind: "forbidden" };

export function evaluateAccess(
  pathname: string,
  user: User | null
): AccessResult {
  const required = getRequiredAccess(pathname);

  if (required === "public") {
    if (user && (pathname === "/login" || pathname === "/register")) {
      return { kind: "redirect", to: "/" };
    }
    return { kind: "allow" };
  }

  if (!user) {
    return {
      kind: "redirect",
      to: `/login?redirect=${encodeURIComponent(pathname)}`,
    };
  }

  if (required === "user") return { kind: "allow" };

  if (required === "premium") {
    if (user.plan === "premium" || user.role === "admin") {
      return { kind: "allow" };
    }
    return { kind: "paywall" };
  }

  if (required === "admin") {
    if (user.role === "admin") return { kind: "allow" };
    return { kind: "forbidden" };
  }

  return { kind: "allow" };
}
