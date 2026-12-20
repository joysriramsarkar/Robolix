# RoboGuru — Flutter App (Android + Web)

শূন্য থেকে বিশ্বমানের রোবোটিক্স শেখার অ্যাপ। **ব্লুপ্রিন্টের** ক্লায়েন্ট ইমপ্লিমেন্টেশন।

## চালানোর নিয়ম

```bash
cd app
flutter pub get

# Web
flutter run -d chrome

# Android (ডিভাইস/এমুলেটর যুক্ত থাকলে)
flutter run

# রিলিজ
flutter build web
flutter build apk --release
```

## ডিজাইন সিস্টেম — "Quiet Robotics"

| টোকেন | মান | ব্যবহার |
|---|---|---|
| paper | `#FAFAF9` | ব্যাকগ্রাউন্ড |
| ink / inkSoft | `#1C1917` / `#57534E` | টেক্সট |
| border | `#E7E5E4` | ১px বর্ডার (ছায়া নেই) |
| accent (teal) | `#0D9488` | একমাত্র প্রধান রঙ |
| night | `#0C0A09` | সিম ক্যানভাস ("ইনস্ট্রুমেন্ট") |

নীতি: **ফাঁপা সাদা জায়গা · টাইপোগ্রাফির শক্তি (Hind Siliguri) · বর্ডার-বেসড কার্ড ·
নরম টিন্ট চিপ · ট্যাবুলার সংখ্যা · মাইক্রো আপার-কেস লেবেল**। কোনো হেভি শ্যাডো/গ্রেডিয়েন্ট নেই।

## স্ট্রাকচার

```
lib/
├── main.dart                 # অ্যাপ + RootShell (NavigationBar)
├── theme.dart                # ডিজাইন সিস্টেম + UI atoms
├── models/curriculum.dart    # ডেটা মডেল + JSON রিপোজিটরি
├── state/app_state.dart      # প্রগ্রেস/XP/সেটিংস (shared_preferences)
├── sim/
│   ├── pid.dart              # PID (anti-windup, ডেরিভেটিভ ফিল্টার)
│   ├── world.dart            # জ্যামিতি, ৮টি ম্যাপ, রে-কাস্ট
│   └── engine.dart           # ফিজিক্স, সেন্সর, স্কোরিং (sim-web এর হুবহু)
└── screens/
    ├── home_screen.dart      # ড্যাশবোর্ড
    ├── courses_screen.dart   # মডিউল তালিকা
    ├── module_screen.dart    # মডিউল বিস্তারিত
    ├── lesson_screen.dart    # লেসন রিডার (মিনি-মার্কডাউন)
    ├── sim_screen.dart       # সিমুলেটর (CustomPainter)
    └── profile_screen.dart   # ব্যাজ, স্ট্যাট
```

## সিম ইঞ্জিন

`sim-web/index.html` (JS) ও `lib/sim/` (Dart) — **একই ফিজিক্স**:
dt=1/120s · wheel r=3.2cm · base=14cm · motor τ=80ms · IR array (৮) · আল্ট্রাসনিক রে-কাস্ট ·
এনকোডার · গাইরো (bias+noise) · কোলিশন রেজলিউশন · ল্যাপ/গোল ডিটেকশন · স্কোরিং ফর্মুলা।
ওয়েব সিমে ২৩টি হেডলেস টেস্টে যাচাইকৃত।

## কোড প্লেগ্রাউন্ড

পূর্ণ JS sandbox (robot API) `sim-web/index.html`-এ আছে — যেকোনো ব্রাউজারে চলে।
অ্যাপের কোড প্যানেল থেকে উদাহরণ কপি করে সেখানে রান করো। V1.5-এ একই স্যান্ডবক্স
WebView হিসেবে অ্যাপে বসবে।

## অ্যাসেট

`assets/curriculum.json` — সম্পূর্ণ কারিকুলাম (১৫ মডিউল, ১৩০+ লেসন, চ্যালেঞ্জ, রিসোর্স)।
আপডেট করতে `../curriculum/curriculum.json` কপি করো।
