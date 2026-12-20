"use client";

import { Fragment } from "react";
import Link from "next/link";
import type { Block, Lesson } from "@/content/level-0";
import { toBn } from "@/content/levels";
import { LineFollowerLab } from "@/components/line-follower/lab";
import { Quiz } from "@/components/quiz";
import { useProgress } from "@/components/progress";

function InlineText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-mist-50">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={index}
              className="rounded-md border border-edge bg-ink-850 px-1.5 py-0.5 font-mono text-[0.82em] text-aqua"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

const CALLOUT_STYLES = {
  tip: { box: "border-aqua/35 bg-aqua/[0.06]", title: "text-aqua", icon: "◆" },
  warn: { box: "border-amber/40 bg-amber/[0.07]", title: "text-amber", icon: "▲" },
  key: { box: "border-signal/40 bg-signal/[0.06]", title: "text-signal", icon: "★" },
} as const;

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "p":
      return (
        <p className="text-[17px] leading-8 text-mist-200">
          <InlineText text={block.text} />
        </p>
      );
    case "h":
      return (
        <h2 className="pt-2 text-xl font-bold leading-snug text-mist-50 sm:text-2xl">
          {block.text}
        </h2>
      );
    case "list":
      return (
        <ul className="space-y-2.5">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-[17px] leading-7 text-mist-200">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
              <span>
                <InlineText text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className="grid gap-3 sm:grid-cols-3">
          {block.items.map((item, index) => (
            <li key={item.title} className="rounded-2xl border border-edge bg-ink-900 p-4">
              <span className="font-mono text-xs text-signal">{toBn(index + 1)}</span>
              <p className="mt-1.5 font-semibold text-mist-50">{item.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-mist-300">{item.text}</p>
            </li>
          ))}
        </ol>
      );
    case "callout": {
      const style = CALLOUT_STYLES[block.tone];
      return (
        <aside className={`rounded-2xl border px-4 py-3.5 sm:px-5 sm:py-4 ${style.box}`}>
          <p className={`flex items-center gap-2 text-sm font-semibold ${style.title}`}>
            <span aria-hidden="true" className="text-xs">
              {style.icon}
            </span>
            {block.title}
          </p>
          <p className="mt-1.5 text-[15px] leading-7 text-mist-200">
            <InlineText text={block.text} />
          </p>
        </aside>
      );
    }
    case "code":
      return (
        <div className="overflow-hidden rounded-2xl border border-edge bg-ink-950">
          {block.label ? (
            <div className="border-b border-edge px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-mist-500">
              {block.label}
            </div>
          ) : null}
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6 text-mist-100">
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case "formula":
      return (
        <div className="rounded-2xl border border-edge bg-ink-900 p-4 sm:p-5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-signal">{block.label}</p>
          <pre className="mt-2 overflow-x-auto font-mono text-base leading-8 text-mist-50 sm:text-lg">
            {block.expr}
          </pre>
          {block.note ? <p className="mt-2 text-sm leading-relaxed text-mist-400">{block.note}</p> : null}
        </div>
      );
    case "table":
      return (
        <div className="overflow-x-auto rounded-2xl border border-edge">
          <table className="w-full min-w-[320px] border-collapse text-left text-sm">
            <thead className="bg-ink-850 text-mist-300">
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className="border-b border-edge px-4 py-2.5 font-semibold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 === 0 ? "bg-ink-900" : "bg-ink-900/50"}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="border-b border-edge/60 px-4 py-2.5 text-mist-200 last:border-b-0">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function LessonView({
  lesson,
  previous,
  next,
}: {
  lesson: Lesson;
  previous?: Lesson;
  next?: Lesson;
}) {
  const { isDone, markDone, ready } = useProgress();
  const done = ready && isDone(lesson.slug);
  const isLab = lesson.kind === "lab";
  const completeFromQuiz = () => markDone(lesson.slug);
  const completeFromLab = () => markDone(lesson.slug);

  return (
    <article className={isLab ? "mx-auto max-w-5xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8" : "mx-auto max-w-3xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8"}>
      <Link
        href={`/roadmap#level-${lesson.level}`}
        className="inline-flex items-center gap-1.5 rounded-lg text-sm text-mist-400 transition-colors hover:text-mist-50"
      >
        <span aria-hidden="true">←</span> স্তর {toBn(lesson.level)}-এর রূপরেখা
      </Link>

      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full border border-edge-strong bg-ink-850 px-2.5 py-1 font-mono text-mist-300">
            স্তর {toBn(lesson.level)} · পাঠ {toBn(lesson.order)}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 font-medium ${
              isLab
                ? "border border-signal/40 bg-signal/10 text-signal"
                : "border border-aqua/35 bg-aqua/10 text-aqua"
            }`}
          >
            {isLab ? "সিমুলেশন ল্যাব" : "তত্ত্ব"}
          </span>
          <span className="text-mist-500">{toBn(lesson.minutes)} মিনিট</span>
          {done ? (
            <span className="rounded-full border border-signal/40 bg-signal/10 px-2.5 py-1 font-medium text-signal">
              ✓ সম্পন্ন
            </span>
          ) : null}
        </div>
        <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-mist-50 sm:text-4xl">
          {lesson.title}
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-mist-400 sm:text-lg">{lesson.summary}</p>
      </header>

      <div className="mt-7 space-y-5">
        {lesson.blocks.map((block, index) => (
          <BlockView key={index} block={block} />
        ))}
      </div>

      {lesson.lab ? (
        <section className="mt-9" aria-label="সিমুলেশন ল্যাব">
          <h2 className="mb-3 text-xl font-bold text-mist-50 sm:text-2xl">এখন চালিয়ে দেখো</h2>
          <LineFollowerLab
            starter={lesson.lab.starter}
            solution={lesson.lab.solution}
            goal={lesson.lab.goal}
            hints={lesson.lab.hints}
            onPass={completeFromLab}
          />
        </section>
      ) : null}

      {lesson.quiz ? (
        <section className="mt-10" aria-label="কুইজ">
          <div className="mb-4 flex items-end justify-between gap-3">
            <h2 className="text-xl font-bold text-mist-50 sm:text-2xl">নিজেকে পরীক্ষা করো</h2>
            {isLab ? <span className="text-xs text-mist-500">ঐচ্ছিক অনুশীলন</span> : null}
          </div>
          <Quiz questions={lesson.quiz} onComplete={isLab ? undefined : completeFromQuiz} />
        </section>
      ) : null}

      <nav className="mt-12 grid gap-3 border-t border-edge pt-6 sm:grid-cols-2" aria-label="পাঠ নেভিগেশন">
        {previous ? (
          <Link
            href={`/learn/${previous.slug}`}
            className="rounded-2xl border border-edge bg-ink-900 p-4 transition-colors hover:border-edge-strong"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-mist-500">← আগের পাঠ</span>
            <span className="mt-1 block font-semibold text-mist-50">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/learn/${next.slug}`}
            className="rounded-2xl border border-signal/40 bg-signal/[0.06] p-4 text-right transition-colors hover:bg-signal/[0.1] sm:col-start-2"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-signal">পরের পাঠ →</span>
            <span className="mt-1 block font-semibold text-mist-50">{next.title}</span>
          </Link>
        ) : (
          <Link
            href="/roadmap"
            className="rounded-2xl border border-signal/40 bg-signal/[0.06] p-4 text-right transition-colors hover:bg-signal/[0.1] sm:col-start-2"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-signal">সব স্তর দেখো →</span>
            <span className="mt-1 block font-semibold text-mist-50">রোডম্যাপ</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
