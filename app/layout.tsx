import type { Metadata, Viewport } from "next";
import "@fontsource/hind-siliguri/400.css";
import "@fontsource/hind-siliguri/500.css";
import "@fontsource/hind-siliguri/600.css";
import "@fontsource/hind-siliguri/700.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: {
    default: "রোবোপথ — শূন্য থেকে বিশ্বমানের রোবট",
    template: "%s · রোবোপথ",
  },
  description:
    "সিমুলেটর-ফার্স্ট রোবটিক্স শেখার অ্যাপ। স্তর ০ থেকে শুরু করে সেন্সর, কোড, কন্ট্রোল, ROS 2 আর AI — বাংলায়, ফোনেই।",
  applicationName: "রোবোপথ",
};

export const viewport: Viewport = {
  themeColor: "#070b11",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <body className="flex min-h-dvh flex-col bg-ink-950 font-bangla text-mist-100 antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-signal focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950"
        >
          মূল অংশে যাও
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
