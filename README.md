# রোবোপথ (RoboPath)

বাংলা ভাষায় রোবটিক্স শেখার ইন্টারঅ্যাকটিভ মনোরেপো — একই ভিশনের তিনটি সাবপ্রজেক্ট:

- **ওয়েব অ্যাপ (রোবোপথ)** — Next.js, রিপোর রুটে: ৯টি স্তরের পাঠ ও কুইজ, ব্রাউজারেই চলা Python সিমুলেটর, আর হাতে-কলমে সার্কিট ওয়ার্কশপ।
- **Android অ্যাপ (রোবোটিক্স ল্যাব / Robolix)** — Kotlin + Jetpack Compose, `android/` ফোল্ডারে: ৬টি ট্র্যাকের ২৮টি পাঠ, ৬টি সিমুলেটর, প্রজেক্ট, কুইজ ও টুলকিট।
- **RoboGuru ওয়ার্কস্পেস** — Flutter অ্যাপ, FastAPI ব্যাকএন্ড, ২D সিমুলেটর, ইন্টারঅ্যাকটিভ ল্যাব ও ২৩ খণ্ডের জ্ঞানভাণ্ডার, `roboguru/` ফোল্ডারে।

## ওয়েব অ্যাপের বৈশিষ্ট্য

- **৯টি স্তর, ২৮টি পাঠ** (স্তর ০–৮): তত্ত্ব, সূত্র, টেবিল, কোড উদাহরণ ও প্রতিটি পাঠের শেষে কুইজ।
- **২টি Python ল্যাব** — `first-python` (স্তর ০) ও `control-pid-lab` (স্তর ৪): Pyodide দিয়ে ব্রাউজারেই আসল Python কোড লিখে ২D লাইন ফলোয়ার রোবট চালানো যায়।
- **লাইন ফলোয়ার সিমুলেটর** (`/simulator`): ডিফারেন্সিয়াল ড্রাইভ, তিনটি IR সেন্সর, বাঁকওয়ালা বদ্ধ ট্র্যাক, ৬০ সেকেন্ডের সীমা, ল্যাপ/দাগ হারানো/আউট লজিক।
- **সার্কিট ওয়ার্কশপ** (`/workshop`): Arduino UNO, LED, রেজিস্টর, বাটন, সার্ভো ও বাজার দিয়ে তার টেনে সার্কিট বানিয়ে লাইভ যাচাই — শর্ট সার্কিট, রেজিস্টর ছাড়া LED, উল্টো LED ইত্যাদি বাংলায় ধরা পড়ে।
- **অগ্রগতি সংরক্ষণ**: পাঠ শেষের অবস্থা, ল্যাবের কোড ও ওয়ার্কশপের সার্কিট এই ডিভাইসের `localStorage`-এ থাকে।
- **অফলাইন-বান্ধব**: Python রানটাইম (Pyodide) নিজের সার্ভার থেকেই `/pyodide/` পথে লোড হয়, কোনো CDN দরকার নেই।

## Android অ্যাপের বৈশিষ্ট্য (`android/`)

- **৬টি ট্র্যাক, ২৮টি পাঠ**: ইলেকট্রনিক্স ও বেসিক, সেন্সর ও অ্যাকচুয়েটর, কোডিং ও কন্ট্রোলার, অ্যাডভান্সড রোবোটিক্স, হার্ডওয়্যার/পাওয়ার, ওপেন-সোর্স ও রিয়্যাল বিল্ড।
- **৬টি সিমুলেটর**: মডুলার রোবট ওয়ার্কবেঞ্চ, সার্কিট ও ওহম'স ল, স্বয়ংক্রিয় রোবট এরিনা, ২-DOF রোবট আর্ম, PID ওসিলোস্কোপ, ডিজিটাল লজিক গেট।
- **৬টি প্রজেক্ট ব্লুপ্রিন্ট ও ২৪টি কুইজ প্রশ্ন**, ১২টি কম্পোনেন্ট, ১২টি কোড স্নিপেট ও ১৬টি ওপেন-সোর্স রিসোর্স।
- **অগ্রগতি Room ডেটাবেসে** ডিভাইসে সংরক্ষিত; বাংলা ইন্টারফেস (হিন্দ সিলিগুড়ি ফন্ট) ও ডার্ক/লাইট থিম।

## RoboGuru ওয়ার্কস্পেসের বৈশিষ্ট্য (`roboguru/`)

- **২D রোবট সিমুলেটর** (`sim-web/index.html`): ফিজিক্স, সেন্সর, PID, কোড স্যান্ডবক্স ও ৮টি লেভেল — একটিই HTML ফাইল, কোনো সেটআপ ছাড়াই ব্রাউজারে চলে।
- **তিনটি ইন্টারঅ্যাকটিভ ল্যাব** (`labs/`): কনস্ট্রাক্টা (3D রোবট বিল্ডার), ব্লক-সিম (প্রোগ্রামিং সিমুলেটর) ও রক্সি (রোবট আর্ম সিমুলেটর)।
- **Flutter অ্যাপ** (`app/`): Android + Web, একই Dart সিম ইঞ্জিন (PID, ওয়ার্ল্ড, ফিজিক্স)।
- **FastAPI ব্যাকএন্ড** (`backend/`): JWT auth, কারিকুলাম API, অ্যাটেম্পট, লিডারবোর্ড, কুইজ, প্রগ্রেস সিঙ্ক ও মেন্টর স্টাব (SQLite)।
- **কারিকুলাম** (`curriculum/`): ১৭ মডিউল · ১৭৩ পাঠ · ৮টি সিম চ্যালেঞ্জ + রিসোর্স তালিকা (Flutter অ্যাসেটেও একই কপি)।
- **জ্ঞানভাণ্ডার** (`knowledge/`): ২৩ খণ্ড · ২৬৫ ফাইল (~২৪০টি পারমাণবিক বাংলা নোট)।
- **সম্পূর্ণ ব্লুপ্রিন্ট** (`BLUEPRINT.md`)।

## প্রযুক্তি

**ওয়েব**

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- React 19, TypeScript 5.9
- Tailwind CSS 4
- Pyodide 314 (ব্রাউজারে Python 3.14)

**Android**

- Kotlin 2.4.21, Jetpack Compose (Material 3), Navigation Compose
- Room 2.7 (অগ্রগতি), Android Gradle Plugin 9.1.1, Gradle 9.3.1
- minSdk 24, compileSdk 37

**RoboGuru**

- Flutter/Dart (Android + Web), FastAPI + SQLite (Python)
- স্ট্যাটিক HTML/JavaScript সিমুলেটর ও ল্যাব

## চালানো

### ওয়েব অ্যাপ

প্রয়োজন: Node.js 24+ ও pnpm।

```bash
pnpm install
pnpm dev
```

তারপর ব্রাউজারে <http://localhost:3000> খোলো।

### Android অ্যাপ

প্রয়োজন: JDK 17+ (JDK 21 দিয়ে যাচাই করা) ও Android SDK (compileSdk 37)।

```bash
cd android
./gradlew assembleDebug        # APK: app/build/outputs/apk/debug/app-debug.apk
./gradlew installDebug         # সংযুক্ত ডিভাইস/এমুলেটরে ইনস্টল
```

বিস্তারিত (ডিবগ কীস্টোর, `.env`, টেস্ট) → [`android/README.md`](android/README.md)।

### RoboGuru

```bash
# সিমুলেটর ও ল্যাব — কোনো সেটআপ নেই
# ব্রাউজারে roboguru/sim-web/index.html এবং roboguru/labs/index.html খোলো

# Flutter অ্যাপ
cd roboguru/app
flutter pub get
flutter run -d chrome      # ওয়েব
flutter run                # Android

# ব্যাকএন্ড
cd roboguru/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

বিস্তারিত → [`roboguru/README.md`](roboguru/README.md)।

### স্ক্রিপ্ট (ওয়েব)

| কমান্ড | কাজ |
|---|---|
| `pnpm dev` | ডেভেলপমেন্ট সার্ভার |
| `pnpm build` | প্রোডাকশন বিল্ড |
| `pnpm start` | বিল্ড করা অ্যাপ চালানো |
| `pnpm typecheck` | TypeScript যাচাই (`tsc --noEmit`) |
| `pnpm test` | সব ওয়েব টেস্ট (কনটেন্ট, সিমুলেটর/সার্কিট, আসল Python ল্যাব) |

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
app/                    Next.js App Router রুট (ওয়েব)
  page.tsx              হোম
  roadmap/page.tsx      ৯ স্তরের রোডম্যাপ ও অগ্রগতি
  learn/[slug]/page.tsx পাঠের পেজ (২৮টি স্ট্যাটিক রুট)
  simulator/page.tsx    মুক্ত সিমুলেটর
  workshop/page.tsx     সার্কিট ওয়ার্কশপ
  manifest.ts           PWA ম্যানিফেস্ট
content/                ওয়েব কনটেন্ট রেজিস্ট্রি ও পাঠ
  types.ts              Block / Lesson / LessonLab / QuizQuestion
  levels.ts             ৯টি স্তরের সংজ্ঞা
  lessons.ts            সব স্তর মিলিয়ে সাজানো তালিকা ও হেল্পার
  level-0.ts … level-8.ts
lib/
  sim/                  রোবট ফিজিক্স, ট্র্যাক, ক্যানভাস রেন্ডার
  circuit/              যন্ত্রাংশ, নেট-সিমুলেশন, টেমপ্লেট
  python-runtime.ts     Pyodide লোডার ও Python র‍্যাপার
  progress.ts           অগ্রগতির হিসাব
components/             ওয়েব UI (পাঠ, কুইজ, ল্যাব, ওয়ার্কশপ, হেডার/ফুটার)
public/pyodide/         ব্রাউজারের জন্য Pyodide অ্যাসেট
tests/                  node:test টেস্ট
android/                Android (Gradle) প্রজেক্ট
  settings.gradle.kts
  gradle/libs.versions.toml
  app/src/main/java/com/example/
    MainActivity.kt
    data/content/       পাঠ, প্রজেক্ট, কুইজ, টুলকিট ও ওপেন-সোর্স ডেটা
    data/local/         Room ডেটাবেস, DAO, এনটিটি
    data/RoboticsRepository.kt
    model/              Lesson, ProjectBlueprint, SimulatorType ইত্যাদি
    ui/navigation/      নেভিগেশন ও ট্যাব
    ui/screens/         হোম, কোর্স, পাঠ, সিম ল্যাব, টুলকিট, প্রজেক্ট, কুইজ
    ui/simulators/      ছয়টি সিমুলেটর ও ওয়ার্কবেঞ্চ ইঞ্জিন
    ui/theme/           রং, টাইপোগ্রাফি, থিম
    ui/viewmodel/       RoboticsViewModel
roboguru/               RoboGuru ওয়ার্কস্পেস
  BLUEPRINT.md          পূর্ণ নীল নকশা
  curriculum/           ১৭ মডিউল · ১৭৩ পাঠ · ৮ চ্যালেঞ্জ (JSON)
  knowledge/            ২৩ খণ্ড · ২৬৫ ফাইলের বাংলা জ্ঞানভাণ্ডার
  sim-web/index.html    ২D রোবট সিমুলেটর ও কোড স্যান্ডবক্স
  labs/                 কনস্ট্রাক্টা · ব্লক-সিম · রক্সি (HTML/JS)
  app/                  Flutter অ্যাপ (Android + Web)
  backend/              FastAPI স্কেলেটন (SQLite)
  uploads/              ল্যাবের স্ক্রিনশট
docs/BLUEPRINT.md       সম্পূর্ণ ভিশন, আর্কিটেকচার ও রোডম্যাপ
```

## টেস্ট

```bash
# ওয়েব
pnpm test
pnpm typecheck

# Android
cd android && ./gradlew testDebugUnitTest
```

- `tests/content.test.ts` — ২৮টি পাঠ, স্তর বিন্যাস, কুইজ ও ল্যাব কোডের অখণ্ডতা।
- `tests/simulator.test.ts` — সার্কিট সিমুলেশন, টেমপ্লেট সমাধান ও টেমপ্লেট আইডি যাচাই।
- `tests/python-labs.test.ts` — আসল Pyodide-এ পাঠের Python কোড চালিয়ে সিমুলেটরে যাচাই (প্রথম ল্যাব ও PID ল্যাবের সমাধান/স্টার্টার)।
- `android/app/src/test/` — JVM ইউনিট টেস্ট ও Robolectric টেস্ট।
- `roboguru/` — Flutter ও FastAPI সোর্স আছে, তবে তাদের ডিপেন্ডেন্সি/টেস্ট সেটআপ এই মনোরেপোতে বান্ডল করা নেই; `roboguru/README.md` দেখো।

## আরও জানতে

- [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md) — ভিশন, কারিকুলাম, আর্কিটেকচার, MVP গ্রহণযোগ্যতা ও রোডম্যাপ।
- [`android/README.md`](android/README.md) — Android অ্যাপের বিল্ড, টেস্ট ও কাঠামো।
- [`roboguru/README.md`](roboguru/README.md) — RoboGuru ওয়ার্কস্পেসের সূচি ও দ্রুত শুরু।
- [`roboguru/BLUEPRINT.md`](roboguru/BLUEPRINT.md) — RoboGuru-এর সম্পূর্ণ নীল নকশা।
- [`roboguru/knowledge/README.md`](roboguru/knowledge/README.md) — ২৩ খণ্ডের বাংলা জ্ঞানভাণ্ডার।
