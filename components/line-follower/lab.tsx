"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LineFollowerSim, type SimStatus } from "@/lib/sim/robot.ts";
import { renderSim } from "@/lib/sim/render.ts";
import {
  formatPythonError,
  loadPythonRuntime,
  wrapUserCode,
  type PyodideLike,
} from "@/lib/python-runtime";

type Phase = "idle" | "loading" | "running" | "done" | "failed";
type Outcome = SimStatus | "error" | "finished" | null;

interface Waiter {
  at: number;
  resolve: () => void;
  reject: (error: Error) => void;
}

interface Hud {
  time: number;
  lapPct: number;
  sensors: [number, number, number];
}

const CODE_KEY = "robopath.lab.code.v1";
const SPEEDS = [1, 2, 4];
const PACE = 2;

function getSim(ref: { current: LineFollowerSim | null }): LineFollowerSim {
  if (!ref.current) ref.current = new LineFollowerSim();
  return ref.current;
}

function isRunning(sim: LineFollowerSim): boolean {
  return sim.state.status === "running";
}

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return String(error);
}

export interface LineFollowerLabProps {
  starter: string;
  solution: string;
  goal: string;
  hints: string[];
  onPass?: () => void;
}

export function LineFollowerLab({ starter, solution, goal, hints, onPass }: LineFollowerLabProps) {
  const simRef = useRef<LineFollowerSim | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waitersRef = useRef<Waiter[]>([]);
  const runIdRef = useRef(0);
  const busyRef = useRef(false);
  const pyRef = useRef<PyodideLike | null>(null);
  const speedRef = useRef(PACE);
  const codeRef = useRef(starter);
  const onPassRef = useRef(onPass);
  onPassRef.current = onPass;

  const [code, setCode] = useState(starter);
  const [codeLoaded, setCodeLoaded] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [error, setError] = useState<{ summary: string; detail: string } | null>(null);
  const [consoleLines, setConsoleLines] = useState<string[]>([]);
  const [speed, setSpeed] = useState(1);
  const [hud, setHud] = useState<Hud>({ time: 0, lapPct: 0, sensors: [0, 1, 0] });

  codeRef.current = code;

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(CODE_KEY);
    } catch {
      saved = null;
    }
    if (saved && saved.trim().length) setCode(saved);
    setCodeLoaded(true);
  }, []);

  useEffect(() => {
    if (!codeLoaded) return;
    try {
      window.localStorage.setItem(CODE_KEY, code);
    } catch {
      /* storage unavailable */
    }
  }, [code, codeLoaded]);

  useEffect(() => {
    let cancelled = false;
    loadPythonRuntime()
      .then((py) => {
        if (!cancelled) pyRef.current = py;
      })
      .catch(() => {
        /* retried when the user presses চালাও */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const finishRun = useCallback((status: SimStatus) => {
    setPhase(status === "done" ? "done" : "failed");
    setOutcome(status);
    if (status === "done") onPassRef.current?.();
  }, []);

  useEffect(() => {
    const sim = getSim(simRef);
    let raf = 0;
    let last = performance.now();
    let hudClock = 1;

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const cssW = canvas.clientWidth;
      const cssH = canvas.clientHeight;
      if (!cssW || !cssH) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(cssW * dpr);
      const h = Math.round(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(w / sim.track.width, 0, 0, h / sim.track.height, 0, 0);
      renderSim(ctx, sim);
    };

    const tick = (now: number) => {
      const dtReal = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (sim.state.status === "running") {
        let remaining = dtReal * speedRef.current;
        while (remaining > 1e-6 && sim.state.status === "running") {
          const step = Math.min(remaining, 1 / 120);
          sim.step(step);
          remaining -= step;
        }

        const pending = waitersRef.current;
        if (sim.state.status === "running") {
          const keep: Waiter[] = [];
          for (const waiter of pending) {
            if (waiter.at <= sim.state.time + 1e-9) waiter.resolve();
            else keep.push(waiter);
          }
          waitersRef.current = keep;
        } else {
          waitersRef.current = [];
          const reason = sim.state.status;
          for (const waiter of pending) waiter.reject(new Error(`__ABORT__:${reason}`));
          finishRun(reason);
        }
      }

      draw();

      hudClock += dtReal;
      if (hudClock >= 0.08) {
        hudClock = 0;
        const st = sim.state;
        setHud({
          time: st.time,
          lapPct: Math.max(0, Math.min(1, st.progress / sim.track.length)),
          sensors: [st.sensors[0], st.sensors[1], st.sensors[2]],
        });
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finishRun]);

  const run = useCallback(async () => {
    const sim = getSim(simRef);
    if (isRunning(sim) || busyRef.current) return;

    busyRef.current = true;
    const runId = ++runIdRef.current;
    sim.start();
    setError(null);
    setConsoleLines([]);
    setOutcome(null);
    setHud({ time: 0, lapPct: 0, sensors: [sim.state.sensors[0], sim.state.sensors[1], sim.state.sensors[2]] });
    setPhase("loading");

    try {
      const py = pyRef.current ?? (await loadPythonRuntime());
      pyRef.current = py;
      if (runId !== runIdRef.current) return;

      const bridge = {
        read_line: () => {
          const s = sim.state.sensors;
          return [s[0], s[1], s[2]];
        },
        set_motors: (left: number, right: number) => {
          sim.setMotors(left, right);
        },
        wait: (seconds: number) => {
          return new Promise<void>((resolve, reject) => {
            if (sim.state.status !== "running") {
              reject(new Error(`__ABORT__:${sim.state.status}`));
              return;
            }
            const delay = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
            waitersRef.current.push({
              at: sim.state.time + delay,
              resolve,
              reject,
            });
          });
        },
        get_time: () => sim.state.time,
        get_pose: () => sim.getPose(),
      };
      (globalThis as Record<string, unknown>).__robot = bridge;

      const pushOutput = (text: string) => {
        if (runIdRef.current !== runId) return;
        setConsoleLines((previous) => [...previous.slice(-40), text]);
      };
      py.setStdout({ batched: pushOutput });
      py.setStderr({ batched: pushOutput });

      setPhase("running");

      try {
        await py.runPythonAsync(wrapUserCode(codeRef.current));
        if (runId === runIdRef.current && isRunning(sim)) {
          sim.abort("stopped");
          setPhase("failed");
          setOutcome("finished");
        }
      } catch (err) {
        const message = errorMessage(err);
        if (!message.includes("__ABORT__") && runId === runIdRef.current) {
          sim.abort("stopped");
          setPhase("failed");
          setOutcome("error");
          setError(formatPythonError(message));
        }
      }
    } catch (err) {
      if (runId === runIdRef.current) {
        sim.abort("stopped");
        setPhase("failed");
        setOutcome("error");
        setError({
          summary: "Python রানটাইম লোড করা যায়নি। পেজটা রিফ্রেশ করে আবার চেষ্টা করো।",
          detail: errorMessage(err),
        });
      }
    } finally {
      busyRef.current = false;
    }
  }, []);

  const stop = useCallback(() => {
    runIdRef.current++;
    const sim = getSim(simRef);
    sim.abort("stopped");
    const pending = waitersRef.current;
    waitersRef.current = [];
    for (const waiter of pending) waiter.reject(new Error("__ABORT__:stopped"));
    setPhase("idle");
    setOutcome("stopped");
    setError(null);
  }, []);

  const reset = useCallback(() => {
    runIdRef.current++;
    const sim = getSim(simRef);
    const pending = waitersRef.current;
    waitersRef.current = [];
    for (const waiter of pending) waiter.reject(new Error("__ABORT__:stopped"));
    sim.reset();
    setPhase("idle");
    setOutcome(null);
    setError(null);
    setConsoleLines([]);
    setHud({ time: 0, lapPct: 0, sensors: [sim.state.sensors[0], sim.state.sensors[1], sim.state.sensors[2]] });
  }, []);

  const chooseSpeed = (value: number) => {
    setSpeed(value);
    speedRef.current = value * PACE;
  };

  const showSolution = () => {
    setCode(solution);
    if (phase === "done" || phase === "failed") {
      setPhase("idle");
      setOutcome(null);
      setError(null);
    }
  };

  const onEditorKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const el = event.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = el.value.slice(0, start) + "    " + el.value.slice(end);
      setCode(next);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 4;
      });
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      void run();
    }
  };

  const busy = phase === "loading" || phase === "running";
  const statusTone =
    phase === "done"
      ? "bg-signal"
      : phase === "running"
        ? "bg-aqua animate-pulse"
        : phase === "loading"
          ? "bg-amber animate-pulse"
          : phase === "failed"
            ? "bg-coral"
            : "bg-mist-500";
  const statusLabel =
    phase === "done"
      ? "সম্পন্ন"
      : phase === "running"
        ? "চলছে"
        : phase === "loading"
          ? "লোড হচ্ছে"
          : phase === "failed"
            ? "ব্যর্থ"
            : "প্রস্তুত";

  const banner = (() => {
    if (phase === "loading") {
      return {
        tone: "info" as const,
        title: "Python রানটাইম লোড হচ্ছে…",
        body: "প্রথমবার কয়েক সেকেন্ড লাগে। এরপর সবকিছু ব্রাউজারেই চলে — ইন্টারনেট ছাড়াও।",
      };
    }
    if (outcome === "done") {
      return {
        tone: "success" as const,
        title: `ল্যাপ সম্পন্ন! সময় ${hud.time.toFixed(1)} সেকেন্ড`,
        body: "সেন্সরের সিদ্ধান্ত ঠিক কাজ করছে। এখন গতি একটু বাড়িয়ে বা কমানোর পার্থক্য দেখে নাও।",
      };
    }
    if (outcome === "lost") {
      return {
        tone: "error" as const,
        title: "রোবট দাগ ছেড়ে ফেলেছে",
        body: "তিনটি সেন্সরই ৩ সেকেন্ডের বেশি সাদা দেখেছে। গতি একটু কমাও, নয়তো মোড়ে আরও জোরে ঘোরাও — নিচের ইঙ্গিতগুলো দেখো।",
      };
    }
    if (outcome === "out") {
      return {
        tone: "error" as const,
        title: "রোবট মাঠের বাইরে চলে গেছে",
        body: "গতি কমাও এবং বাঁক শুরু হলেই ঘোরানো শুরু করো।",
      };
    }
    if (outcome === "timeout") {
      return {
        tone: "error" as const,
        title: "৬০ সেকেন্ড পার হয়ে গেছে, ল্যাপ শেষ হয়নি",
        body: "রোবট হয়তো বেশি ধীরে চলছে বা দাগ ধরে রাখতে গিয়ে ঘুরছে। `wait(0.03)` কমাও বা মোটরের মান একটু বাড়াও।",
      };
    }
    if (outcome === "error" && error) {
      return {
        tone: "error" as const,
        title: `কোডে সমস্যা: ${error.summary}`,
        body: error.detail,
        mono: true,
      };
    }
    if (outcome === "finished") {
      return {
        tone: "warn" as const,
        title: "কোড শেষ হয়ে গেছে, কিন্তু ল্যাপ হয়নি",
        body: "`while True:` লুপের ভেতরে লাইন ফলোয়ের কোড রাখো, আর প্রতিবার লুপের শেষে `await robot.wait(0.03)` দাও।",
      };
    }
    if (outcome === "stopped") {
      return {
        tone: "info" as const,
        title: "থামানো হয়েছে",
        body: "আবার শুরু করতে ▶ চালাও চাপো, অথবা ↺ রিসেট দিয়ে শুরু থেকে দেখো।",
      };
    }
    return null;
  })();

  const bannerTone = {
    success: "border-signal/50 bg-signal/10 text-mist-50",
    error: "border-coral/50 bg-coral/10 text-mist-50",
    warn: "border-amber/50 bg-amber/10 text-mist-50",
    info: "border-aqua/40 bg-aqua/10 text-mist-50",
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-edge bg-ink-900 shadow-2xl shadow-black/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className={`h-2.5 w-2.5 rounded-full ${statusTone}`} aria-hidden="true" />
          <h2 className="text-base font-semibold text-mist-50">লাইন ফলোয়ার সিমুলেটর</h2>
          <span className="rounded-md border border-edge bg-ink-850 px-2 py-0.5 text-xs text-mist-300">
            {statusLabel}
          </span>
        </div>
        <div
          className="flex items-center gap-1 rounded-lg border border-edge bg-ink-950 p-1 font-mono text-xs"
          role="group"
          aria-label="সিমুলেশনের গতি"
        >
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => chooseSpeed(value)}
              aria-pressed={speed === value}
              className={`min-h-9 rounded-md px-2.5 py-1 transition-colors ${
                speed === value
                  ? "bg-signal text-ink-950 font-semibold"
                  : "text-mist-400 hover:bg-ink-800 hover:text-mist-100"
              }`}
            >
              {value}×
            </button>
          ))}
        </div>
      </div>

      <div className="relative bg-[#08101a]">
        <canvas
          ref={canvasRef}
          className="block w-full"
          style={{ aspectRatio: "1000 / 680" }}
          role="img"
          aria-label="লাইন ফলোয়ার সিমুলেটরের দৃশ্য: রোবট একটি বাঁকানো পথ ধরে চলছে"
        />
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
          <span className="rounded-lg border border-edge bg-ink-950/85 px-2.5 py-1 font-mono text-xs text-mist-100 backdrop-blur">
            {hud.time.toFixed(1)}s
          </span>
          <span className="rounded-lg border border-edge bg-ink-950/85 px-2.5 py-1 font-mono text-xs text-mist-300 backdrop-blur">
            ল্যাপ {Math.round(hud.lapPct * 100)}%
          </span>
        </div>
      </div>

      <div
        className="h-1.5 w-full bg-ink-850"
        role="progressbar"
        aria-label="ল্যাপের অগ্রগতি"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hud.lapPct * 100)}
      >
        <div
          className="h-full bg-signal transition-[width] duration-100"
          style={{ width: `${hud.lapPct * 100}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-edge px-4 py-3 sm:px-5">
        <div className="flex items-center gap-3" aria-label="সেন্সরের অবস্থা">
          {(["বাম", "মাঝ", "ডান"] as const).map((label, index) => {
            const on = hud.sensors[index] === 1;
            return (
              <span key={label} className="flex items-center gap-1.5 text-xs text-mist-300">
                <span
                  className={`inline-block h-3 w-3 rounded-full border ${
                    on
                      ? "border-signal bg-signal shadow-[0_0_10px_rgba(200,242,90,0.7)]"
                      : "border-edge-strong bg-ink-800"
                  }`}
                  aria-hidden="true"
                />
                {label}
                <span className="font-mono text-mist-500">{on ? 1 : 0}</span>
              </span>
            );
          })}
        </div>
        <p className="text-xs text-mist-500">
          সেন্সর: <span className="font-mono text-mist-300">১ = দাগে আছে</span>,{" "}
          <span className="font-mono text-mist-300">০ = সাদা</span>
        </p>
      </div>

      <div aria-live="polite">
        {banner ? (
          <div className={`border-b px-4 py-3 text-sm sm:px-5 ${bannerTone[banner.tone]}`}>
            <p className="font-semibold">{banner.title}</p>
            <p className={`mt-0.5 text-mist-300 ${banner.mono ? "font-mono text-xs" : ""}`}>
              {banner.body}
            </p>
          </div>
        ) : null}
      </div>

      <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="lab-code" className="font-mono text-xs uppercase tracking-wider text-mist-500">
              main.py · Python
            </label>
            <button
              type="button"
              onClick={showSolution}
              className="rounded-md px-2 py-1 text-xs text-mist-400 underline decoration-edge-strong underline-offset-4 hover:text-mist-100"
            >
              সমাধান বসাও
            </button>
          </div>
          <textarea
            id="lab-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            onKeyDown={onEditorKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            wrap="off"
            rows={15}
            className="block min-h-72 w-full resize-y rounded-xl border border-edge bg-ink-950 p-3.5 font-mono text-[13px] leading-6 text-mist-100 caret-signal outline-none transition-colors focus:border-signal/60"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {busy ? (
              <button
                type="button"
                onClick={stop}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-coral/50 bg-coral/10 px-4 text-sm font-semibold text-coral transition-colors hover:bg-coral/20"
              >
                <span aria-hidden="true">■</span> থামাও
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void run()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-signal px-5 text-sm font-semibold text-ink-950 transition-colors hover:bg-signal-dim"
              >
                <span aria-hidden="true">▶</span> চালাও
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-edge-strong bg-ink-850 px-4 text-sm font-medium text-mist-100 transition-colors hover:bg-ink-800"
            >
              <span aria-hidden="true">↺</span> রিসেট
            </button>
            <span className="ml-auto hidden font-mono text-[11px] text-mist-500 sm:inline">
              Ctrl/⌘ + Enter = চালাও
            </span>
          </div>
        </div>

        <aside className="flex flex-col gap-3">
          <div className="rounded-xl border border-signal/35 bg-signal/[0.06] p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-signal">লক্ষ্য</p>
            <p className="mt-1.5 text-sm leading-relaxed text-mist-100">{goal}</p>
          </div>

          <div className="rounded-xl border border-edge bg-ink-850 p-4">
            <p className="font-mono text-[11px] uppercase tracking-wider text-mist-500">
              রোবটের API
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="font-mono text-xs text-aqua">robot.read_line()</dt>
                <dd className="text-mist-300">→ (বাম, মাঝ, ডান) — ১ মানে দাগ, ০ মানে সাদা</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-aqua">robot.set_motors(left, right)</dt>
                <dd className="text-mist-300">গতি −১০০ থেকে ১০০; ডান চাকা বেশি জোরে হলে বাঁয়ে ঘোরে, বাম চাকা বেশি হলে ডানে</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-aqua">await robot.wait(seconds)</dt>
                <dd className="text-mist-300">সিমুলেশনকে এত সেকেন্ড এগোতে দেয়</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-aqua">robot.get_time()</dt>
                <dd className="text-mist-300">এখন পর্যন্ত কত সেকেন্ড পার হয়েছে</dd>
              </div>
            </dl>
          </div>

          <details className="group rounded-xl border border-edge bg-ink-850 p-4">
            <summary className="cursor-pointer select-none text-sm font-medium text-mist-100 marker:text-mist-500">
              ইঙ্গিত দেখাও
            </summary>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-mist-300">
              {hints.map((hint) => (
                <li key={hint}>{hint}</li>
              ))}
            </ul>
          </details>

          {consoleLines.length > 0 ? (
            <div className="rounded-xl border border-edge bg-ink-950 p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-mist-500">
                print() আউটপুট
              </p>
              <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap font-mono text-xs text-mist-300">
                {consoleLines.join("\n")}
              </pre>
            </div>
          ) : null}
        </aside>
      </div>
    </section>
  );
}
