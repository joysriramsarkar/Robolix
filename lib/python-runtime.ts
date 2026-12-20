export interface PyodideLike {
  runPythonAsync(code: string): Promise<unknown>;
  runPython(code: string): unknown;
  setStdout(options: { batched: (text: string) => void }): void;
  setStderr(options: { batched: (text: string) => void }): void;
  globals: {
    set(name: string, value: unknown): void;
  };
}

declare global {
  interface Window {
    loadPyodide?: (options: { indexURL: string }) => Promise<PyodideLike>;
    __robopathPyodide?: Promise<PyodideLike>;
  }
}

const PYODIDE_INDEX = "/pyodide/";

export const ROBOT_WRAPPER = `
import js

def _bridge():
    return js.__robot

class _Robot:
    def read_line(self):
        values = _bridge().read_line().to_py()
        return (int(values[0]), int(values[1]), int(values[2]))

    def set_motors(self, left, right):
        _bridge().set_motors(float(left), float(right))

    def wait(self, seconds):
        return _bridge().wait(float(seconds))

    def get_time(self):
        return float(_bridge().get_time())

    def get_pose(self):
        pose = _bridge().get_pose().to_py()
        return (float(pose["x"]), float(pose["y"]), float(pose["theta"]))

robot = _Robot()
`;

let runtimePromise: Promise<PyodideLike> | null = null;

function ensureScript(src: string): Promise<void> {
  const existing = document.querySelector<HTMLScriptElement>(
    `script[data-robopath-src="${src}"]`,
  );
  if (existing) {
    if (existing.dataset.loaded === "1") return Promise.resolve();
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("স্ক্রিপ্ট লোড হয়নি")), {
        once: true,
      });
    });
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.robopathSrc = src;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "1";
        resolve();
      },
      { once: true },
    );
    script.addEventListener("error", () => reject(new Error("স্ক্রিপ্ট লোড হয়নি")), {
      once: true,
    });
    document.head.appendChild(script);
  });
}

export function loadPythonRuntime(): Promise<PyodideLike> {
  if (runtimePromise) return runtimePromise;
  if (typeof window !== "undefined" && window.__robopathPyodide) {
    runtimePromise = window.__robopathPyodide;
    return runtimePromise;
  }

  const pending = (async () => {
    await ensureScript(`${PYODIDE_INDEX}pyodide.js`);
    const loader = window.loadPyodide;
    if (!loader) throw new Error("Pyodide লোডার পাওয়া যায়নি");
    const py = await loader({ indexURL: PYODIDE_INDEX });
    py.runPython(ROBOT_WRAPPER);
    return py;
  })().catch((error) => {
    runtimePromise = null;
    if (typeof window !== "undefined") delete window.__robopathPyodide;
    throw error;
  });

  runtimePromise = pending;
  if (typeof window !== "undefined") window.__robopathPyodide = pending;
  return pending;
}

export function wrapUserCode(code: string): string {
  const body = code
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, "    ")
    .split("\n")
    .map((line) => (line.trim().length ? `    ${line}` : ""))
    .join("\n");

  return [
    "async def __robopath_main__():",
    body.trim().length ? body : "    pass",
    "",
    "await __robopath_main__()",
    "",
  ].join("\n");
}

const ERROR_HINTS: [RegExp, string][] = [
  [/SyntaxError/, "সিনট্যাক্স ভুল — বন্ধনী, কোলন (:) বা ইনডেন্টেশন ঠিক আছে কি না দেখো।"],
  [/IndentationError/, "ইনডেন্টেশন ভুল — একই ব্লকের লাইনগুলো একই জায়গা থেকে শুরু হওয়া উচিত।"],
  [/NameError/, "কোনো নাম পাওয়া যায়নি — বানান ঠিক আছে? (যেমন robot, left, center, right)"],
  [/AttributeError/, "robot-এর মেথডের নাম ঠিক আছে? read_line, set_motors, wait"],
  [/TypeError/, "মানের ধরন মিলছে না — সংখ্যা ঠিক জায়গায় দিয়েছ?"],
  [/ZeroDivisionError/, "শূন্য দিয়ে ভাগ করা যাবে না।"],
];

export function formatPythonError(raw: string): { summary: string; detail: string } {
  const lines = raw.trim().split("\n");
  const lastLine = lines[lines.length - 1] ?? raw;
  const hint = ERROR_HINTS.find(([pattern]) => pattern.test(lastLine))?.[1];

  const userLineMatch = raw.match(/__robopath_main__[\s\S]*?line (\d+)/);
  const lineNote = userLineMatch
    ? `লাইন ${Math.max(1, Number(userLineMatch[1]) - 1)}-এ সমস্যা আছে। `
    : "";

  return {
    summary: lineNote + (hint ?? "কোডে একটি ত্রুটি হয়েছে।"),
    detail: lastLine.trim(),
  };
}
