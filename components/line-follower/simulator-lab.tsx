"use client";

import { useProgress } from "@/components/progress";
import { LineFollowerLab, type LineFollowerLabProps } from "./lab";

// The free simulator hosts the first-python lab, so passing it marks that
// lesson complete just like running the lab inside the lesson page.
export function SimulatorLab(props: Omit<LineFollowerLabProps, "onPass">) {
  const { markDone } = useProgress();
  return <LineFollowerLab {...props} onPass={() => markDone("first-python")} />;
}
