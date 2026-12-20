import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/curriculum.dart';
import '../state/app_state.dart';
import '../theme.dart';
import 'lesson_screen.dart';

/// ============================================================
/// Module — মডিউল বিস্তারিত: লেসন তালিকা, প্রজেক্ট, মূল্যায়ন
/// ============================================================
class ModuleScreen extends StatelessWidget {
  final ModuleInfo module;
  const ModuleScreen({super.key, required this.module});

  @override
  Widget build(BuildContext context) {
    final state = context.watch<AppState>();
    final cur = context.read<Curriculum>();
    final level = cur.levelOf(module);
    final v = module.progress(state.doneLessons);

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
              child: ChipTint(label: '${module.level} · ${level?.nameBn ?? ''}'),
            ),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(
            AppSpacing.xl, AppSpacing.sm, AppSpacing.xl, AppSpacing.xxl),
        children: [
          AppType.micro('MODULE ${module.code} · ${module.hours} ঘণ্টা'),
          const SizedBox(height: 8),
          Text(module.titleBn,
              style: Theme.of(context).textTheme.displayLarge),
          const SizedBox(height: AppSpacing.lg),
          ProgressBar(value: v),
          const SizedBox(height: 8),
          Text('${(v * module.lessons.length).round()}/${module.lessons.length}'
              ' লেসন সম্পন্ন',
              style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: AppSpacing.xl),

          // prerequisites
          if (module.prerequisites.isNotEmpty) ...[
            AppType.micro('পূর্বশর্ত'),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              children: [
                for (final p in module.prerequisites)
                  ChipTint.violet(cur.moduleById(p)?.titleBn ?? p),
              ],
            ),
            const SizedBox(height: AppSpacing.xl),
          ],

          // lessons
          AppType.micro('লেসন'),
          const SizedBox(height: 10),
          CardPad(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: Column(
              children: [
                for (var i = 0; i < module.lessons.length; i++) ...[
                  _LessonTile(
                    index: i + 1,
                    lesson: module.lessons[i],
                    done: state.isDone(module.lessons[i].id),
                    onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(
                        builder: (_) => LessonScreen(
                          module: module,
                          lesson: module.lessons[i],
                        ),
                      ),
                    ),
                  ),
                  if (i != module.lessons.length - 1)
                    const Divider(indent: 52),
                ],
              ],
            ),
          ),
          const SizedBox(height: AppSpacing.xl),

          // project
          if (module.project != null) ...[
            AppType.micro('প্রজেক্ট'),
            const SizedBox(height: 10),
            CardPad(
              color: AppColors.accentSoft.withOpacity(0.35),
              child: Row(
                children: [
                  const Icon(Icons.construction_rounded,
                      color: AppColors.accentDeep),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(module.project!.titleBn,
                            style: Theme.of(context).textTheme.titleMedium),
                        const SizedBox(height: 2),
                        Text('ধরন: ${module.project!.type}',
                            style: Theme.of(context).textTheme.bodyMedium),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ],
          const SizedBox(height: AppSpacing.xl),

          // assessment
          if (module.quizCount > 0)
            CardPad(
              child: Row(
                children: [
                  const Icon(Icons.quiz_outlined, color: AppColors.violet),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'মূল্যায়ন: ${module.quizCount}টি প্রশ্নের কুইজ + প্রজেক্ট রিভিউ',
                      style: Theme.of(context).textTheme.bodyLarge,
                    ),
                  ),
                ],
              ),
            ),

          const SizedBox(height: AppSpacing.xxl),
          FilledButton(
            onPressed: () {
              final firstUndone = module.lessons
                  .where((l) => !state.isDone(l.id))
                  .toList();
              final target = firstUndone.isNotEmpty
                  ? firstUndone.first
                  : module.lessons.first;
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => LessonScreen(module: module, lesson: target),
                ),
              );
            },
            child: Text(v >= 1 ? 'রিভিশন করো' : 'শুরু করো'),
          ),
        ],
      ),
    );
  }
}

class _LessonTile extends StatelessWidget {
  final int index;
  final LessonInfo lesson;
  final bool done;
  final VoidCallback onTap;

  const _LessonTile({
    required this.index,
    required this.lesson,
    required this.done,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    IconData typeIcon = Icons.article_outlined;
    if (lesson.type == 'interactive') typeIcon = Icons.touch_app_outlined;
    if (lesson.type == 'lab') typeIcon = Icons.science_outlined;

    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppRadius.md),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
        child: Row(
          children: [
            Container(
              width: 30, height: 30,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: done ? AppColors.accent : AppColors.paper,
                border: Border.all(
                    color: done ? AppColors.accent : AppColors.border),
              ),
              child: done
                  ? const Icon(Icons.check_rounded,
                      size: 15, color: Colors.white)
                  : Text('$index',
                      style: AppType.num(size: 11.5, color: AppColors.inkSoft)),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Text(
                lesson.titleBn,
                style: TextStyle(
                  fontSize: 14,
                  height: 1.5,
                  fontWeight: done ? FontWeight.w500 : FontWeight.w600,
                  color: done ? AppColors.inkSoft : AppColors.ink,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Icon(typeIcon, size: 15, color: AppColors.inkFaint),
            const SizedBox(width: 6),
            Text('${lesson.minutes} মি.',
                style: const TextStyle(
                    fontSize: 11.5, color: AppColors.inkFaint)),
          ],
        ),
      ),
    );
  }
}
