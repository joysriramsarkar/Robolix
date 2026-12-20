# 🤖 RoboGuru — শূন্য থেকে বিশ্বমানের রোবোটিক্স

বাংলা কারিকুলাম + ইন্টারঅ্যাক্টিভ সিমুলেটর + কোড প্লেগ্রাউন্ড — Web ও Android।

## এই রিপোতে যা আছে

| পাথ | কী | স্ট্যাটাস |
|---|---|---|
| [`BLUEPRINT.md`](BLUEPRINT.md) | সম্পূর্ণ নীল নকশা — পরিকল্পনা, ১৫ মডিউল + ক্যাপস্টোন, রিসোর্স, রোডম্যাপ | ✅ |
| [`curriculum/curriculum.json`](curriculum/curriculum.json) | কারিকুলাম ডেটা (১৭ মডিউল · ১৭৩ লেসন · ৮ চ্যালেঞ্জ) | ✅ |
| [`sim-web/index.html`](sim-web/index.html) | **2D রোবোট সিমুলেটর** — ফিজিক্স, সেন্সর, PID, কোড স্যান্ডবক্স, ৮ লেভেল | ✅ ২৩ টেস্ট পাস |
| [`app/`](app/) | **Flutter অ্যাপ** (Android + Web) — মিনিমালিস্টিক UI + একই Dart সিম ইঞ্জিন | ✅ |
| [`backend/`](backend/) | FastAPI স্কেলেটন — auth, curriculum API, leaderboard | ✅ |
| [`knowledge/`](knowledge/) | **বাংলা জ্ঞানভাণ্ডার v2** — ২৩ খণ্ড · ~২৪০ পারমাণবিক নোট · ২৬৫ ফাইল | ✅ |
| [`labs/`](labs/) | **RoboGuru ল্যাব** — কনস্ট্রাক্টা (3D বিল্ডার) · ব্লক-সিম (প্রোগ্রামিং সিম) · রক্সি (আর্ম সিম) | ✅ |

## দ্রুত শুরু

**সিমুলেটর (এখনই, কোনো সেটআপ নেই):**
`sim-web/index.html` ব্রাউজারে খোলো — ব্যাস।

**ইন্টারঅ্যাক্টিভ ল্যাব (নতুন):**
`labs/index.html` খোলো — তিনটি টুলের হাব। আলাদা করেও চলে:
`labs/constructa.html` (বিল্ডার) · `labs/blocks-sim.html` (প্রোগ্রামিং) · `labs/rocksi.html` (আর্ম)।

**Flutter অ্যাপ:**
```bash
cd app && flutter pub get
flutter run -d chrome      # web
flutter run                # android
```

**ব্যাকএন্ড:**
```bash
cd backend && pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## আর্কিটেকচার এক নজরে

```
Flutter app (Android + Web) ──┐
sim-web (JS sandbox)          ├── একই robot API, একই ফিজিক্স প্যারামিটার
FastAPI backend ──────────────┘   (dt=1/120 · r=3.2cm · τ=80ms · ৮-IR · US raycast)
```

বিস্তারিত: [`BLUEPRINT.md`](BLUEPRINT.md) দেখো।
