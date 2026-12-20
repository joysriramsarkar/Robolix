# রোবোপথ (RoboPath)

বাংলা ভাষায় রোবটিক্স শেখার ইন্টারঅ্যাক্টিভ ওয়েব অ্যাপ — ৯টি স্তরের পাঠ ও কুইজ, ব্রাউজারেই চলা Python সিমুলেটর, আর হাতে-কলমে সার্কিট ওয়ার্কশপ।

## বৈশিষ্ট্য

- **৯টি স্তর, ২৮টি পাঠ** (স্তর ০–৮): তত্ত্ব, সূত্র, টেবিল, কোড উদাহরণ ও প্রতিটি পাঠের শেষে কুইজ।
- **২টি Python ল্যাব** — `first-python` (স্তর ০) ও `control-pid-lab` (স্তর ৪): Pyodide দিয়ে ব্রাউজারেই আসল Python কোড লিখে ২D লাইন ফলোয়ার রোবট চালানো যায়।
- **লাইন ফলোয়ার সিমুলেটর** (`/simulator`): ডিফারেন্সিয়াল ড্রাইভ, তিনটি IR সেন্সর, বাঁকওয়ালা বদ্ধ ট্র্যাক, ৬০ সেকেন্ডের সীমা, ল্যাপ/দাগ হারানো/আউট লজিক।
- **সার্কিট ওয়ার্কশপ** (`/workshop`): Arduino UNO, LED, রেজিস্টর, বাটন, সার্ভো ও বাজার দিয়ে তার টেনে সার্কিট বানিয়ে লাইভ যাচাই — শর্ট সার্কিট, রেজিস্টর ছাড়া LED, উল্টো LED ইত্যাদি বাংলায় ধরা পড়ে।
- **অগ্রগতি সংরক্ষণ**: পাঠ শেষের অবস্থা, ল্যাবের কোড ও ওয়ার্কশপের সার্কিট এই ডিভাইসের `localStorage`-এ থাকে।
- **অফলাইন-বান্ধব**: Python রানটাইম (Pyodide) নিজের সার্ভার থেকেই `/pyodide/` পথে লোড হয়, কোনো CDN দরকার নেই।

## প্রযুক্তি

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- React 19, TypeScript 5.9
- Tailwind CSS 4
- Pyodide 314 (ব্রাউজারে Python 3.14)

## চালানো

প্রয়োজন: Node.js 24+ ও pnpm।

```bash
pnpm install
pnpm dev
```

তারপর ব্রাউজারে <http://localhost:3000> খোলো।

### স্ক্রিপ্ট

| কমান্ড | কাজ |
|---|---|
| `pnpm dev` | ডেভেলপমেন্ট সার্ভার |
| `pnpm build` | প্রোডাকশন বিল্ড |
| `pnpm start` | বিল্ড করা অ্যাপ চালানো |
| `pnpm typecheck` | TypeScript যাচাই (`tsc --noEmit`) |
| `pnpm test` | সব টেস্ট (কনটেন্ট, সিমুলেটর/সার্কিট, আসল Python ল্যাব) |

## Pyodide অ্যাসেট

`lib/python-runtime.ts` ব্রাউজারে `/pyodide/` থেকে Python রানটাইম লোড করে। `public/pyodide/`-এ নিচের ৫টি ফাইল থাকা বাধ্যতামূলক:

- `pyodide.js`
- `pyodide.asm.mjs`
- `pyodide.asm.wasm`
- `python_stdlib.zip`
- `pyodide-lock.json`

এগুলো `node_modules/pyodide/`-এর হুবহু কপি (রানটাইম ফাইল হলো `pyodide.js`, `pyodide-lock.json`, `python_stdlib.zip`; `pyodide.asm.mjs` ও `pyodide.asm.wasm` হলো `pyodide.js` যেগুলো মাঝপথে এনে লোড করে)। প্যাকেজ আপগ্রেড করলে কপিগুলো আবার মিলিয়ে নিতে হবে:

```bash
cp node_modules/pyodide/{pyodide.js,pyodide.asm.mjs,pyodide.asm.wasm,python_stdlib.zip,pyodide-lock.json} public/pyodide/
```

## প্রজেক্ট কাঠামো

```text
app/                    Next.js App Router রুট
  page.tsx              হোম
  roadmap/page.tsx      ৯ স্তরের রোডম্যাপ ও অগ্রগতি
  learn/[slug]/page.tsx পাঠের পেজ (২৮টি স্ট্যাটিক রুট)
  simulator/page.tsx    মুক্ত সিমুলেটর
  workshop/page.tsx     সার্কিট ওয়ার্কশপ
  manifest.ts           PWA ম্যানিফেস্ট
content/                কনটেন্ট রেজিস্ট্রি ও পাঠ
  types.ts              Block / Lesson / LessonLab / QuizQuestion
  levels.ts             ৯টি স্তরের সংজ্ঞা
  lessons.ts            সব স্তর মিলিয়ে সাজানো তালিকা ও হেল্পার
  level-0.ts … level-8.ts
lib/
  sim/                  রোবট ফিজিক্স, ট্র্যাক, ক্যানভাস রেন্ডার
  circuit/              যন্ত্রাংশ, নেট-সিমুলেশন, টেমপ্লেট
  python-runtime.ts     Pyodide লোডার ও Python র‍্যাপার
  progress.ts           অগ্রগতির হিসাব
components/             UI (পাঠ, কুইজ, ল্যাব, ওয়ার্কশপ, হেডার/ফুটার)
public/pyodide/         ব্রাউজারের জন্য Pyodide অ্যাসেট
tests/                  node:test টেস্ট
docs/BLUEPRINT.md       সম্পূর্ণ ভিশন, আর্কিটেকচার ও রোডম্যাপ
```

## টেস্ট

```bash
pnpm test
pnpm typecheck
```

- `tests/content.test.ts` — ২৮টি পাঠ, স্তর বিন্যাস, কুইজ ও ল্যাব কোডের অখণ্ডতা।
- `tests/simulator.test.ts` — সার্কিট সিমুলেশন, টেমপ্লেট সমাধান ও টেমপ্লেট আইডি যাচাই।
- `tests/python-labs.test.ts` — আসল Pyodide-এ পাঠের Python কোড চালিয়ে সিমুলেটরে যাচাই (প্রথম ল্যাব ও PID ল্যাবের সমাধান/স্টার্টার)।

## আরও জানতে

- [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md) — ভিশন, কারিকুলাম, আর্কিটেকচার, MVP গ্রহণযোগ্যতা ও রোডম্যাপ।
