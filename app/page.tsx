import Link from "next/link";
import { HeroArt } from "@/components/hero-art";
import { ContinueCta } from "@/components/study-progress";
import { getLevelLessons, allLessons } from "@/content/lessons";
import { levels, toBn } from "@/content/levels";

const HOW_IT_WORKS = [
  {
    step: "০১",
    title: "বুঝো",
    text: "ছোট ছোট পাঠ, ডায়াগ্রাম আর চেনা উদাহরণ — তত্ত্ব যতটুকু দরকার, ঠিক ততটুকু।",
  },
  {
    step: "০২",
    title: "সিমুলেটরে চালাও",
    text: "ব্রাউজারেই Python লিখে রোবটকে দৌড়াতে দেখো; সেন্সর কী দেখছে তা লাইভ বোঝো।",
  },
  {
    step: "০৩",
    title: "আসল রোবটে বানাও",
    text: "একই নিয়ম, একই কোড — Arduino, ESP32 থেকে রোবট আর্ম পর্যন্ত নিয়ে যাও।",
  },
];

const LEVEL_COUNT = toBn(levels.length);

const STATS = [
  { value: LEVEL_COUNT, label: "স্তর, শূন্য থেকে বিশ্বমান" },
  { value: toBn(allLessons.length), label: `পাঠ, ${LEVEL_COUNT}টি স্তর জুড়ে` },
  { value: "Python", label: "ব্রাউজারেই সিমুলেশন" },
  { value: "PWA", label: "ফোনে ইনস্টলযোগ্য" },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-edge/70">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-70" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-44 left-1/2 h-[420px] w-[680px] -translate-x-1/2 rounded-full bg-signal/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 pb-14 pt-12 sm:px-6 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pb-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-edge-strong bg-ink-900/80 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden="true" />
              Robotics Academy · বাংলা
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-[1.12] tracking-tight text-mist-50 sm:text-5xl lg:text-[3.6rem]">
              শূন্য থেকে <span className="text-signal">বিশ্বমানের</span> রোবট।
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-mist-300 sm:text-lg">
              {LEVEL_COUNT}টি স্তরে শেখো — সেন্সর, কোড, মেকানিক্স, কন্ট্রোল, ROS 2 আর AI। প্রথম দিন থেকেই
              ব্রাউজারের সিমুলেটরে Python কোড লিখে রোবট চালাও।
            </p>
            <ContinueCta />
            <dl className="mt-9 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="rounded-xl border border-edge bg-ink-900/70 px-3.5 py-3">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <span className="block font-mono text-lg font-semibold text-signal">{stat.value}</span>
                    <span className="mt-0.5 block text-xs leading-snug text-mist-400">{stat.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mx-auto w-full max-w-xl">
            <HeroArt />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16" aria-labelledby="how-title">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">পদ্ধতি</p>
        <h2 id="how-title" className="mt-2 text-2xl font-bold tracking-tight text-mist-50 sm:text-3xl">
          যেভাবে শিখবে
        </h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="rounded-2xl border border-edge bg-ink-900 p-5">
              <span className="font-mono text-sm font-semibold text-signal">{item.step}</span>
              <h3 className="mt-2 text-lg font-bold text-mist-50">{item.title}</h3>
              <p className="mt-1.5 text-[15px] leading-7 text-mist-300">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-edge/70 bg-ink-900/40" aria-labelledby="path-title">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">শেখার পথ</p>
              <h2 id="path-title" className="mt-2 text-2xl font-bold tracking-tight text-mist-50 sm:text-3xl">
                {LEVEL_COUNT}টি স্তর, একটার পর একটা
              </h2>
            </div>
            <Link href="/roadmap" className="text-sm font-medium text-mist-300 underline decoration-edge-strong underline-offset-4 hover:text-mist-50">
              পূর্ণ রোডম্যাপ দেখো →
            </Link>
          </div>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {levels.map((level) => {
              const open = level.status === "open";
              return (
                <Link
                  key={level.id}
                  href={`/roadmap#level-${level.id}`}
                  className={`group flex flex-col rounded-2xl border p-4 transition-colors ${
                    open
                      ? "border-signal/45 bg-signal/[0.06] hover:border-signal/70"
                      : "border-edge bg-ink-900 hover:border-edge-strong"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-mono text-sm font-semibold ${open ? "text-signal" : "text-mist-500"}`}>
                      {toBn(String(level.id).padStart(2, "0"))}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        open ? "bg-signal/15 text-signal" : "bg-ink-800 text-mist-500"
                      }`}
                    >
                      {open ? "এখন খোলা" : "শিগগিরই"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-bold text-mist-50">{level.title}</h3>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-mist-400">{level.tagline}</p>
                  <p className="mt-3 text-xs text-mist-500">
                    {level.duration} · {toBn(getLevelLessons(level.id).length)} পাঠ
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16" aria-labelledby="lab-title">
        <div className="relative overflow-hidden rounded-3xl border border-signal/40 bg-gradient-to-br from-signal/[0.1] via-ink-900 to-ink-900 p-6 sm:p-10">
          <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-50" aria-hidden="true" />
          <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">ফিচার্ড ল্যাব · স্তর ০</p>
              <h2 id="lab-title" className="mt-2 text-2xl font-bold tracking-tight text-mist-50 sm:text-3xl">
                প্রথম রোবট কোড: লাইন ফলোয়ার
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist-300 sm:text-base">
                তিনটি সেন্সরের ০ আর ১ দেখে Python কোড দিয়ে রোবটকে দাগ ধরে চলতে শেখাও। ভুল করলে
                সাথে সাথে বুঝবে কেন — ব্রাউজারের ভেতরেই, কোনো হার্ডওয়্যার ছাড়া।
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/learn/first-python"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-signal px-6 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-signal-dim"
                >
                  পাঠ + ল্যাব খোলো <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/simulator"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-edge-strong bg-ink-950/60 px-6 text-[15px] font-semibold text-mist-100 transition-colors hover:bg-ink-800"
                >
                  শুধু সিমুলেটর
                </Link>
              </div>
            </div>
            <ul className="grid shrink-0 gap-2 text-sm text-mist-200 lg:w-64">
              {["তিনটি IR সেন্সর (বাম, মাঝ, ডান)", "Python 3 — ব্রাউজারেই, অফলাইনে", "৬০ সেকেন্ডে এক ল্যাপের চ্যালেঞ্জ", "রিয়েল-টাইম সেন্সর ও ল্যাপ HUD"].map((item) => (
                <li key={item} className="flex items-start gap-2.5 rounded-xl border border-edge bg-ink-950/50 px-3.5 py-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 sm:pb-16" aria-labelledby="workshop-title">
        <div className="rounded-3xl border border-edge bg-ink-900 p-6 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-aqua">নতুন · সার্কিট ওয়ার্কশপ</p>
              <h2 id="workshop-title" className="mt-2 text-2xl font-bold tracking-tight text-mist-50 sm:text-3xl">
                যন্ত্রাংশ হাতে ধরে, তার টেনে সার্কিট বানাও
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-mist-300 sm:text-base">
                Arduino, LED, রেজিস্টর, বাটন, সার্ভো আর বাজার বোর্ডে সাজাও, পিনে পিনে তার লাগাও, মান
                বদলাও — আর সাথে সাথেই দেখো কোন LED জ্বলছে, কোথায় শর্ট সার্কিট, কোন পিনে রোধ কম।
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/workshop"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-aqua px-6 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-aqua/85"
                >
                  ওয়ার্কশপ খোলো <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
            <ul className="grid shrink-0 gap-2 text-sm text-mist-200 lg:w-64">
              {["যন্ত্রাংশ ধরে সরাও, ঘোরাও, মুছে ফেলো", "পিন থেকে পিনে তার — টানলেই জোড়া", "লাইভ যাচাই: LED, সার্ভো, বাজার", "বাংলায় সতর্কতা: শর্ট, উল্টো LED, রোধ"].map((item) => (
                <li key={item} className="flex items-start gap-2.5 rounded-xl border border-edge bg-ink-950/50 px-3.5 py-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aqua" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
