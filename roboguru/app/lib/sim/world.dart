import 'dart:math' as math;

/// ============================================================
/// World — জ্যামিতি, ম্যাপ, রে-কাস্ট, লাইন ট্র্যাক
/// sim-web ইঞ্জিনের সাথে 1:1 (একই কনস্ট্যান্ট, একই ম্যাপ)
/// Units: cm · math y-up (রেন্ডারে y-flip)
/// ============================================================

class WallSeg {
  final double x1, y1, x2, y2;
  const WallSeg(this.x1, this.y1, this.x2, this.y2);
}

class RectObs {
  final double x, y, w, h;
  const RectObs(this.x, this.y, this.w, this.h);
}

class CircleObs {
  final double x, y, r;
  const CircleObs(this.x, this.y, this.r);
}

class Pose {
  final double x, y, th; // th in DEGREES in world specs
  const Pose(this.x, this.y, this.th);
}

class World {
  final String id;
  final String name;
  final String desc;
  final List<WallSeg> walls;
  final List<RectObs> rects;
  final List<CircleObs> circles;
  final List<List<double>>? line; // polyline points [x,y]
  final bool lineClosed;
  final Pose start;
  final double? goalX, goalY, goalR;
  final String goalMode; // 'point' | 'lap'
  final int laps;

  const World({
    required this.id,
    required this.name,
    required this.desc,
    required this.walls,
    required this.rects,
    required this.circles,
    required this.line,
    this.lineClosed = false,
    required this.start,
    this.goalX,
    this.goalY,
    this.goalR,
    this.goalMode = 'point',
    this.laps = 1,
  });
}

/// point → segment distance
double ptSegDist(double px, double py, double x1, double y1, double x2, double y2) {
  final dx = x2 - x1, dy = y2 - y1;
  final l2 = dx * dx + dy * dy;
  var t = l2 == 0 ? 0.0 : ((px - x1) * dx + (py - y1) * dy) / l2;
  t = t.clamp(0.0, 1.0);
  final cx = x1 + t * dx, cy = y1 + t * dy;
  return math.hypot(px - cx, py - cy);
}

/// nearest point on polyline → (distance, segment index)
({double d, int idx}) distToLine(
    double px, double py, List<List<double>> pts, bool closed) {
  var best = 1e9;
  var bestIdx = 0;
  final n = pts.length;
  final segs = closed ? n : n - 1;
  for (var i = 0; i < segs; i++) {
    final a = pts[i], b = pts[(i + 1) % n];
    final d = ptSegDist(px, py, a[0], a[1], b[0], b[1]);
    if (d < best) {
      best = d;
      bestIdx = i;
    }
  }
  return (d: best, idx: bestIdx);
}

/// ray-cast against all geometry → hit distance (maxDist if none)
double raycast(double x, double y, double ang, double maxDist, World w) {
  final dx = math.cos(ang), dy = math.sin(ang);
  var best = maxDist;

  void seg(double x1, double y1, double x2, double y2) {
    final ex = x2 - x1, ey = y2 - y1;
    final den = dx * ey - dy * ex;
    if (den.abs() < 1e-9) return;
    final t = ((x1 - x) * ey - (y1 - y) * ex) / den;
    final u = ((x1 - x) * dy - (y1 - y) * dx) / den;
    if (t > 0 && t < best && u >= 0 && u <= 1) best = t;
  }

  for (final s in w.walls) seg(s.x1, s.y1, s.x2, s.y2);
  for (final r in w.rects) {
    seg(r.x, r.y, r.x + r.w, r.y);
    seg(r.x + r.w, r.y, r.x + r.w, r.y + r.h);
    seg(r.x + r.w, r.y + r.h, r.x, r.y + r.h);
    seg(r.x, r.y + r.h, r.x, r.y);
  }
  for (final c in w.circles) {
    final fx = x - c.x, fy = y - c.y;
    final b = 2 * (fx * dx + fy * dy);
    final cc = fx * fx + fy * fy - c.r * c.r;
    final disc = b * b - 4 * cc;
    if (disc > 0) {
      final t = (-b - math.sqrt(disc)) / 2;
      if (t > 0 && t < best) best = t;
    }
  }
  return best;
}

/* ---------------- map builders (sim-web এর হুবহু) ---------------- */

List<List<double>> roundedRectPath(
    double x, double y, double w, double h, double r) {
  final pts = <List<double>>[];
  void arc(double cx, double cy, double a0, double a1) {
    const n = 7;
    for (var i = 0; i <= n; i++) {
      final a = a0 + (a1 - a0) * i / n;
      pts.add([cx + r * math.cos(a), cy + r * math.sin(a)]);
    }
  }

  pts.add([x + w / 2, y + h]);
  pts.add([x + w - r, y + h]);
  arc(x + w - r, y + h - r, math.pi / 2, 0);
  pts.add([x + w, y + r]);
  arc(x + w - r, y + r, 0, -math.pi / 2);
  pts.add([x + w / 2, y]);
  pts.add([x + r, y]);
  arc(x + r, y + r, -math.pi / 2, -math.pi);
  pts.add([x, y + h - r]);
  arc(x + r, y + h - r, math.pi, math.pi / 2);
  return pts;
}

List<List<double>> sinePath() {
  final pts = <List<double>>[];
  for (var x = 25.0; x <= 355; x += 4) {
    pts.add([x, 110 + 48 * math.sin((x - 25) / 47)]);
  }
  return pts;
}

World _mazeWorld() {
  const map = [
    "###################",
    "#S....#...........#",
    "#####.#.#####.###.#",
    "#...#.#.....#.#...#",
    "#.#.#.#####.#.#.#.#",
    "#.#...#...#...#.#.#",
    "#.#####.#.#####.#.#",
    "#.....#.#.....#...#",
    "#.###.#.#####.###.#",
    "#...#.........#..G#",
    "###################",
  ];
  final rects = <RectObs>[];
  const cell = 20.0;
  var start = const Pose(30, 30, 0);
  double gx = 350, gy = 30;
  for (var r = 0; r < map.length; r++) {
    for (var c = 0; c < map[r].length; c++) {
      final ch = map[r][c];
      final x = c * cell + 10;
      final y = (map.length - 1 - r) * cell + 10;
      if (ch == '#') {
        rects.add(RectObs(x - 10, y - 10, cell, cell));
      } else if (ch == 'S') {
        start = Pose(x, y, 0);
      } else if (ch == 'G') {
        gx = x;
        gy = y;
      }
    }
  }
  return World(
    id: 'maze',
    name: 'L6 · মেজ সলভার',
    desc: 'ডান-হাত নিয়ম বা প্ল্যানিং — কেন্দ্রে পৌঁছাও।',
    walls: const [],
    rects: rects,
    circles: const [],
    line: null,
    start: start,
    goalX: gx,
    goalY: gy,
    goalR: 12,
    goalMode: 'point',
  );
}

const levelIds = [
  'hello',
  'line_simple',
  'line_obstacles',
  'line_curvy',
  'obstacle_field',
  'corridor',
  'maze',
  'arena',
];

World makeWorld(String id) {
  final walls = <WallSeg>[];
  final rects = <RectObs>[];
  final circles = <CircleObs>[];

  void border(double x, double y, double w, double h) {
    walls.add(WallSeg(x, y, x + w, y));
    walls.add(WallSeg(x + w, y, x + w, y + h));
    walls.add(WallSeg(x + w, y + h, x, y + h));
    walls.add(WallSeg(x, y + h, x, y));
  }

  switch (id) {
    case 'hello':
      border(10, 20, 370, 200);
      return World(
        id: id,
        name: 'L0 · হ্যালো রোবোট',
        desc: 'সোজা লাইন ধরে গোল জোনে পৌঁছাও।',
        walls: walls, rects: rects, circles: circles,
        line: [
          [30, 120],
          [330, 120]
        ],
        start: const Pose(30, 120, 0),
        goalX: 335, goalY: 120, goalR: 14, goalMode: 'point',
      );
    case 'line_simple':
      border(15, 12, 355, 216);
      return World(
        id: id,
        name: 'L1 · লাইন ফলোয়ার (অ্যাভাল)',
        desc: '১টি ল্যাপ সম্পূর্ণ করো — সবচেয়ে কম সময়ে।',
        walls: walls, rects: rects, circles: circles,
        line: roundedRectPath(50, 35, 290, 175, 38),
        lineClosed: true,
        start: const Pose(195, 210, 0),
        goalMode: 'lap', laps: 1,
      );
    case 'line_obstacles':
      border(15, 12, 355, 216);
      circles.add(const CircleObs(195, 122, 13));
      walls.add(const WallSeg(120, 62, 128, 84));
      walls.add(const WallSeg(262, 158, 270, 180));
      rects.add(const RectObs(315, 100, 14, 34));
      return World(
        id: id,
        name: 'L2 · ধাক্কারহীন লাইন',
        desc: 'গেট ও বাধা এড়িয়ে ১ ল্যাপ — ০ কোলিশন।',
        walls: walls, rects: rects, circles: circles,
        line: roundedRectPath(50, 35, 290, 175, 38),
        lineClosed: true,
        start: const Pose(195, 210, 0),
        goalMode: 'lap', laps: 1,
      );
    case 'line_curvy':
      border(10, 15, 370, 210);
      return World(
        id: id,
        name: 'L3 · গতি চ্যালেঞ্জ (সাইন ট্র্যাক)',
        desc: 'কার্ভি ট্র্যাক দ্রুত করো — PID মসৃণ থাকতে হবে।',
        walls: walls, rects: rects, circles: circles,
        line: sinePath(),
        start: const Pose(25, 110, 0),
        goalX: 358, goalY: 110 + 48 * math.sin((358 - 25) / 47),
        goalR: 13, goalMode: 'point',
      );
    case 'obstacle_field':
      border(10, 10, 370, 220);
      rects
        ..add(const RectObs(90, 55, 26, 60))
        ..add(const RectObs(160, 10, 22, 75))
        ..add(const RectObs(150, 130, 70, 22))
        ..add(const RectObs(250, 60, 24, 80));
      circles
        ..add(const CircleObs(95, 175, 17))
        ..add(const CircleObs(300, 150, 15))
        ..add(const CircleObs(210, 205, 13));
      return World(
        id: id,
        name: 'L4 · অবস্টাকল কোর্স',
        desc: 'লাইন নেই — আল্ট্রাসনিক দিয়ে গোল জোনে পৌঁছাও।',
        walls: walls, rects: rects, circles: circles,
        line: null,
        start: const Pose(35, 35, 20),
        goalX: 335, goalY: 210, goalR: 16, goalMode: 'point',
      );
    case 'corridor':
      border(10, 10, 370, 220);
      walls
        ..add(const WallSeg(110, 10, 110, 155))
        ..add(const WallSeg(200, 230, 200, 85))
        ..add(const WallSeg(290, 10, 290, 155));
      return World(
        id: id,
        name: 'L5 · ওয়াল ফলোয়ার (করিডোর)',
        desc: 'জিগজ্যাগ করিডোর পার হয়ে এক্সিটে পৌঁছাও।',
        walls: walls, rects: rects, circles: circles,
        line: null,
        start: const Pose(35, 40, 0),
        goalX: 350, goalY: 200, goalR: 15, goalMode: 'point',
      );
    case 'maze':
      return _mazeWorld();
    case 'arena':
      border(10, 10, 370, 220);
      rects
        ..add(const RectObs(120, 60, 20, 120))
        ..add(const RectObs(230, 30, 20, 120));
      circles
        ..add(const CircleObs(185, 190, 16))
        ..add(const CircleObs(300, 90, 14));
      return World(
        id: id,
        name: 'L8 · ফ্ল্যাগ ক্যাপচার',
        desc: 'অ্যারেনায় বাধা এড়িয়ে সবুজ ফ্ল্যাগ জোন দখল করো।',
        walls: walls, rects: rects, circles: circles,
        line: null,
        start: const Pose(40, 40, 30),
        goalX: 330, goalY: 200, goalR: 18, goalMode: 'point',
      );
    default:
      return makeWorld('line_simple');
  }
}
