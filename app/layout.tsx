import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DemoProvider } from "@/lib/demo-data";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Changemaker Content Planner",
  description: "Plan and manage your content calendar",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DemoProvider>{children}</DemoProvider>
      </body>
    </html>
  );
}
