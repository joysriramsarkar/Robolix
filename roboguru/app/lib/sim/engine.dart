import 'dart:math' as math;
import 'package:flutter/foundation.dart';
import 'pid.dart';
import 'world.dart';

/// ============================================================
/// SimEngine — রোবট ফিজিক্স, সেন্সর, গেম লজিক, টেলিমেট্রি
/// sim-web (JS) ইঞ্জিনের সাথে প্যারামিটার-পর্যন্ত হুবহু এক:
///   dt=1/120s · wheel r=3.2cm · base=14cm · motor τ=80ms
/// ============================================================ */

const kDt = 1 / 120;
const kWheelR = 3.2;
const kBaseW = 14.0;
const kMaxWheel = 150.0; // cm/s
const kMotorTau = 0.08;
const kRobotR = 9.5;
const kPpr = 20.0;
const kNIr = 8;
const kIrSpacing = 1.25;
const kIrFwd = 5.5;
const kIrSigma = 1.35;

double _clampD(double v, double a, double b) => v.clamp(a, b).toDouble();

double _gauss(double s) =>
    ((math.Random().nextDouble() +
            math.Random().nextDouble() +
            math.Random().nextDouble()) /
        1.5 -
        1) *
    s;

enum SimMode { pid, manual }

class LineReading {
  final List<double> raw;
  final double error;
  final bool visible;
  const LineReading(this.raw, this.error, this.visible);
}

class GraphSample {
  final double t, e, p, i, d;
  const GraphSample(this.t, this.e, this.p, this.i, this.d);
}

class Robot {
  double x, y, th; // th: radians (math y-up)
  double vl = 0, vr = 0; // actual wheel speeds cm/s
  double cl = 0, cr = 0; // commanded cm/s
  double ticksL = 0, ticksR = 0;
  double gyroBias;
  double lastGyro = 0;

  Robot(Pose start)
      : x = start.x,
        y = start.y,
        th = start.th * math.pi / 180,
        gyroBias = _gauss(0.4);

  void resetTo(Pose start) {
    x = start.x;
    y = start.y;
    th = start.th * math.pi / 180;
    vl = vr = cl = cr = 0;
    ticksL = ticksR = 0;
    gyroBias = _gauss(0.4);
    lastGyro = 0;
  }

  /// input: -255..255 duty
  void setMotors(double l, double r) {
    cl = _clampD(l, -255, 255) / 255 * kMaxWheel;
    cr = _clampD(r, -255, 255) / 255 * kMaxWheel;
  }

  void step(double dt, bool noise) {
    final k = dt / kMotorTau;
    vl += (cl - vl) * math.min(1.0, k);
    vr += (cr - vr) * math.min(1.0, k);
    vl = _clampD(vl, -kMaxWheel, kMaxWheel);
    vr = _clampD(vr, -kMaxWheel, kMaxWheel);
    final v = (vr + vl) / 2;
    final w = (vr - vl) / kBaseW;
    th += w * dt;
    x += v * math.cos(th) * dt;
    y += v * math.sin(th) * dt;
    ticksL += (vl / (2 * math.pi * kWheelR)) * kPpr * dt;
    ticksR += (vr / (2 * math.pi * kWheelR)) * kPpr * dt;
    lastGyro = w * 180 / math.pi + gyroBias + (noise ? _gauss(0.6) : 0);
  }

  double headingDeg() {
    final d = th * 180 / math.pi % 360;
    return d < 0 ? d + 360 : d;
  }
}

class SimEngine extends ChangeNotifier {
  World world;
  late Robot robot;
  final PidController pid = PidController();

  SimMode mode = SimMode.pid;
  bool running = true;
  bool noise = true;

  double time = 0;
  int collisions = 0;
  double collideCool = 0;
  int lapIdx = 0;
  int lapsDone = 0;
  double errAcc = 0;
  int errN = 0;
  bool win = false;
  int score = 0;

  LineReading line = const LineReading([], 0, false);
  double distF = 400, distL = 400, distR = 400;
  double pidP = 0, pidI = 0, pidD = 0;

  final List<GraphSample> graph = [];
  final List<List<double>> trail = [];

  // manual drive (UI buttons) — duty values
  double manualL = 0, manualR = 0;

  // PID gains (wired to UI / AppState)
  double kp = 2.4, ki = 0.02, kd = 1.3, baseSpeed = 140;

  SimEngine(this.world) {
    robot = Robot(world.start);
  }

  void loadWorld(World w) {
    world = w;
    reset();
  }

  void reset() {
    robot.resetTo(world.start);
    pid.reset();
    time = 0;
    collisions = 0;
    collideCool = 0;
    lapIdx = 0;
    lapsDone = 0;
    errAcc = 0;
    errN = 0;
    win = false;
    score = 0;
    graph.clear();
    trail.clear();
    line = const LineReading([], 0, false);
    notifyListeners();
  }

  double get meanAbsErr => errN == 0 ? 0 : errAcc / errN;

  /* ---------------- sensors ---------------- */

  LineReading _readLine() {
    final pts = world.line;
    if (pts == null) return const LineReading([], 0, false);
    final raw = List<double>.filled(kNIr, 0);
    var wsum = 0.0, esum = 0.0, maxR = 0.0;
    final latMax = (kNIr - 1) / 2 * kIrSpacing;
    for (var i = 0; i < kNIr; i++) {
      final lat = (i - (kNIr - 1) / 2) * kIrSpacing;
      // positive lateral = RIGHT of heading (math y-up)
      final px = robot.x + math.cos(robot.th) * kIrFwd + math.sin(robot.th) * lat;
      final py = robot.y + math.sin(robot.th) * kIrFwd - math.cos(robot.th) * lat;
      final d = distToLine(px, py, pts, world.lineClosed).d;
      var v = math.exp(-(d * d) / (2 * kIrSigma * kIrSigma));
      if (noise) v = _clampD(v + _gauss(0.02), 0, 1);
      raw[i] = v;
      if (v > maxR) maxR = v;
      esum += v * (lat / latMax);
      wsum += v;
    }
    final err = wsum > 1e-4 ? _clampD(esum / wsum, -1.2, 1.2) : 0.0;
    return LineReading(raw, err, maxR > 0.22);
  }

  /* ---------------- collision ---------------- */

  bool _resolveCollisions() {
    var hit = false;
    void push(double nx, double ny, double depth) {
      robot.x += nx * depth;
      robot.y += ny * depth;
      robot.vl *= 0.2;
      robot.vr *= 0.2;
      hit = true;
    }

    for (final s in world.walls) {
      final d = ptSegDist(robot.x, robot.y, s.x1, s.y1, s.x2, s.y2);
      if (d < kRobotR) {
        final dx = s.x2 - s.x1, dy = s.y2 - s.y1;
        final l2 = dx * dx + dy * dy;
        var t = l2 == 0 ? 0.0 : ((robot.x - s.x1) * dx + (robot.y - s.y1) * dy) / l2;
        t = _clampD(t, 0, 1);
        var nx = robot.x - (s.x1 + t * dx);
        var ny = robot.y - (s.y1 + t * dy);
        final nl = math.hypot(nx, ny);
        if (nl < 1e-6) {
          nx = 0;
          ny = 1;
        } else {
          nx /= nl;
          ny /= nl;
        }
        push(nx, ny, kRobotR - d + 0.1);
      }
    }
    for (final r in world.rects) {
      final cx = _clampD(robot.x, r.x, r.x + r.w);
      final cy = _clampD(robot.y, r.y, r.y + r.h);
      final dx = robot.x - cx, dy = robot.y - cy;
      final d = math.hypot(dx, dy);
      if (d < kRobotR) {
        if (d < 1e-6) {
          push(0, 1, kRobotR);
        } else {
          push(dx / d, dy / d, kRobotR - d + 0.1);
        }
      }
    }
    for (final c in world.circles) {
      final dx = robot.x - c.x, dy = robot.y - c.y;
      final d = math.hypot(dx, dy);
      final minD = kRobotR + c.r;
      if (d < minD && d > 1e-6) push(dx / d, dy / d, minD - d + 0.1);
    }
    return hit;
  }

  /* ---------------- control ---------------- */

  void _builtinPid() {
    final err = line.error;
    final r = pid.update(err, kDt, kp, ki, kd);
    pidP = r.p;
    pidI = r.i;
    pidD = r.d;
    if (!line.visible) {
      robot.setMotors(70, -70); // লাইন হারালে সার্চ স্পিন
      return;
    }
    final out = r.out * 110;
    robot.setMotors(baseSpeed + out, baseSpeed - out);
  }

  /* ---------------- step ---------------- */

  void step([double dt = kDt]) {
    if (mode == SimMode.pid) {
      _builtinPid();
    } else {
      robot.setMotors(manualL, manualR);
    }

    robot.step(dt, noise);

    if (collideCool > 0) collideCool -= dt;
    final hit = _resolveCollisions();
    if (hit && collideCool <= 0) {
      collisions++;
      collideCool = 0.6;
    }

    line = _readLine();
    distF = _clampD(
        raycast(robot.x, robot.y, robot.th, 400, world) + (noise ? _gauss(1) : 0),
        2,
        400);
    distL = raycast(robot.x, robot.y, robot.th + math.pi / 3, 300, world);
    distR = raycast(robot.x, robot.y, robot.th - math.pi / 3, 300, world);

    time += dt;
    errAcc += line.error.abs();
    errN++;

    if (graph.isEmpty || time - graph.last.t > 0.016) {
      graph.add(GraphSample(time, line.error, pidP, pidI, pidD));
      if (graph.length > 600) graph.removeAt(0);
    }

    if (trail.isEmpty ||
        math.hypot(robot.x - trail.last[0], robot.y - trail.last[1]) > 1.5) {
      trail.add([robot.x, robot.y]);
      if (trail.length > 900) trail.removeAt(0);
    }

    _updateLap();
    _checkWin();
    notifyListeners();
  }

  void _updateLap() {
    final pts = world.line;
    if (pts == null || !world.lineClosed) return;
    final idx = distToLine(robot.x, robot.y, pts, true).idx;
    final n = pts.length;
    if (time > 3 && lapIdx > n * 0.75 && idx < n * 0.25) {
      lapsDone++;
    }
    lapIdx = idx;
  }

  void _checkWin() {
    if (win) return;
    if (world.goalMode == 'lap') {
      if (lapsDone >= world.laps) _doWin();
      return;
    }
    if (world.goalX != null) {
      final d = math.hypot(robot.x - world.goalX!, robot.y - world.goalY!);
      if (d < world.goalR! + 6) _doWin();
    }
  }

  void _doWin() {
    win = true;
    score = math.max(
        0, (1000 - 8 * time - 15 * collisions - 3 * meanAbsErr * 100).round());
  }
}
