import {
  Bricolage_Grotesque,
  Plus_Jakarta_Sans,
  Space_Mono,
} from "next/font/google";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AntiDebug } from "@/components/AntiDebug";
import "./globals.css";

const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const mono = Space_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "GasNonton — Live IPTV",
  description: "Nonton live TV dari browser. Responsif, gampang, no ribet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${body.variable} ${mono.variable} h-full`}
    >
      <body className="h-full bg-background font-body text-zinc-50 antialiased">
        <Suspense fallback={null}>
          <AntiDebug />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
