"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RobotMark } from "@/components/robot-mark";

const links = [
  { href: "/roadmap", label: "রোডম্যাপ" },
  { href: "/simulator", label: "সিমুলেটর" },
  { href: "/workshop", label: "ওয়ার্কশপ" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="border-b border-edge/80 bg-ink-950/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-lg">
          <RobotMark className="h-9 w-9" />
          <span className="flex flex-col leading-none">
            <span className="text-lg font-bold tracking-tight text-mist-50">রোবোপথ</span>
            <span className="mt-0.5 hidden font-mono text-[10px] uppercase tracking-[0.22em] text-mist-500 sm:block">
              RoboPath
            </span>
          </span>
        </Link>

        <nav aria-label="প্রধান মেনু" className="flex items-center gap-0.5 sm:gap-2">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`rounded-lg px-2 py-2 text-[13px] font-medium transition-colors sm:px-3 sm:text-sm ${
                  active
                    ? "bg-ink-800 text-mist-50"
                    : "text-mist-300 hover:bg-ink-850 hover:text-mist-50"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/learn/first-python"
            className="ml-1 hidden items-center gap-1.5 rounded-lg bg-signal px-3.5 py-2 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-dim sm:inline-flex"
          >
            প্রথম ল্যাব
            <span aria-hidden="true">→</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
