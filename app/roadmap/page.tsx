import type { Metadata } from "next";
import Link from "next/link";
import { LevelLessons } from "@/components/level-lessons";
import { RoadmapProgress } from "@/components/study-progress";
import { levels, toBn } from "@/content/levels";

const LEVEL_COUNT = toBn(levels.length);

export const metadata: Metadata = {
  title: `রোডম্যাপ — ${LEVEL_COUNT}টি স্তর`,
  description: `শূন্য থেকে বিশ্বমানের রোবট বানানো শেখার ${LEVEL_COUNT}টি স্তর: ভিত্তি, ইলেকট্রনিক্স, মাইক্রোকন্ট্রোলার, মেকানিক্স, কন্ট্রোল, নেভিগেশন, রোবটিক্স সফটওয়্যার, বুদ্ধিমত্তা ও বিশ্বমান।`,
};

export default function RoadmapPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pb-8 pt-10 sm:px-6 sm:pt-14">
      <header className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">শেখার পথ</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-mist-50 sm:text-4xl">
          {LEVEL_COUNT}টি স্তর, শূন্য থেকে বিশ্বমান
        </h1>
        <p className="mt-3 text-base leading-8 text-mist-300 sm:text-lg">
          প্রতিটি স্তরে ধারণা, সিমুলেশন ল্যাব, আসল হার্ডওয়্যারের কাজ, আর একটি প্রজেক্ট থাকে।
          আগের স্তরের ভিত্তি ছাড়া পরের স্তরে যেতে হবে না — কিন্তু স্তর ০-এর ল্যাব কোনো
          হার্ডওয়্যার ছাড়াই ফোনে করা যায়।
        </p>
      </header>

      <RoadmapProgress />

      <div className="mt-10 space-y-6">
        {levels.map((level) => {
          const open = level.status === "open";
          return (
            <section
              key={level.id}
              id={`level-${level.id}`}
              className={`scroll-mt-24 rounded-3xl border p-5 sm:p-7 ${
                open ? "border-signal/45 bg-ink-900" : "border-edge bg-ink-900/60"
              }`}
              aria-labelledby={`level-${level.id}-title`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border font-mono text-lg font-semibold ${
                      open
                        ? "border-signal/50 bg-signal/10 text-signal"
                        : "border-edge-strong bg-ink-850 text-mist-400"
                    }`}
                  >
                    {toBn(String(level.id).padStart(2, "0"))}
                  </span>
                  <div>
                    <h2 id={`level-${level.id}-title`} className="text-xl font-bold text-mist-50 sm:text-2xl">
                      {level.title}
                    </h2>
                    <p className="text-sm text-mist-400">{level.tagline}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-edge bg-ink-850 px-2.5 py-1 text-xs text-mist-400">
                    {level.duration}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      open ? "bg-signal/15 text-signal" : "bg-ink-800 text-mist-500"
                    }`}
                  >
                    {open ? "এখন খোলা" : "শিগগিরই"}
                  </span>
                </div>
              </div>

              <ul className="mt-4 flex flex-wrap gap-2" aria-label="যা শিখবে">
                {level.topics.map((topic) => (
                  <li
                    key={topic}
                    className="rounded-lg border border-edge bg-ink-950/60 px-2.5 py-1 text-[13px] text-mist-300"
                  >
                    {topic}
                  </li>
                ))}
              </ul>

              <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-edge bg-ink-950/50 p-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-mist-500">শেষে বানাবে</dt>
                  <dd className="mt-1 text-mist-200">{level.project}</dd>
                </div>
                <div className="rounded-xl border border-edge bg-ink-950/50 p-3.5">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-mist-500">হার্ডওয়্যার</dt>
                  <dd className="mt-1 text-mist-200">{level.hardware}</dd>
                </div>
              </dl>

              {open ? <LevelLessons levelId={level.id} /> : null}
            </section>
          );
        })}
      </div>

      <div className="mt-10 rounded-2xl border border-edge bg-ink-900 p-5 text-sm leading-7 text-mist-300 sm:p-6">
        <p>
          অ্যাপের পূর্ণ নকশা — ফিচার, টেক স্ট্যাক, ডেটা মডেল আর রোডম্যাপ — আছে রেপোর{" "}
          <span className="font-mono text-mist-100">docs/BLUEPRINT.md</span> ফাইলে।
        </p>
      </div>
    </div>
  );
}
