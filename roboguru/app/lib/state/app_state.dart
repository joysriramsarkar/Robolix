import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// ============================================================
/// AppState — প্রগ্রেস, XP, স্ট্রিক, সেটিংস (লোকালি পার্সিস্টেড)
/// ============================================================

class AppState extends ChangeNotifier {
  // progress
  final Set<String> _doneLessons = {};
  final Set<String> _badges = {};
  int _xp = 0;
  int _simRuns = 0;
  int _bestScore = 0;
  int _streak = 1;

  // sim controller settings (PID)
  double kp = 2.4;
  double ki = 0.02;
  double kd = 1.3;
  double baseSpeed = 140;
  bool sensorNoise = true;

  bool _loaded = false;
  bool get loaded => _loaded;

  // ---- getters ----
  Set<String> get doneLessons => _doneLessons;
  Set<String> get badges => _badges;
  int get xp => _xp;
  int get simRuns => _simRuns;
  int get bestScore => _bestScore;
  int get streak => _streak;
  int get lessonsDone => _doneLessons.length;

  // ---- mutations ----
  void completeLesson(String id) {
    if (_doneLessons.add(id)) {
      _xp += 10;
      _maybeBadges();
      _save();
      notifyListeners();
    }
  }

  void uncompleteLesson(String id) {
    if (_doneLessons.remove(id)) {
      _xp = (_xp - 10).clamp(0, 1 << 31);
      _save();
      notifyListeners();
    }
  }

  bool isDone(String id) => _doneLessons.contains(id);

  void recordSimRun({required int score}) {
    _simRuns++;
    if (score > _bestScore) _bestScore = score;
    _xp += 2;
    _maybeBadges();
    _save();
    notifyListeners();
  }

  void setPid({double? kp, double? ki, double? kd, double? baseSpeed, bool? noise}) {
    this.kp = kp ?? this.kp;
    this.ki = ki ?? this.ki;
    this.kd = kd ?? this.kd;
    this.baseSpeed = baseSpeed ?? this.baseSpeed;
    sensorNoise = noise ?? sensorNoise;
    _save();
    notifyListeners();
  }

  void _maybeBadges() {
    if (_doneLessons.length >= 1) _badges.add('first_loop');
    if (_doneLessons.length >= 10) _badges.add('ten_lessons');
    if (_simRuns >= 5) _badges.add('sim_explorer');
    if (_bestScore >= 800) _badges.add('pid_tuner');
    if (_xp >= 500) _badges.add('xp_500');
    if (_doneLessons.length >= 30) _badges.add('builder');
  }

  // ---- persistence ----
  Future<void> load() async {
    try {
      final p = await SharedPreferences.getInstance();
      _doneLessons.addAll((p.getStringList('done') ?? []));
      _badges.addAll((p.getStringList('badges') ?? []));
      _xp = p.getInt('xp') ?? 0;
      _simRuns = p.getInt('simRuns') ?? 0;
      _bestScore = p.getInt('bestScore') ?? 0;
      _streak = p.getInt('streak') ?? 1;
      kp = p.getDouble('kp') ?? kp;
      ki = p.getDouble('ki') ?? ki;
      kd = p.getDouble('kd') ?? kd;
      baseSpeed = p.getDouble('baseSpeed') ?? baseSpeed;
      sensorNoise = p.getBool('noise') ?? true;
    } catch (_) {}
    _loaded = true;
    notifyListeners();
  }

  Future<void> _save() async {
    try {
      final p = await SharedPreferences.getInstance();
      await p.setStringList('done', _doneLessons.toList());
      await p.setStringList('badges', _badges.toList());
      await p.setInt('xp', _xp);
      await p.setInt('simRuns', _simRuns);
      await p.setInt('bestScore', _bestScore);
      await p.setInt('streak', _streak);
      await p.setDouble('kp', kp);
      await p.setDouble('ki', ki);
      await p.setDouble('kd', kd);
      await p.setDouble('baseSpeed', baseSpeed);
      await p.setBool('noise', sensorNoise);
    } catch (_) {}
  }

  /// পুরো কোর্সের মোট mastery (0..1)
  double overallProgress(Iterable<String> allLessonIds) {
    final all = allLessonIds.toSet();
    if (all.isEmpty) return 0;
    final done = all.intersection(_doneLessons).length;
    return done / all.length;
  }
}
