"use client";

import Link from "next/link";
import { allLessons } from "@/content/lessons";
import { levels, toBn } from "@/content/levels";
import { summarizeProgress } from "@/lib/progress";
import { useProgress } from "@/components/progress";

const FIRST_LAB = "/learn/first-python";
const ROADMAP_LABEL = `${toBn(levels.length)} স্তরের রোডম্যাপ`;

function ProgressBar({ done, total, percent }: { done: number; total: number; percent: number }) {
  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-ink-800"
      role="progressbar"
      aria-label="কোর্সের অগ্রগতি"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${toBn(done)}/${toBn(total)} পাঠ সম্পন্ন`}
    >
      <div className="h-full rounded-full bg-signal transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function ContinueCta() {
  const { completed, ready } = useProgress();
  const summary = summarizeProgress(completed, allLessons);
  const started = ready && summary.done > 0;
  const primaryHref = started && summary.next ? `/learn/${summary.next.slug}` : FIRST_LAB;
  const primaryLabel = summary.allDone
    ? `সব ${toBn(summary.total)}টি পাঠ শেষ — রিভিশন করো`
    : started && summary.next
      ? `চালিয়ে যাও: ${summary.next.title}`
      : "প্রথম ল্যাব শুরু করো";

  return (
    <div className="mt-7">
      <div className="flex flex-wrap gap-3">
        <Link
          href={primaryHref}
          className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-signal px-6 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-signal-dim"
        >
          {primaryLabel} <span aria-hidden="true">→</span>
        </Link>
        <Link
          href="/roadmap"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-edge-strong bg-ink-900 px-6 text-[15px] font-semibold text-mist-100 transition-colors hover:bg-ink-800"
        >
          {ROADMAP_LABEL}
        </Link>
      </div>
      {started ? (
        <div className="mt-4 max-w-md">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mist-400">
            <span>তোমার অগ্রগতি</span>
            <span className="font-mono text-signal">
              {toBn(summary.done)}/{toBn(summary.total)} পাঠ · {toBn(summary.percent)}%
            </span>
          </div>
          <div className="mt-1.5">
            <ProgressBar done={summary.done} total={summary.total} percent={summary.percent} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function RoadmapProgress() {
  const { completed, ready, resetProgress } = useProgress();
  const summary = summarizeProgress(completed, allLessons);
  const started = summary.done > 0;

  const heading = summary.allDone
    ? `সব ${toBn(summary.total)}টি পাঠ সম্পন্ন — দারুণ!`
    : started && summary.next
      ? `পরের পাঠ: ${summary.next.title}`
      : "তোমার শেখা এখনো শুরু হয়নি — প্রথম পাঠ দিয়ে শুরু করো";

  const reset = () => {
    if (window.confirm("সব পাঠের অগ্রগতি মুছে ফেলবে? এটা ফেরানো যাবে না।")) {
      resetProgress();
    }
  };

  return (
    <section
      aria-labelledby="progress-title"
      className="mt-8 rounded-3xl border border-edge bg-ink-900 p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-wider text-signal">তোমার অগ্রগতি</p>
          <h2 id="progress-title" className="mt-1 text-lg font-bold text-mist-50">
            {heading}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {started && summary.next ? (
            <Link
              href={`/learn/${summary.next.slug}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-signal px-4 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-dim"
            >
              চালিয়ে যাও <span aria-hidden="true">→</span>
            </Link>
          ) : null}
          {summary.allDone ? (
            <Link
              href={`/learn/${allLessons[0].slug}`}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-signal px-4 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-dim"
            >
              রিভিশন শুরু করো <span aria-hidden="true">→</span>
            </Link>
          ) : null}
          {ready && started ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-10 items-center rounded-xl border border-edge-strong bg-ink-950/60 px-4 text-sm font-medium text-mist-300 transition-colors hover:border-amber/50 hover:text-mist-50"
            >
              অগ্রগতি রিসেট
            </button>
          ) : null}
        </div>
      </div>
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mist-400">
          <span>
            সম্পন্ন:{" "}
            <span className="font-mono text-signal">
              {toBn(summary.done)}/{toBn(summary.total)} পাঠ
            </span>
          </span>
          <span className="font-mono text-mist-300">{toBn(summary.percent)}%</span>
        </div>
        <div className="mt-1.5">
          <ProgressBar done={summary.done} total={summary.total} percent={summary.percent} />
        </div>
      </div>
    </section>
  );
}
