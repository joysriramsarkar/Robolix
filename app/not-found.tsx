import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-start px-4 py-20 sm:px-6">
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-signal">404</p>
      <h1 className="mt-3 text-3xl font-bold text-mist-50">এই পথটা এখনো তৈরি হয়নি</h1>
      <p className="mt-3 text-base leading-8 text-mist-300">
        তুমি যে পাতা খুঁজছ, সেটা নেই। রোডম্যাপে ফিরে গিয়ে স্তর ০ থেকে শুরু করো — অথবা সরাসরি
        সিমুলেটরে গিয়ে রোবট চালাও।
      </p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          href="/roadmap"
          className="inline-flex min-h-11 items-center rounded-xl bg-signal px-5 text-sm font-semibold text-ink-950 hover:bg-signal-dim"
        >
          রোডম্যাপে যাও
        </Link>
        <Link
          href="/simulator"
          className="inline-flex min-h-11 items-center rounded-xl border border-edge-strong bg-ink-900 px-5 text-sm font-semibold text-mist-100 hover:bg-ink-800"
        >
          সিমুলেটর খোলো
        </Link>
      </div>
    </div>
  );
}
