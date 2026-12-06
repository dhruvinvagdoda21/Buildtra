import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "BUILDTRA — Design. Estimate. Build. Furnish.",
    template: "%s | BUILDTRA",
  },
  description:
    "AI-powered construction planning, material estimation, interior design, furniture & colour recommendations, and verified architect & designer marketplace.",
  openGraph: {
    title: "BUILDTRA — AI Construction & Architecture Platform",
    description:
      "Plan your construction, estimate materials, design interiors, and connect with verified architects and interior designers.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen antialiased`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
