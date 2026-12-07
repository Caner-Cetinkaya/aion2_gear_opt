import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "DaevaForge · AION 2 Gear Optimizer",
  description: "Gear grades, reroll advice and upgrade order for AION 2 characters, PvE and PvP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <StoreProvider>
          <Suspense fallback={<div className="h-14 border-b border-line" />}><Nav /></Suspense>
          <main className="flex-1 w-full max-w-[1400px] mx-auto px-3 sm:px-5 pb-12">{children}</main>
          <footer className="border-t border-line text-mute text-xs py-4 px-5 text-center">
            Fan project, not affiliated with NCSOFT. Character data comes from the public armory of the official site and can change without notice. Scores are heuristics, not DPS.
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
