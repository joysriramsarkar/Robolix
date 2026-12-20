import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../models/curriculum.dart';
import '../state/app_state.dart';
import '../theme.dart';

/// ============================================================
/// Lesson — রিডার: পরিচ্ছন্ন টাইপোগ্রাফি, মিনি-মার্কডাউন রেন্ডারার
/// ============================================================
class LessonScreen extends StatefulWidget {
  final ModuleInfo module;
  final LessonInfo lesson;
  const LessonScreen({super.key, required this.module, required this.lesson});

  @override
  State<LessonScreen> createState() => _LessonScreenState();
}

class _LessonScreenState extends State<LessonScreen> {
  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final done = state.isDone(widget.lesson.id);
    final body = LessonContent.of(widget.lesson.id, widget.module, widget.lesson);

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_rounded),
          onPressed: () => Navigator.pop(context),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: AppSpacing.lg),
            child: Center(
              child: ChipTint(
                label: '${widget.lesson.minutes} মিনিট',
                icon: Icons.schedule_rounded,
              ),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
            AppSpacing.xl, AppSpacing.sm, AppSpacing.xl, 120),
        children: [
          AppType.micro('MODULE ${widget.module.code} · LESSON'),
          const SizedBox(height: 10),
          Text(widget.lesson.titleBn,
              style: Theme.of(context).textTheme.displayLarge),
          const SizedBox(height: AppSpacing.lg),
          Row(children: [
            ChipTint.sky(widget.lesson.type, icon: Icons.tag),
            const SizedBox(width: 8),
            if (done) const ChipTint.green('সম্পন্ন', icon: Icons.check_rounded),
          ]),
          const SizedBox(height: AppSpacing.xl),
          _Markdown(text: body),
        ],
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(
              AppSpacing.xl, AppSpacing.sm, AppSpacing.xl, AppSpacing.lg),
          child: FilledButton.icon(
            onPressed: () {
              final st = context.read<AppState>();
              if (done) {
                st.uncompleteLesson(widget.lesson.id);
              } else {
                st.completeLesson(widget.lesson.id);
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(
                      content: Text('✅ লেসন সম্পন্ন! +১০ XP · পরের লেসনে যাও।')),
                );
                Navigator.pop(context);
              }
            },
            icon: Icon(done ? Icons.undo_rounded : Icons.check_rounded),
            label: Text(done ? 'অসম্পূর্ণ করো' : 'সম্পন্ন হয়েছে'),
          ),
        ),
      ),
    );
  }
}

/// ============================================================
/// মিনি-মার্কডাউন: ## হেডিং, - বুলেট, **বোল্ড**, সাধারণ প্যারাগ্রাফ
/// ============================================================
class _Markdown extends StatelessWidget {
  final String text;
  const _Markdown({required this.text});

  @override
  Widget build(BuildContext context) {
    final lines = text.split('\n');
    final children = <Widget>[];
    final buffer = StringBuffer();

    void flush() {
      if (buffer.isEmpty) return;
      children.add(_para(buffer.toString(), context));
      buffer.clear();
    }

    for (final raw in lines) {
      final line = raw.trimRight();
      if (line.startsWith('## ')) {
        flush();
        children.add(Padding(
          padding: const EdgeInsets.only(top: AppSpacing.xl, bottom: 6),
          child: Text(line.substring(3),
              style: Theme.of(context).textTheme.titleLarge),
        ));
      } else if (line.startsWith('- ')) {
        flush();
        children.add(Padding(
          padding: const EdgeInsets.only(bottom: 8),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Padding(
                padding: EdgeInsets.only(top: 8, right: 10),
                child: CircleAvatar(radius: 2.5, backgroundColor: AppColors.accent),
              ),
              Expanded(child: _para(line.substring(2), context)),
            ],
          ),
        ));
      } else if (line.trim().isEmpty) {
        flush();
        children.add(const SizedBox(height: 8));
      } else {
        buffer.write(line);
        buffer.write(' ');
      }
    }
    flush();
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: children);
  }

  Widget _para(String text, BuildContext context) {
    // **bold** সাপোর্ট
    final spans = <TextSpan>[];
    final parts = text.split('**');
    for (var i = 0; i < parts.length; i++) {
      spans.add(TextSpan(
        text: parts[i],
        style: TextStyle(
          fontSize: 15,
          height: 1.75,
          color: i.isOdd ? AppColors.ink : AppColors.inkSoft,
          fontWeight: i.isOdd ? FontWeight.w700 : FontWeight.w400,
        ),
      ));
    }
    return RichText(text: TextSpan(children: spans));
  }
}

/// ============================================================
/// লেসন কনটেন্ট: ফ্ল্যাগশিপ লেসনে হাতে-লেখা গভীর কনটেন্ট,
/// বাকিগুলোর জন্য কাঠামোবদ্ধ স্ক্যাফোল্ড (CMS পরে পূরণ করবে)
/// ============================================================
class LessonContent {
  static String of(String id, ModuleInfo m, LessonInfo l) {
    final deep = _deep[id];
    if (deep != null) return deep;
    return '''
## এই লেসনে যা শিখবে
- **${l.titleBn}** — এর মূল ধারণা, পদার্থবিজ্ঞান/গণিতের ইন্টুইশন ও রোবোটে প্রয়োগ।
- কেন এটি জানা জরুরি — পরবর্তী মডিউলগুলোর ভিত্তি হিসেবে।
- সিম ল্যাবে হাতে-কলমে পরীক্ষা ও পর্যবেক্ষণ।

## পরিচিতি
এই লেসনটি **${m.titleBn}** মডিউলের অংশ। RoboGuru-র প্রতিটি লেসন তিনটি ধাপে এগোয়: ধারণা বোঝা → সিমে পরীক্ষা → নিজের রোবোটে প্রয়োগ। পাঠ্যাংশের প্রতিটি দাবি সূত্র-সমর্থিত; যেখানে সরলীকরণ করা হয়েছে তা উল্লেখ করা থাকে।

## মূল ধারণা
- সংজ্ঞা ও একক থেকে শুরু করে ধাপে ধাপে যৌক্তিক উপসংহার।
- প্রতিটি সূত্রের পেছনের ফিজিক্যাল অর্থ — শুধু মুখস্থ নয়।
- সাধারণ ভুল ধারণা ও সেগুলো এড়ানোর উপায়।

## অনুশীলন
- সিমুলেটরে গিয়ে এই কনসেপ্টটি চালিয়ে দেখো।
- প্যারামিটার বদলে পর্যবেক্ষণ করো — কী পরিবর্তিত হয়?
- নোটবুকে প্রশ্ন ও ফলাফল লিখে রাখো (প্রজেক্ট লগ)।

## পরবর্তী ধাপ
পরের লেসনে এই ভিত্তির উপর দাঁড়িয়ে আরও গভীরে যাবে। লেসন শেষে **সম্পন্ন হয়েছে** চাপতে ভুলো না।
''';
  }

  static const _deep = <String, String>{
    // ---------- M1 · Sense–Think–Act ----------
    'M1L4': '''
## এই লেসনে যা শিখবে
- **Sense–Think–Act চক্র** — প্রতিটি রোবোটের মূল স্থাপত্য।
- কীভাবে সেন্সর ডেটা → সিদ্ধান্ত → মোটর কমান্ড হয়।
- লেটেন্সি ও ফিডব্যাকের ধারণা।

## পরিচিতি
আপনার শরীরও একটি Sense–Think–Act সিস্টেম: চোখ (সেন্সর) দেখে মস্তিষ্ক (কন্ট্রোলার) সিদ্ধান্ত নেয়, পেশী (অ্যাকচুয়েটর) কাজ করে। রোবোটেও হুবহু এই চক্র:

- **Sense** — IR, আল্ট্রাসনিক, এনকোডার, ক্যামেরা পরিবেশ পড়ে।
- **Think** — কন্ট্রোলার (PID, স্টেট মেশিন, AI) সিদ্ধান্ত নেয়।
- **Act** — মোটর/সার্ভো কাজ সম্পন্ন করে।

তারপর আবার সেন্সর নতুন অবস্থা পড়ে — **ফিডব্যাক লুপ** তৈরি হয়। এই লুপের গতিই রোবোটের "প্রতিক্রিয়াশীলতা" নির্ধারণ করে।

## মূল ধারণা
- প্রতিটি লুপের সময়কাল (loop time) যত কম, রোবোট তত দ্রুত প্রতিক্রিয়া দেয়।
- সেন্সর নয়েজ থাকলে সিদ্ধান্ত ভুল হতে পারে — তাই ফিল্টার জরুরি।
- Open-loop (ফিডব্যাক ছাড়া) vs Closed-loop (ফিডব্যাকসহ) — এটাই পরের মডিউলের মূল বিষয়।

## অনুশীলন
- সিমের **Sense–Think–Act ট্রেস** ল্যাবে গিয়ে দেখো: কোন সেন্সর রিডিং → কোন সিদ্ধান্ত → কোন মোটর কমান্ড।
- ট্রেস পড়ে বলো: রোবোট কেন ডানে ঘুরলো?

## পরবর্তী ধাপ
পরের লেসনে রোবোটিক্সের ইতিহাস — কীভাবে এই চক্রটি দশক ধরে বিকশিত হয়েছে।''',

    // ---------- M2 · Ohm's Law ----------
    'M2L2': '''
## এই লেসনে যা শিখবে
- **ওহমের সূত্র**: V = IR — রোবোটের প্রতিটি সার্কিটের সবচেয়ে গুরুত্বপূর্ণ সম্পর্ক।
- **পাওয়ার**: P = VI — ব্যাটারি কতক্ষণ চলবে? মোটর গরম হবে কেন?
- একক: ভোল্ট (V), অ্যাম্পিয়ার (A), ওম (Ω), ওয়াট (W)।

## পরিচিতি
একটি পানির পাইপ কল্পনা করো: ভোল্টেজ = চাপ, কারেন্ট = প্রবাহ, রেজিস্ট্যান্স = সরুতা। চাপ বাড়ালে প্রবাহ বাড়ে; পাইপ সরু করলে প্রবাহ কমে — এটাই **V = IR**।

রোবোটে এটি রোজকার কাজে লাগে: LED-এর রেজিস্টর বের করা, মোটরের স্টল কারেন্ট হিসাব, ব্যাটারি লাইফ আনুমান।

## মূল ধারণা
- **I = V/R** — রেজিস্ট্যান্স অর্ধেক করলে কারেন্ট দ্বিগুণ।
- **P = VI = I²R** — ক্ষমতা তাপ হয়ে হারায়; এজন্য মোটর ড্রাইভার গরম হয়।
- সিরিজে R যোগ হয়, প্যারালালে পাল্টা সমীকরণ: 1/R = 1/R₁ + 1/R₂।
- বাস্তবে ব্যাটারির ভেতরের রেজিস্ট্যান্সও থাকে — লোড বাড়লে ভোল্টেজ ডোবে।

## অনুশীলন
- ভার্চুয়াল ব্রেডবোর্ডে ৫V সাপ্লাই, ১kΩ রেজিস্টর দিয়ে কারেন্ট হিসাব করো (উত্তর: ৫ mA)।
- রেজিস্টর ১০০Ω করলে কী হয়? সিমে মিলিয়ে দেখো।
- LED-এর forward voltage ~২V ধরে রেজিস্টর মান বের করো।

## পরবর্তী ধাপ
সিরিজ-প্যারালাল ও ভোল্টেজ ডিভাইডার — সেন্সর সিগন্যাল বোঝার চাবিকাঠি।''',

    // ---------- M8 · Line follower PID ----------
    'M8L5': '''
## এই লেসনে যা শিখবে
- লাইন ফলোয়ারের চারটি ধাপ: **bang-bang → P → PD → PID**।
- error সিগন্যাল কীভাবে তৈরি হয় (ওয়েটেড অ্যাভারেজ)।
- কেন PID-টাই রোবোট কাঁপে না আর দ্রুত চলে।

## পরিচিতি
লাইন ফলোয়ারই রোবোটিক্সের "হ্যালো ওয়ার্ল্ড" — কিন্তু এর ভেতরে কন্ট্রোল থিওরির পুরো জগৎ লুকানো।

**error সিগন্যাল:** ৮টি IR সেন্সর পাশাপাশি বসানো। প্রতিটি সেন্সর লাইনের কতটা কাছে তা ০..১ মানে দেয়। ওয়েটেড অ্যাভারেজ করলে পাই **−১..+১ error** (০ = লাইন ঠিক মাঝখানে, ধনাত্মক = লাইন ডানে)।

**ধাপ ১ — bang-bang:** error > 0 হলে ডানে ঘোরা, নাহলে বাঁয়ে। সহজ, কিন্তু রোবোট জিগজ্যাগ করে।

**ধাপ ২ — P:** `out = Kp × error` — ভুল যত বড়, সংশোধন তত বেশি। Kp বাড়ালে দ্রুত, কিন্তু বেশি হলে অতিক্রম (overshoot) ও কম্পন।

**ধাপ ৩ — PD:** ডেরিভেটিভ টার্ম `Kd × d(error)/dt` — "ভবিষ্যৎ" দেখে ব্রেক মারে। কম্পন কমে, কার্ভে স্থিতিশীলতা আসে।

**ধাপ ৪ — PID:** ইন্টিগ্রাল টার্ম `Ki × Σerror·dt` — দীর্ঘস্থায়ী বায়াস (যেমন একটি হুইল সামান্য ধীর) মুছে দেয়।

## মূল ধারণা
- কন্ট্রোল আউটপুট: `left = base + out`, `right = base − out` (error ধনাত্মক মানে ডানে ঘোরা → বাঁ হুইল দ্রুত)।
- **Kp** সাড়া দেয়, **Ki** বায়াস মোছে, **Kd** কম্পন দমন করে।
- লাইন হারালে সার্চ মোড (স্পিন) — প্রতিটি বাস্তব রোবোটে এই ফলব্যাক থাকে।
- ডেরিভেটিভ নয়েজে সংবেদনশীল → প্রয়োজনে লো-পাস ফিল্টার।

## অনুশীলন
- সিমের **PID টিউনিং ল্যাব** খোলো। আগে শুধু Kp দিয়ে শুরু করো — কম্পন দেখো।
- এবার Kd যোগ করো — কীভাবে স্থিতিশীল হলো তা লক্ষ করো।
- Ki ছোট মান দাও (০.০২) — স্থির ভুল কমবে, তবে উইন্ডআপে সাবধান!
- **চ্যালেঞ্জ L1**-এ তোমার টিউন করা PID দিয়ে ল্যাপ সম্পূর্ণ করো।

## পরবর্তী ধাপ
M9 মডিউলে PID-র গাণিতিক ভিত্তি, Ziegler–Nichols টিউনিং ও কাসকেড কন্ট্রোল — গভীরে যাবে।''',

    // ---------- M9 · Feedback ----------
    'M9L1': '''
## এই লেসনে যা শিখবে
- **ওপেন-লুপ vs ক্লোজড-লুপ** কন্ট্রোল — কেন ফিডব্যাকই রোবোটের প্রাণ।
- সেটপয়েন্ট, error, প্ল্যান্ট, কন্ট্রোলার — ব্লক ডায়াগ্রাম পড়া।
- ফিডব্যাকের সুবিধা ও ঝুঁকি (অস্থিতিশীলতা)।

## পরিচিতি
কল্পনা করো চোখ বন্ধ করে গাড়ি চালাচ্ছিস — এটা **ওপেন-লুপ**: কমান্ড দিচ্ছিস, কিন্তু ফল দেখছিস না। ঢাল এলে, বাতাস ধাক্কা দিলে কোনো সংশোধন নেই।

**ক্লোজড-লুপে** চোখ খোলা: লক্ষ্য (setpoint) ও বাস্তব অবস্থার পার্থক্যই **error**। কন্ট্রোলার সেই error কমাতে কাজ করে। রোবোটের লাইন ফলোয়ার, ড্রোনের হোভার, আর্মের পজিশনিং — সবই একই নীতি।

## মূল ধারণা
- **Plant** = যে যন্ত্র নিয়ন্ত্রণ করছো (মোটর+রোবোটের গতিবিদ্যা)।
- **Sensor** = ফিডব্যাক দেয়; সেন্সরের নয়েজ মানে নিয়ন্ত্রণের কাঁপন।
- ফিডব্যাক সঠিক দিকে থাকলে স্থিতিশীল; দেরি বা উল্টো হলে অস্থিতিশীল (oscillation)।
- সেন্সর ছাড়া নিয়ন্ত্রণ অন্ধ; কন্ট্রোলার ছাড়া সেন্সর বোকা।

## অনুশীলন
- সিমে PID-টাই রোবোট চালাও, তারপর একটি হুইলের গতি কৃত্রিমভাবে ২০% কমাও (লোড সিমুলেশন) — কীভাবে ফিডব্যাক সংশোধন করলো দেখো।
- একই পরিস্থিতিতে ওপেন-লুপ (ফিক্সড কমান্ড) চালাও — রোবোট পথচ্যুত হবে। তুলনা করো।

## পরবর্তী ধাপ
P, I, D — প্রতিটি টার্ম আলাদা করে বুঝবে, প্রত্যেকের নিজস্ব চরিত্র ও প্রভাব সহ।''',
  };
}
