import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FinOps AI — Finance Automation Platform",
  description: "AI-powered finance workflow automation for enterprise teams",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
