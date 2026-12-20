import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/curriculum.dart';
import '../state/app_state.dart';
import '../theme.dart';
import 'module_screen.dart';

/// ============================================================
/// Home — ড্যাশবোর্ড: অভ্যর্থনা, চালিয়ে যাও, কুইক অ্যাকশন, লেভেল পাথ, স্ট্যাট
/// ============================================================
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  String _greeting() {
    final h = DateTime.now().hour;
    if (h < 12) return 'শুভ সকাল।';
    if (h < 17) return 'শুভ দুপুর।';
    return 'শুভ সন্ধ্যা।';
  }

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final cur = context.read<Curriculum>();
    final allLessons = cur.modules.expand((m) => m.lessons.map((l) => l.id));
    final overall = state.overallProgress(allLessons);

    // "continue" = প্রথম অসম্পূর্ণ মডিউল
    ModuleInfo? next;
    for (final m in cur.modules) {
      if (m.progress(state.doneLessons) < 1) {
        next = m;
        break;
      }
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(
          AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.xxl),
      children: [
        // ---- header ----
        Row(
          children: [
            Container(
              width: 10, height: 10,
              decoration: const BoxDecoration(
                  color: AppColors.accent, shape: BoxShape.circle),
            ),
            const SizedBox(width: 8),
            Text('RoboGuru',
                style: Theme.of(context)
                    .textTheme
                    .titleMedium
                    ?.copyWith(letterSpacing: 0.2)),
            const Spacer(),
            ChipTint(label: '${state.xp} XP', icon: Icons.bolt),
            const SizedBox(width: 8),
            ChipTint.amber('🔥 ${state.streak} দিন'),
          ],
        ),
        const SizedBox(height: AppSpacing.xxl),

        // ---- greeting ----
        Text(_greeting(), style: Theme.of(context).textTheme.displayLarge),
        const SizedBox(height: 6),
        Text('আজকের লক্ষ্য: ১টি লেসন + ১টি সিম রান।',
            style: Theme.of(context).textTheme.bodyLarge),
        const SizedBox(height: AppSpacing.xxl),

        // ---- continue card ----
        if (next != null)
          CardPad(
            onTap: () => _openModule(context, next!),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(children: [
                  AppType.micro('চালিয়ে যাও · MODULE ${next.code}'),
                  const Spacer(),
                  const Icon(Icons.arrow_forward_rounded,
                      size: 18, color: AppColors.inkFaint),
                ]),
                const SizedBox(height: 10),
                Text(next.titleBn,
                    style: Theme.of(context).textTheme.headlineMedium),
                const SizedBox(height: 14),
                ProgressBar(value: next.progress(state.doneLessons)),
                const SizedBox(height: 8),
                Text(
                  '${(next.progress(state.doneLessons) * next.lessons.length).round()}'
                  '/${next.lessons.length} লেসন · ${next.hours} ঘণ্টা',
                  style: Theme.of(context).textTheme.bodyMedium,
                ),
              ],
            ),
          ),
        const SizedBox(height: AppSpacing.xl),

        // ---- overall progress ----
        CardPad(
          child: Row(
            children: [
              ProgressRing(
                value: overall,
                size: 84,
                center: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text('${(overall * 100).round()}%',
                        style: AppType.num(size: 18)),
                    AppType.micro('মোট'),
                  ],
                ),
              ),
              const SizedBox(width: AppSpacing.lg),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    AppType.micro('কোর্স প্রগ্রেস'),
                    const SizedBox(height: 6),
                    Text('শূন্য থেকে বিশ্বমান',
                        style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 4),
                    Text(
                      '${state.lessonsDone} লেসন সম্পন্ন · '
                      '${cur.modules.length} মডিউল · ৪৫০+ ঘণ্টা',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---- level path ----
        AppType.micro('লার্নিং পাথ'),
        const SizedBox(height: 10),
        SizedBox(
          height: 64,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: cur.levels.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (context, i) {
              final lv = cur.levels[i];
              final mods = lv.moduleIds
                  .map((id) => cur.moduleById(id))
                  .whereType<ModuleInfo>();
              final total = mods.fold<int>(0, (a, m) => a + m.lessons.length);
              var done = 0;
              for (final m in mods) {
                done += m.lessons
                    .where((l) => state.isDone(l.id))
                    .length;
              }
              final v = total == 0 ? 0.0 : done / total;
              return Container(
                width: 132,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(AppRadius.lg),
                  border: Border.all(
                      color: v >= 1 ? AppColors.accent : AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(children: [
                      Text(lv.id, style: AppType.num(size: 13)),
                      const Spacer(),
                      if (v >= 1)
                        const Icon(Icons.check_circle_rounded,
                            size: 14, color: AppColors.accent),
                    ]),
                    const SizedBox(height: 2),
                    Text(lv.nameBn,
                        style: const TextStyle(
                            fontSize: 11.5, color: AppColors.inkFaint)),
                    const Spacer(),
                    ProgressBar(value: v, height: 4),
                  ],
                ),
              );
            },
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---- stats ----
        AppType.micro('পরিসংখ্যান'),
        const SizedBox(height: 10),
        Row(children: [
          Expanded(
              child: StatTile(
                  label: 'লেসন সম্পন্ন',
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
          const SizedBox(width: 10),
          Expanded(
              child: StatTile(
                  label: 'ব্যাজ',
                  value: '${state.badges.length}',
                  icon: Icons.military_tech_outlined,
                  tint: AppColors.violet)),
        ]),
      ],
    );
  }

  void _openModule(BuildContext context, ModuleInfo m) {
    Navigator.of(context).push(
      MaterialPageRoute(builder: (_) => ModuleScreen(module: m)),
    );
  }
}
