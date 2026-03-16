import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinOps AI — Build Journey & Adoption Guide",
  description: "How we built an AI-powered finance automation platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
