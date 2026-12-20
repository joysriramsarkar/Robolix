"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "robopath.progress.v1";
const SYNC_EVENT = "robopath:progress";

interface Progress {
  completed: string[];
}

function readProgress(): Progress {
  if (typeof window === "undefined") return { completed: [] };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { completed: [] };
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return {
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((slug): slug is string => typeof slug === "string")
        : [],
    };
  } catch {
    return { completed: [] };
  }
}

function writeProgress(progress: Progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(SYNC_EVENT));
}

export function useProgress() {
  const [completed, setCompleted] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setCompleted(readProgress().completed);
    sync();
    setReady(true);
    window.addEventListener(SYNC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SYNC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const markDone = useCallback((slug: string) => {
    const current = readProgress();
    if (current.completed.includes(slug)) return;
    writeProgress({ completed: [...current.completed, slug] });
  }, []);

  const resetProgress = useCallback(() => {
    writeProgress({ completed: [] });
  }, []);

  return {
    completed,
    ready,
    markDone,
    resetProgress,
    isDone: (slug: string) => completed.includes(slug),
  };
}
