import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/curriculum.dart';
import '../state/app_state.dart';
import '../theme.dart';

/// ============================================================
/// Profile — XP, ব্যাজ, পরিসংখ্যান, অ্যাবাউট
/// ============================================================
class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  static const _badgeInfo = <(String, String, String, IconData)>[
    ('first_loop', 'প্রথম লুপ', 'প্রথম লেসন সম্পন্ন', Icons.loop_rounded),
    ('ten_lessons', 'দশক', '১০টি লেসন সম্পন্ন', Icons.school_rounded),
    ('sim_explorer', 'সিম এক্সপ্লোরার', '৫টি সিম রান', Icons.explore_rounded),
    ('pid_tuner', 'PID টিউনার', 'স্কোর ৮০০+', Icons.tune_rounded),
    ('xp_500', 'অর্ধ-সহস্র', '৫০০ XP', Icons.bolt_rounded),
    ('builder', 'বিল্ডার', '৩০টি লেসন সম্পন্ন', Icons.construction_rounded),
  ];

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final cur = context.read<Curriculum>();
    final allLessons = cur.modules.expand((m) => m.lessons.map((l) => l.id));
    final overall = state.overallProgress(allLessons);

    return ListView(
      padding: const EdgeInsets.fromLTRB(
          AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.xxl),
      children: [
        const SectionHeader(micro: 'প্রোফাইল', title: 'তোমার যাত্রা'),
        const SizedBox(height: AppSpacing.lg),

        // ---- hero card ----
        CardPad(
          child: Row(children: [
            ProgressRing(
              value: overall,
              size: 92,
              center: Text('${(overall * 100).round()}%',
                  style: AppType.num(size: 19)),
            ),
            const SizedBox(width: AppSpacing.lg),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('রোবো-লার্নার',
                      style: Theme.of(context).textTheme.headlineMedium),
                  const SizedBox(height: 6),
                  Text('${state.xp} XP · 🔥 ${state.streak} দিনের স্ট্রিক',
                      style: Theme.of(context).textTheme.bodyLarge),
                ],
              ),
            ),
          ]),
        ),
        const SizedBox(height: AppSpacing.lg),

        // ---- stats ----
        Row(children: [
          Expanded(
              child: StatTile(
                  label: 'লেসন',
                  value: '${state.lessonsDone}',
                  icon: Icons.check_rounded)),
          const SizedBox(width: 10),
          Expanded(
              child: StatTile(
                  label: 'সিম রান',
                  value: '${state.simRuns}',
                  icon: Icons.play_arrow_rounded,
                  tint: AppColors.sky)),
          const SizedBox(width: 10),
          Expanded(
              child: StatTile(
                  label: 'সেরা স্কোর',
                  value: '${state.bestScore}',
                  icon: Icons.emoji_events_outlined,
                  tint: AppColors.amber)),
        ]),
        const SizedBox(height: AppSpacing.xl),

        // ---- badges ----
        AppType.micro('ব্যাজ · ${state.badges.length}/${_badgeInfo.length}'),
        const SizedBox(height: 10),
        GridView.count(
          crossAxisCount: 3,
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          mainAxisSpacing: 10,
          crossAxisSpacing: 10,
          childAspectRatio: 0.92,
          children: [
            for (final (id, title, desc, icon) in _badgeInfo)
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: state.badges.contains(id)
                      ? AppColors.accentSoft.withOpacity(0.5)
                      : AppColors.surface,
                  borderRadius: BorderRadius.circular(AppRadius.lg),
                  border: Border.all(
                      color: state.badges.contains(id)
                          ? AppColors.accent
                          : AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(icon,
                        size: 20,
                        color: state.badges.contains(id)
                            ? AppColors.accentDeep
                            : AppColors.inkFaint),
                    const Spacer(),
                    Text(title,
                        style: TextStyle(
                            fontSize: 12.5,
                            fontWeight: FontWeight.w700,
                            color: state.badges.contains(id)
                                ? AppColors.ink
                                : AppColors.inkFaint)),
                    const SizedBox(height: 2),
                    Text(desc,
                        style: const TextStyle(
                            fontSize: 9.5, color: AppColors.inkFaint)),
                  ],
                ),
              ),
          ],
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---- about ----
        AppType.micro('RoboGuru'),
        const SizedBox(height: 10),
        CardPad(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('শূন্য থেকে বিশ্বমানের রোবোট — এক অ্যাপে।',
                  style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              Text(
                '১৫টি মডিউল + ক্যাপস্টোন · ৪৫০+ ঘণ্টা · ২ডি সিমুলেটর · '
                'বাংলা কারিকুলাম। ডিজাইন নীতি: ন্যূনতম, স্বচ্ছ, শিক্ষামূলক।',
                style: Theme.of(context).textTheme.bodyLarge,
              ),
              const SizedBox(height: 12),
              Text('v1.0.0 · Flutter (Android + Web)',
                  style: Theme.of(context).textTheme.bodyMedium),
            ],
          ),
        ),
      ],
    );
  }
}
