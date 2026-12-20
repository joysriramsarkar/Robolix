"use client";

import Link from "next/link";
import { getLevelLessons } from "@/content/lessons";
import { toBn } from "@/content/levels";
import { useProgress } from "@/components/progress";

export function LevelLessons({ levelId }: { levelId: number }) {
  const { isDone, ready } = useProgress();
  const lessons = getLevelLessons(levelId);
  const doneCount = ready ? lessons.filter((lesson) => isDone(lesson.slug)).length : 0;

  return (
    <div className="mt-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-wider text-signal">
          স্তর {toBn(levelId)}-এর পাঠ
        </p>
        <p className="text-xs text-mist-400">
          সম্পন্ন:{" "}
          <span className="font-mono text-signal">
            {toBn(doneCount)}/{toBn(lessons.length)}
          </span>
        </p>
      </div>
      <ol className="grid gap-3">
        {lessons.map((lesson) => {
          const done = ready && isDone(lesson.slug);
          return (
            <li key={lesson.slug}>
              <Link
                href={`/learn/${lesson.slug}`}
                className="flex items-start gap-4 rounded-2xl border border-edge bg-ink-950/60 p-4 transition-colors hover:border-signal/45 hover:bg-ink-850"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-mono text-sm font-semibold ${
                    done
                      ? "border-signal/50 bg-signal/15 text-signal"
                      : "border-edge-strong bg-ink-850 text-mist-300"
                  }`}
                >
                  {done ? "✓" : toBn(lesson.order)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-mist-50">{lesson.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        lesson.kind === "lab"
                          ? "bg-signal/10 text-signal"
                          : "bg-aqua/10 text-aqua"
                      }`}
                    >
                      {lesson.kind === "lab" ? "সিমুলেশন ল্যাব" : "তত্ত্ব"}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-mist-400">
                    {lesson.summary}
                  </span>
                  <span className="mt-1.5 block text-xs text-mist-500">
                    {toBn(lesson.minutes)} মিনিট ·{" "}
                    <span className={done ? "text-signal" : "text-mist-300"}>
                      {done ? "সম্পন্ন — আবার দেখো" : "শুরু করো →"}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
