import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BebeRehber — Ebeveynliğin dijital rehberi",
  description:
    "BebeRehber, ebeveynlerin bebek bakımı ve gelişimini takip edebildiği, deneyim paylaşabildiği dijital platformdur.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body className="min-h-screen bg-cashmere text-ink">{children}</body>
    </html>
  );
}
