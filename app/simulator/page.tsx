import type { Metadata } from "next";
import Link from "next/link";
import { SimulatorLab } from "@/components/line-follower/simulator-lab";
import { getLesson } from "@/content/level-0";

export const metadata: Metadata = {
  title: "লাইন ফলোয়ার সিমুলেটর",
  description:
    "ব্রাউজারেই Python লিখে ২D লাইন ফলোয়ার রোবট চালাও — তিনটি IR সেন্সর, লাইভ ফিজিক্স আর ল্যাপ চ্যালেঞ্জ।",
};

export default function SimulatorPage() {
  const lab = getLesson("first-python")?.lab;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-8 pt-8 sm:px-6 sm:pt-10">
      <header className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">মুক্ত সিমুলেটর</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-mist-50 sm:text-4xl">
          রোবট প্র্যাকটিস ল্যাব
        </h1>
        <p className="mt-3 text-base leading-8 text-mist-300">
          নিজের মতো Python কোড লিখে লাইন ফলোয়ার রোবট চালাও। রোবটকে এক পূর্ণ ল্যাপ শেষ করাও —
          ৬০ সেকেন্ডের মধ্যে, দাগ না ছেড়ে। নিয়মগুলো প্রথমে বুঝে নিতে চাইলে{" "}
          <Link
            href="/learn/first-python"
            className="font-medium text-aqua underline decoration-edge-strong underline-offset-4 hover:text-mist-50"
          >
            পাঠ ৩
          </Link>{" "}
          দেখো।
        </p>
      </header>

      {lab ? (
        <div className="mt-6">
          <SimulatorLab
            starter={lab.starter}
            solution={lab.solution}
            goal={lab.goal}
            hints={lab.hints}
          />
        </div>
      ) : null}
    </div>
  );
}
