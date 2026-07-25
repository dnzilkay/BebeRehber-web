import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Shell } from "@/components/layout/shell";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "BebeRehber — Ebeveynliğin dijital rehberi",
  description:
    "BebeRehber, ebeveynlerin bebek bakımı ve gelişimini takip edebildiği, deneyim paylaşabildiği dijital platformdur.",
  icons: {
    icon: "/favicon.png",
    shortcut: "/favicon.png",
    apple: "/favicon.png",
  },
  openGraph: {
    title: "BebeRehber",
    description: "Ebeveynliğin dijital rehberi, her an yanınızda.",
    images: ["/logo-light.png"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#7BA393",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-cashmere font-body text-ink antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
