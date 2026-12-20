import Link from "next/link";
import { RobotMark } from "@/components/robot-mark";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-edge/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5">
          <RobotMark className="h-8 w-8" />
          <div className="text-sm">
            <p className="font-semibold text-mist-100">রোবোপথ</p>
            <p className="text-mist-500">শূন্য থেকে বিশ্বমানের রোবট — বাংলায়।</p>
          </div>
        </div>
        <nav aria-label="ফুটার মেনু" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-mist-400">
          <Link href="/" className="hover:text-mist-50">
            হোম
          </Link>
          <Link href="/roadmap" className="hover:text-mist-50">
            রোডম্যাপ
          </Link>
          <Link href="/simulator" className="hover:text-mist-50">
            সিমুলেটর
          </Link>
          <Link href="/workshop" className="hover:text-mist-50">
            ওয়ার্কশপ
          </Link>
          <span className="font-mono text-xs text-mist-500">প্রোটোটাইপ v0.1</span>
        </nav>
      </div>
    </footer>
  );
}
