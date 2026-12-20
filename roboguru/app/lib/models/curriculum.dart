import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;

/// ============================================================
/// Curriculum data models — curriculum.json এর সাথে 1:1 ম্যাপিং
/// ============================================================

class LevelInfo {
  final String id;      // L0..L4
  final String nameBn;
  final List<String> moduleIds;

  const LevelInfo({required this.id, required this.nameBn, required this.moduleIds});

  factory LevelInfo.fromJson(Map<String, dynamic> j) => LevelInfo(
        id: j['id'] as String,
        nameBn: j['name_bn'] as String,
        moduleIds: (j['modules'] as List).cast<String>(),
      );
}

class LessonInfo {
  final String id;
  final String titleBn;
  final String type; // text | interactive | lab
  final int minutes;

  const LessonInfo({
    required this.id,
    required this.titleBn,
    required this.type,
    required this.minutes,
  });

  factory LessonInfo.fromJson(Map<String, dynamic> j) => LessonInfo(
        id: j['id'] as String,
        titleBn: j['title_bn'] as String,
        type: (j['type'] as String?) ?? 'text',
        minutes: (j['minutes'] as num?)?.toInt() ?? 20,
      );
}

class ProjectInfo {
  final String titleBn;
  final String type;
  const ProjectInfo({required this.titleBn, required this.type});

  factory ProjectInfo.fromJson(Map<String, dynamic> j) => ProjectInfo(
        titleBn: j['title_bn'] as String,
        type: (j['type'] as String?) ?? 'project',
      );
}

class ModuleInfo {
  final String id;
  final String code;
  final String level;
  final String titleBn;
  final int hours;
  final List<String> prerequisites;
  final List<LessonInfo> lessons;
  final List<String> labs;
  final ProjectInfo? project;
  final int quizCount;

  const ModuleInfo({
    required this.id,
    required this.code,
    required this.level,
    required this.titleBn,
    required this.hours,
    required this.prerequisites,
    required this.lessons,
    required this.labs,
    this.project,
    required this.quizCount,
  });

  factory ModuleInfo.fromJson(Map<String, dynamic> j) {
    final assess = j['assessment'] as Map<String, dynamic>?;
    return ModuleInfo(
      id: j['id'] as String,
      code: j['code'] as String,
      level: j['level'] as String,
      titleBn: j['title_bn'] as String,
      hours: (j['hours'] as num).toInt(),
      prerequisites: (j['prerequisites'] as List? ?? []).cast<String>(),
      lessons: (j['lessons'] as List? ?? [])
          .map((e) => LessonInfo.fromJson(e as Map<String, dynamic>))
          .toList(),
      labs: (j['labs'] as List? ?? []).cast<String>(),
      project: j['project'] != null
          ? ProjectInfo.fromJson(j['project'] as Map<String, dynamic>)
          : null,
      quizCount: (assess?['questions'] as num?)?.toInt() ?? 0,
    );
  }

  double progress(Set<String> doneLessons) {
    if (lessons.isEmpty) return 0;
    final done = lessons.where((l) => doneLessons.contains(l.id)).length;
    return done / lessons.length;
  }
}

class SimChallengeInfo {
  final String id;
  final String nameBn;
  final String world;
  final String win;
  final String module;
  const SimChallengeInfo({
    required this.id,
    required this.nameBn,
    required this.world,
    required this.win,
    required this.module,
  });

  factory SimChallengeInfo.fromJson(Map<String, dynamic> j) => SimChallengeInfo(
        id: j['id'] as String,
        nameBn: j['name_bn'] as String,
        world: j['world'] as String,
        win: j['win'] as String,
        module: j['module'] as String,
      );
}

class Curriculum {
  final String product;
  final List<LevelInfo> levels;
  final List<ModuleInfo> modules;
  final List<SimChallengeInfo> challenges;

  const Curriculum({
    required this.product,
    required this.levels,
    required this.modules,
    required this.challenges,
  });

  factory Curriculum.fromJson(Map<String, dynamic> j) => Curriculum(
        product: (j['product'] as String?) ?? 'RoboGuru',
        levels: (j['levels'] as List)
            .map((e) => LevelInfo.fromJson(e as Map<String, dynamic>))
            .toList(),
        modules: (j['modules'] as List)
            .map((e) => ModuleInfo.fromJson(e as Map<String, dynamic>))
            .toList(),
        challenges: (j['sim_challenges'] as List? ?? [])
            .map((e) => SimChallengeInfo.fromJson(e as Map<String, dynamic>))
            .toList(),
      );

  ModuleInfo? moduleById(String id) {
    for (final m in modules) {
      if (m.id == id) return m;
    }
    return null;
  }

  LevelInfo? levelOf(ModuleInfo m) {
    for (final l in levels) {
      if (l.moduleIds.contains(m.id)) return l;
    }
    return null;
  }
}

/// অ্যাসেট থেকে কারিকুলাম লোড
class CurriculumRepository {
  static Future<Curriculum> load() async {
    final raw = await rootBundle.loadString('assets/curriculum.json');
    return Curriculum.fromJson(jsonDecode(raw) as Map<String, dynamic>);
  }
}
