import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../models/curriculum.dart';
import '../state/app_state.dart';
import '../theme.dart';
import 'module_screen.dart';

/// ============================================================
/// Courses — লেভেল ফিল্টার + মডিউল কার্ড তালিকা
/// ============================================================
class CoursesScreen extends StatefulWidget {
  const CoursesScreen({super.key});

  @override
  State<CoursesScreen> createState() => _CoursesScreenState();
}

class _CoursesScreenState extends State<CoursesScreen> {
  String? _levelFilter; // null = সব

  @override
  Widget build(BuildContext context) {
    final cur = context.read<Curriculum>();
    final state = context.watch<AppState>();
    final modules = cur.modules
        .where((m) => _levelFilter == null || m.level == _levelFilter)
        .toList();

    return ListView(
      padding: const EdgeInsets.fromLTRB(
          AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.xxl),
      children: [
        const SectionHeader(micro: 'কারিকুলাম', title: 'কোর্স'),
        const SizedBox(height: 4),
        Text('১৫টি মডিউল + ক্যাপস্টোন · শূন্য থেকে বিশ্বমান।',
            style: Theme.of(context).textTheme.bodyLarge),
        const SizedBox(height: AppSpacing.lg),

        // level filter chips
        SizedBox(
          height: 38,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              _chip('সব', null),
              for (final lv in cur.levels)
                _chip('${lv.id} · ${lv.nameBn}', lv.id),
            ],
          ),
        ),
        const SizedBox(height: AppSpacing.lg),

        for (final m in modules) ...[
          _ModuleCard(module: m, state: state),
          const SizedBox(height: 12),
        ],
      ],
    );
  }

  Widget _chip(String label, String? id) {
    final selected = _levelFilter == id;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: InkWell(
        borderRadius: BorderRadius.circular(AppRadius.pill),
        onTap: () => setState(() => _levelFilter = id),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: selected ? AppColors.ink : AppColors.surface,
            borderRadius: BorderRadius.circular(AppRadius.pill),
            border: Border.all(
                color: selected ? AppColors.ink : AppColors.border),
          ),
          child: Text(
            label,
            style: TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w600,
              color: selected ? Colors.white : AppColors.inkSoft,
            ),
          ),
        ),
      ),
    );
  }
}

class _ModuleCard extends StatelessWidget {
  final ModuleInfo module;
  final AppState state;
  const _ModuleCard({required this.module, required this.state});

  @override
  Widget build(BuildContext context) {
    final v = module.progress(state.doneLessons);
    final done = v >= 1;
    return CardPad(
      onTap: () => Navigator.of(context).push(
        MaterialPageRoute(builder: (_) => ModuleScreen(module: module)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                width: 44, height: 44,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: done ? AppColors.accentSoft : AppColors.paper,
                  borderRadius: BorderRadius.circular(AppRadius.md),
                  border: Border.all(
                      color: done ? AppColors.accent : AppColors.border),
                ),
                child: done
                    ? const Icon(Icons.check_rounded,
                        size: 20, color: AppColors.accentDeep)
                    : Text(module.code,
                        style: AppType.num(size: 13, w: FontWeight.w800)),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(module.titleBn,
                        style: Theme.of(context).textTheme.titleLarge),
                    const SizedBox(height: 3),
                    Text(
                      '${module.hours} ঘণ্টা · ${module.lessons.length} লেসন'
                      '${module.labs.isNotEmpty ? ' · ${module.labs.length} ল্যাব' : ''}',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),
              const Icon(Icons.arrow_forward_ios_rounded,
                  size: 13, color: AppColors.inkFaint),
            ],
          ),
          const SizedBox(height: 14),
          ProgressBar(value: v),
        ],
      ),
    );
  }
}
