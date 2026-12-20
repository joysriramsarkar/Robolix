"use client";

import { useEffect, useRef, useState } from "react";
import type { QuizQuestion } from "@/content/level-0";
import { toBn } from "@/content/levels";

const OPTION_LABELS = ["ক", "খ", "গ", "ঘ"];

export function Quiz({
  questions,
  onComplete,
}: {
  questions: QuizQuestion[];
  onComplete?: () => void;
}) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const notified = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const correctCount = questions.filter((q) => picked[q.id] === q.answer).length;
  const allCorrect = correctCount === questions.length;

  useEffect(() => {
    if (allCorrect && !notified.current) {
      notified.current = true;
      onCompleteRef.current?.();
    }
  }, [allCorrect]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-mist-400">
          সঠিক উত্তর:{" "}
          <span className="font-mono text-signal">
            {toBn(correctCount)}/{toBn(questions.length)}
          </span>
        </p>
        {allCorrect ? (
          <span className="rounded-full border border-signal/40 bg-signal/10 px-3 py-1 text-xs font-semibold text-signal">
            সব উত্তর ঠিক — পাঠ সম্পন্ন
          </span>
        ) : null}
      </div>

      <ol className="space-y-4">
        {questions.map((q, index) => {
          const choice = picked[q.id];
          const solved = choice === q.answer;
          return (
            <li key={q.id} className="rounded-2xl border border-edge bg-ink-900 p-4 sm:p-5">
              <p className="flex gap-2 text-[15px] font-semibold leading-relaxed text-mist-50">
                <span className="font-mono text-signal">{toBn(index + 1)}.</span>
                <span>{q.question}</span>
              </p>
              <div className="mt-3 grid gap-2">
                {q.options.map((option, optionIndex) => {
                  const isCorrectOption = optionIndex === q.answer;
                  const showCorrect = solved && isCorrectOption;
                  const showWrong = choice === optionIndex && !isCorrectOption;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={solved}
                      onClick={() => {
                        if (!solved) {
                          setPicked((previous) => ({ ...previous, [q.id]: optionIndex }));
                        }
                      }}
                      className={`flex items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[15px] leading-relaxed transition-colors ${
                        showCorrect
                          ? "border-signal/60 bg-signal/10 text-mist-50"
                          : showWrong
                            ? "border-coral/60 bg-coral/10 text-mist-100"
                            : solved
                              ? "border-edge bg-ink-850/60 text-mist-500"
                              : "border-edge bg-ink-850 text-mist-100 hover:border-edge-strong hover:bg-ink-800"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[11px] ${
                          showCorrect
                            ? "border-signal bg-signal text-ink-950"
                            : showWrong
                              ? "border-coral bg-coral text-ink-950"
                              : "border-edge-strong text-mist-400"
                        }`}
                        aria-hidden="true"
                      >
                        {showCorrect ? "✓" : showWrong ? "✕" : OPTION_LABELS[optionIndex]}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
              {choice !== undefined ? (
                solved ? (
                  <p className="mt-3 rounded-xl border border-signal/30 bg-signal/[0.07] px-3.5 py-2.5 text-sm leading-relaxed text-mist-200">
                    <span className="font-semibold text-signal">ঠিক আছে! </span>
                    {q.explain}
                  </p>
                ) : (
                  <p className="mt-3 rounded-xl border border-coral/30 bg-coral/[0.07] px-3.5 py-2.5 text-sm text-mist-200">
                    ঠিক হয়নি — আবার ভাবো, অন্য অপশন বেছে নাও।
                  </p>
                )
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
