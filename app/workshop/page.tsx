import type { Metadata } from "next";
import Link from "next/link";
import { Workshop } from "@/components/workshop/workshop";

export const metadata: Metadata = {
  title: "সার্কিট ওয়ার্কশপ",
  description:
    "যন্ত্রাংশ হাতে ধরে সরাও, পিনে পিনে তার টানাও, LED-রেজিস্টর-বাটন-সার্ভো-বাজার লাগিয়ে সার্কিট বানাও — ব্রাউজারেই লাইভ সিমুলেশনে।",
};

export default function WorkshopPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-8 pt-8 sm:px-6 sm:pt-10">
      <header className="max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">মুক্ত সার্কিট ওয়ার্কশপ</p>
        <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight text-mist-50 sm:text-4xl">
          হাতে-কলমে সার্কিট বানাও
        </h1>
        <p className="mt-3 text-base leading-8 text-mist-300">
          Arduino-র 5V, GND, D13 আর D9 পিন থেকে তার টেনে LED, রেজিস্টর, বাটন, সার্ভো আর বাজার জুড়ে দাও।
          যন্ত্রাংশ ধরে সরানো যায়, মান বদলানো যায়, আর ভুল থাকলে সাথে সাথে বাংলায় সতর্কতা দেখায়। আগে
          তত্ত্বটা ঝালিয়ে নিতে চাইলে{" "}
          <Link
            href="/learn/electronics-basics"
            className="font-medium text-aqua underline decoration-edge-strong underline-offset-4 hover:text-mist-50"
          >
            স্তর ১-এর বিদ্যুতের পাঠ
          </Link>{" "}
          দেখো।
        </p>
      </header>

      <div className="mt-6">
        <Workshop />
      </div>
    </div>
  );
}
