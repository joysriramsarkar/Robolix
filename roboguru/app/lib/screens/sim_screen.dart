import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../sim/engine.dart';
import '../sim/world.dart';
import '../state/app_state.dart';
import '../theme.dart';

/// ============================================================
/// Sim — ইন্টারঅ্যাক্টিভ সিমুলেটর (dark instrument panel)
/// একই ইঞ্জিন: ফিজিক্স, সেন্সর, PID, স্কোরিং — sim-web এর হুবহু
/// ============================================================
class SimScreen extends StatefulWidget {
  const SimScreen({super.key});

  @override
  State<SimScreen> createState() => _SimScreenState();
}

class _SimScreenState extends State<SimScreen>
    with SingleTickerProviderStateMixin {
  late SimEngine engine;
  late Ticker _ticker;
  Duration _lastElapsed = Duration.zero;
  double _acc = 0;
  bool _recorded = false;
  String _worldId = 'line_simple';
  bool _showRays = true;
  bool _showTrail = true;

  @override
  void initState() {
    super.initState();
    final st = context.read<AppState>();
    engine = SimEngine(makeWorld(_worldId))
      ..kp = st.kp
      ..ki = st.ki
      ..kd = st.kd
      ..baseSpeed = st.baseSpeed
      ..noise = st.sensorNoise;
    _ticker = createTicker(_onTick)..start();
  }

  void _onTick(Duration elapsed) {
    var dt = (elapsed - _lastElapsed).inMicroseconds / 1e6;
    _lastElapsed = elapsed;
    if (dt <= 0 || dt > 0.1) dt = kDt;
    if (engine.running) {
      _acc += dt;
      var steps = 0;
      while (_acc >= kDt && steps < 24) {
        engine.step(kDt);
        _acc -= kDt;
        steps++;
      }
    }
    if (engine.win && !_recorded) {
      _recorded = true;
      context.read<AppState>().recordSimRun(score: engine.score);
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  void _reset() {
    _recorded = false;
    engine.reset();
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(
          AppSpacing.xl, AppSpacing.lg, AppSpacing.xl, AppSpacing.xxl),
      children: [
        // ---------- header ----------
        const SectionHeader(micro: 'সিমুলেশন ল্যাব', title: 'সিমুলেটর'),
        const SizedBox(height: 2),
        Text('একই রোবোট, একই গণিত — হার্ডওয়্যার কেনার আগেই।',
            style: Theme.of(context).textTheme.bodyLarge),
        const SizedBox(height: AppSpacing.lg),

        // ---------- level + world name ----------
        Row(children: [
          Expanded(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(AppRadius.pill),
                border: Border.all(color: AppColors.border),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _worldId,
                  isExpanded: true,
                  icon: const Icon(Icons.expand_more_rounded, size: 18),
                  style: const TextStyle(
                      fontSize: 13, color: AppColors.ink, fontWeight: FontWeight.w600),
                  items: levelIds.map((id) {
                    final w = makeWorld(id);
                    return DropdownMenuItem(value: id, child: Text(w.name));
                  }).toList(),
                  onChanged: (v) {
                    if (v == null) return;
                    setState(() => _worldId = v);
                    _recorded = false;
                    engine.loadWorld(makeWorld(v));
                  },
                ),
              ),
            ),
          ),
        ]),
        const SizedBox(height: 6),
        Text(engine.world.desc,
            style: Theme.of(context).textTheme.bodyMedium),
        const SizedBox(height: AppSpacing.lg),

        // ---------- world canvas ----------
        Container(
          decoration: BoxDecoration(
            color: AppColors.night,
            borderRadius: BorderRadius.circular(AppRadius.xl),
            border: Border.all(color: AppColors.nightLine),
          ),
          padding: const EdgeInsets.all(6),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(AppRadius.lg),
            child: ListenableBuilder(
              listenable: engine,
              builder: (_, __) => CustomPaint(
                size: const Size(double.infinity, 420),
                painter: WorldPainter(
                  engine,
                  showRays: _showRays,
                  showTrail: _showTrail,
                ),
              ),
            ),
          ),
        ),

        // ---------- win banner ----------
        ListenableBuilder(
          listenable: engine,
          builder: (context, _) {
            if (!engine.win) return const SizedBox(height: AppSpacing.lg);
            return Padding(
              padding: const EdgeInsets.only(top: AppSpacing.lg),
              child: Container(
                padding: const EdgeInsets.all(AppSpacing.lg),
                decoration: BoxDecoration(
                  color: AppColors.greenSoft,
                  borderRadius: BorderRadius.circular(AppRadius.lg),
                  border: Border.all(color: AppColors.green),
                ),
                child: Row(children: [
                  const Icon(Icons.emoji_events_rounded, color: AppColors.green),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      '🏆 লেভেল সম্পন্ন! স্কোর ${engine.score} · '
                      'সময় ${engine.time.toStringAsFixed(1)}s · '
                      'কোলিশন ${engine.collisions}',
                      style: const TextStyle(
                          fontWeight: FontWeight.w700, color: Color(0xFF065F46)),
                    ),
                  ),
                ]),
              ),
            );
          },
        ),
        const SizedBox(height: AppSpacing.lg),

        // ---------- controls ----------
        Row(children: [
          IconDot(
            icon: engine.running ? Icons.pause_rounded : Icons.play_arrow_rounded,
            filled: true,
            tooltip: engine.running ? 'থামাও' : 'চালাও',
            onTap: () => setState(() => engine.running = !engine.running),
          ),
          const SizedBox(width: 8),
          IconDot(
              icon: Icons.refresh_rounded,
              tooltip: 'রিসেট',
              onTap: () => setState(_reset)),
          const SizedBox(width: 8),
          IconDot(
              icon: Icons.skip_next_rounded,
              tooltip: 'ধাপ (০.৫s)',
              onTap: () {
                for (var i = 0; i < 60; i++) {
                  engine.step(kDt);
                }
              }),
          const Spacer(),
          _toggle('rays', _showRays, (v) => setState(() => _showRays = v)),
          const SizedBox(width: 6),
          _toggle('trail', _showTrail, (v) => setState(() => _showTrail = v)),
        ]),
        const SizedBox(height: AppSpacing.lg),

        // ---------- mode + manual ----------
        _ModeBar(
          mode: engine.mode,
          onChanged: (m) => setState(() => engine.mode = m),
        ),
        if (engine.mode == SimMode.manual) ...[
          const SizedBox(height: AppSpacing.md),
          _ManualPad(engine: engine),
        ],
        const SizedBox(height: AppSpacing.xl),

        // ---------- sensors ----------
        AppType.micro('লাইন সেন্সর অ্যারে (IR)'),
        const SizedBox(height: 10),
        Container(
          padding: const EdgeInsets.all(AppSpacing.lg),
          decoration: BoxDecoration(
            color: AppColors.night,
            borderRadius: BorderRadius.circular(AppRadius.lg),
            border: Border.all(color: AppColors.nightLine),
          ),
          child: ListenableBuilder(
            listenable: engine,
            builder: (_, __) => Row(
              children: [
                for (var i = 0; i < kNIr; i++) ...[
                  Expanded(
                    child: Column(children: [
                      SizedBox(
                        height: 54,
                        child: Stack(alignment: Alignment.bottomCenter, children: [
                          Container(
                            decoration: BoxDecoration(
                              color: AppColors.night2,
                              borderRadius: BorderRadius.circular(5),
                            ),
                          ),
                          FractionallySizedBox(
                            heightFactor: (i < engine.line.raw.length
                                    ? engine.line.raw[i]
                                    : 0.0)
                                .clamp(0.0, 1.0),
                            child: Container(
                              decoration: BoxDecoration(
                                color: AppColors.amber,
                                borderRadius: BorderRadius.circular(5),
                              ),
                            ),
                          ),
                        ]),
                      ),
                      const SizedBox(height: 4),
                      Text('$i',
                          style: const TextStyle(
                              fontSize: 9, color: AppColors.inkFaint)),
                    ]),
                  ),
                  if (i != kNIr - 1) const SizedBox(width: 5),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: AppSpacing.md),
        ListenableBuilder(
          listenable: engine,
          builder: (_, __) => Wrap(spacing: 8, runSpacing: 8, children: [
            ChipTint.green(engine.line.visible ? 'line ✓' : 'line ✗'),
            ChipTint(
                label: 'err ${engine.line.error.toStringAsFixed(2)}'),
            ChipTint.amber('lap ${engine.lapsDone}'),
            if (engine.collideCool > 0) const ChipTint.rose('collision!'),
            ChipTint.sky(
                'dist F ${engine.distF.toStringAsFixed(0)} cm'),
          ]),
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---------- PID panel ----------
        AppType.micro('PID টিউনিং'),
        const SizedBox(height: 10),
        _PidPanel(engine: engine),
        const SizedBox(height: AppSpacing.xl),

        // ---------- telemetry ----------
        AppType.micro('টেলিমেট্রি'),
        const SizedBox(height: 10),
        ListenableBuilder(
          listenable: engine,
          builder: (_, __) {
            final p = engine.robot;
            final tiles = <(String, String)>[
              ('x cm', p.x.toStringAsFixed(1)),
              ('y cm', p.y.toStringAsFixed(1)),
              ('θ deg', p.headingDeg().toStringAsFixed(0)),
              ('t s', engine.time.toStringAsFixed(1)),
              ('v cm/s', ((p.vl + p.vr) / 2).toStringAsFixed(1)),
              ('ω deg/s', p.lastGyro.toStringAsFixed(1)),
              ('enc L', p.ticksL.round().toString()),
              ('enc R', p.ticksR.round().toString()),
              ('|err| avg', engine.meanAbsErr.toStringAsFixed(3)),
              ('collisions', '${engine.collisions}'),
              ('dist L', engine.distL.toStringAsFixed(0)),
              ('dist R', engine.distR.toStringAsFixed(0)),
            ];
            return Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                for (final (k, v) in tiles)
                  Container(
                    width: 78,
                    padding: const EdgeInsets.symmetric(
                        horizontal: 10, vertical: 8),
                    decoration: BoxDecoration(
                      color: AppColors.surface,
                      borderRadius: BorderRadius.circular(AppRadius.md),
                      border: Border.all(color: AppColors.border),
                    ),
                    child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(k,
                              style: const TextStyle(
                                  fontSize: 9.5, color: AppColors.inkFaint)),
                          const SizedBox(height: 2),
                          Text(v, style: AppType.num(size: 13.5)),
                        ]),
                  ),
              ],
            );
          },
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---------- graph ----------
        AppType.micro('লাইভ গ্রাফ · error / P / I / D'),
        const SizedBox(height: 10),
        Container(
          decoration: BoxDecoration(
            color: AppColors.night,
            borderRadius: BorderRadius.circular(AppRadius.lg),
            border: Border.all(color: AppColors.nightLine),
          ),
          padding: const EdgeInsets.all(6),
          child: ListenableBuilder(
            listenable: engine,
            builder: (_, __) => CustomPaint(
              size: const Size(double.infinity, 130),
              painter: GraphPainter(engine),
            ),
          ),
        ),
        const SizedBox(height: AppSpacing.xl),

        // ---------- code ----------
        AppType.micro('কোড উদাহরণ (JS robot API)'),
        const SizedBox(height: 10),
        _CodeCard(engine: engine),
      ],
    );
  }

  Widget _toggle(String label, bool v, ValueChanged<bool> on) {
    return InkWell(
      borderRadius: BorderRadius.circular(AppRadius.pill),
      onTap: () => on(!v),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
        decoration: BoxDecoration(
          color: v ? AppColors.accentSoft : AppColors.surface,
          borderRadius: BorderRadius.circular(AppRadius.pill),
          border: Border.all(color: v ? AppColors.accent : AppColors.border),
        ),
        child: Text(label,
            style: TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: v ? AppColors.accentDeep : AppColors.inkFaint)),
      ),
    );
  }
}

/* ============================================================
   WorldPainter — ওয়ার্ল্ড রেন্ডারার (math y-up → screen y-flip)
   ============================================================ */
class WorldPainter extends CustomPainter {
  final SimEngine engine;
  final bool showRays, showTrail;
  WorldPainter(this.engine, {this.showRays = true, this.showTrail = true});

  @override
  void paint(Canvas canvas, Size size) {
    const worldW = 390.0, worldH = 240.0;
    final scale = (size.width / worldW < size.height / worldH)
        ? size.width / worldW * 0.96
        : size.height / worldH * 0.96;
    final offX = (size.width - worldW * scale) / 2;
    final offY = (size.height - worldH * scale) / 2;

    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.night);

    canvas.save();
    canvas.translate(offX, offY + worldH * scale);
    canvas.scale(scale, -scale);

    final w = engine.world;

    // grid
    final grid = Paint()
      ..color = const Color(0xFF22304A)
      ..strokeWidth = 0.5;
    for (var x = 0.0; x <= worldW; x += 20) {
      canvas.drawLine(Offset(x, 0), Offset(x, worldH), grid);
    }
    for (var y = 0.0; y <= worldH; y += 20) {
      canvas.drawLine(Offset(0, y), Offset(worldW, y), grid);
    }

    // line track
    final pts = w.line;
    if (pts != null) {
      final track = Paint()
        ..color = AppColors.amber
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3.2
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round;
      final path = Path()..moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        path.lineTo(pts[i][0], pts[i][1]);
      }
      if (w.lineClosed) path.close();
      canvas.drawPath(path, track);
    }

    // walls
    final wall = Paint()
      ..color = const Color(0xFF2DD4BF)
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round;
    for (final s in w.walls) {
      canvas.drawLine(Offset(s.x1, s.y1), Offset(s.x2, s.y2), wall);
    }

    // rects
    for (final r in w.rects) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(
            Rect.fromLTWH(r.x, r.y, r.w, r.h), const Radius.circular(2)),
        Paint()..color = const Color(0x47F97316),
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(
            Rect.fromLTWH(r.x, r.y, r.w, r.h), const Radius.circular(2)),
        Paint()
          ..color = const Color(0xFFF97316)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5,
      );
    }

    // circles
    for (final c in w.circles) {
      canvas.drawCircle(
          Offset(c.x, c.y), c.r, Paint()..color = const Color(0x40F87171));
      canvas.drawCircle(
          Offset(c.x, c.y),
          c.r,
          Paint()
            ..color = const Color(0xFFF87171)
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.5);
    }

    // goal
    if (w.goalX != null) {
      final g = Paint()..color = const Color(0x2E34D399);
      canvas.drawCircle(Offset(w.goalX!, w.goalY!), w.goalR!, g);
      canvas.drawCircle(
          Offset(w.goalX!, w.goalY!),
          w.goalR!,
          Paint()
            ..color = const Color(0xFF34D399)
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.8);
      canvas.drawLine(Offset(w.goalX!, w.goalY!),
          Offset(w.goalX!, w.goalY! + w.goalR! + 8), wall);
      final flag = Path()
        ..moveTo(w.goalX!, w.goalY! + w.goalR! + 8)
        ..lineTo(w.goalX! + 9, w.goalY! + w.goalR! + 5)
        ..lineTo(w.goalX!, w.goalY! + w.goalR! + 2)
        ..close();
      canvas.drawPath(flag, Paint()..color = const Color(0xFF34D399));
    }

    // trail
    if (showTrail && engine.trail.length > 1) {
      final tp = Paint()
        ..color = const Color(0x592DD4BF)
        ..strokeWidth = 1.2
        ..style = PaintingStyle.stroke;
      final path = Path()..moveTo(engine.trail[0][0], engine.trail[0][1]);
      for (var i = 1; i < engine.trail.length; i++) {
        path.lineTo(engine.trail[i][0], engine.trail[i][1]);
      }
      canvas.drawPath(path, tp);
    }

    // rays
    if (showRays) {
      final robot = engine.robot;
      final ray = Paint()
        ..color = const Color(0x882DD4BF)
        ..strokeWidth = 0.8;
      for (final ang in [robot.th, robot.th + 1.047, robot.th - 1.047]) {
        final d = raycast(robot.x, robot.y, ang, 300, w);
        canvas.drawLine(Offset(robot.x, robot.y),
            Offset(robot.x + d * math.cos(ang), robot.y + d * math.sin(ang)), ray);
      }
    }

    // robot
    final r = engine.robot;
    canvas.save();
    canvas.translate(r.x, r.y);
    canvas.rotate(r.th);
    final chassis = RRect.fromRectAndRadius(
        const Rect.fromLTWH(-10, -8, 20, 16), const Radius.circular(3));
    canvas.drawRRect(chassis, Paint()..color = const Color(0xFF334155));
    canvas.drawRRect(
        chassis,
        Paint()
          ..color = const Color(0xFFE2E8F0)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.1);
    canvas.drawRect(const Rect.fromLTWH(-6, -11.2, 12, 3.2),
        Paint()..color = const Color(0xFF0F172A));
    canvas.drawRect(const Rect.fromLTWH(-6, 8, 12, 3.2),
        Paint()..color = const Color(0xFF0F172A));
    for (var i = 0; i < kNIr; i++) {
      final lat = (i - (kNIr - 1) / 2) * kIrSpacing;
      final v = i < engine.line.raw.length ? engine.line.raw[i] : 0.0;
      canvas.drawCircle(
          Offset(kIrFwd, -lat), // lat+ = right → screen y negative
          1.15,
          Paint()
            ..color = v > 0.4
                ? AppColors.amber
                : const Color(0xFF334155));
    }
    final arrow = Paint()
      ..color = const Color(0xFF2DD4BF)
      ..strokeWidth = 1.6;
    canvas.drawLine(const Offset(2, 0), const Offset(15, 0), arrow);
    final head = Path()
      ..moveTo(15, 0)
      ..lineTo(11, 2.2)
      ..lineTo(11, -2.2)
      ..close();
    canvas.drawPath(head, Paint()..color = const Color(0xFF2DD4BF));
    canvas.restore();

    canvas.restore();

    // overlay
    final tp = TextPainter(
      text: TextSpan(
        text:
            't = ${engine.time.toStringAsFixed(1)} s   ·   laps ${engine.lapsDone}'
            '   ·   collisions ${engine.collisions}',
        style: const TextStyle(
            color: Color(0xFFD6D3D1), fontSize: 12, fontWeight: FontWeight.w600),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, const Offset(14, 12));
  }

  @override
  bool shouldRepaint(covariant WorldPainter old) => true;
}

/* ============================================================
   GraphPainter — error / P / I / D (last 10s)
   ============================================================ */
class GraphPainter extends CustomPainter {
  final SimEngine engine;
  GraphPainter(this.engine);

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawRect(Offset.zero & size, Paint()..color = AppColors.night);
    final mid = size.height / 2;
    canvas.drawLine(
        Offset(0, mid),
        Offset(size.width, mid),
        Paint()
          ..color = const Color(0xFF292524)
          ..strokeWidth = 1);

    final n = engine.graph.length;
    if (n < 2) return;

    void series(double Function(GraphSample) get, Color color, double scaleV) {
      final paint = Paint()
        ..color = color
        ..strokeWidth = 1.6
        ..style = PaintingStyle.stroke;
      final path = Path();
      for (var i = 0; i < n; i++) {
        final g = engine.graph[i];
        final x = i / 599 * size.width;
        final y = mid - (get(g) * scaleV).clamp(-1.0, 1.0) * (mid - 8);
        if (i == 0) {
          path.moveTo(x, y);
        } else {
          path.lineTo(x, y);
        }
      }
      canvas.drawPath(path, paint);
    }

    series((g) => g.e, AppColors.amber, mid - 8);
    series((g) => g.p, const Color(0xFF2DD4BF), 60);
    series((g) => g.i, const Color(0xFFA78BFA), 60);
    series((g) => g.d, const Color(0xFF34D399), 20);

    final legend = TextPainter(
      text: const TextSpan(
        text: 'error     P     I     D',
        style: TextStyle(
            color: Color(0xFFA8A29E), fontSize: 10, letterSpacing: 1),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    legend.paint(canvas, const Offset(12, 8));
  }

  @override
  bool shouldRepaint(covariant GraphPainter old) => true;
}

/* ============================================================
   Mode segmented bar
   ============================================================ */
class _ModeBar extends StatelessWidget {
  final SimMode mode;
  final ValueChanged<SimMode> onChanged;
  const _ModeBar({required this.mode, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    Widget seg(String label, SimMode m) {
      final selected = mode == m;
      return Expanded(
        child: InkWell(
          borderRadius: BorderRadius.circular(AppRadius.pill),
          onTap: () => onChanged(m),
          child: Container(
            padding: const EdgeInsets.symmetric(vertical: 11),
            decoration: BoxDecoration(
              color: selected ? AppColors.ink : Colors.transparent,
              borderRadius: BorderRadius.circular(AppRadius.pill),
            ),
            child: Text(
              label,
              textAlign: TextAlign.center,
              style: TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: selected ? Colors.white : AppColors.inkSoft,
              ),
            ),
          ),
        ),
      );
    }

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(AppRadius.pill),
        border: Border.all(color: AppColors.border),
      ),
      child: Row(children: [
        seg('PID লাইন ফলোয়ার', SimMode.pid),
        seg('ম্যানুয়াল', SimMode.manual),
      ]),
    );
  }
}

/* ============================================================
   Manual drive pad (press & hold)
   ============================================================ */
class _ManualPad extends StatelessWidget {
  final SimEngine engine;
  const _ManualPad({required this.engine});

  void _drive(double l, double r) {
    engine.manualL = l;
    engine.manualR = r;
  }

  @override
  Widget build(BuildContext context) {
    Widget btn(IconData icon, double l, double r) {
      return GestureDetector(
        onTapDown: (_) => _drive(l, r),
        onTapUp: (_) => _drive(0, 0),
        onTapCancel: () => _drive(0, 0),
        child: Container(
          width: 62,
          height: 52,
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(AppRadius.md),
            border: Border.all(color: AppColors.border),
          ),
          child: Icon(icon, size: 22, color: AppColors.ink),
        ),
      );
    }

    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        btn(Icons.arrow_back_rounded, -180, 180),
        const SizedBox(width: 8),
        btn(Icons.arrow_downward_rounded, -180, -180),
        const SizedBox(width: 8),
        btn(Icons.arrow_upward_rounded, 180, 180),
        const SizedBox(width: 8),
        btn(Icons.arrow_forward_rounded, 180, -180),
      ],
    );
  }
}

/* ============================================================
   PID panel — স্লাইডার + অটো-টিউন (AppState-এ পার্সিস্ট)
   ============================================================ */
class _PidPanel extends StatefulWidget {
  final SimEngine engine;
  const _PidPanel({required this.engine});

  @override
  State<_PidPanel> createState() => _PidPanelState();
}

class _PidPanelState extends State<_PidPanel> {
  @override
  Widget build(BuildContext context) {
    final st = context.watch<AppState>();
    final e = widget.engine;

    Widget row(String name, double value, double min, double max,
        String Function(double) fmt, ValueChanged<double> on) {
      return Padding(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 3),
        child: Row(children: [
          SizedBox(
              width: 88,
              child: Text(name,
                  style: const TextStyle(
                      fontSize: 12, color: AppColors.inkSoft))),
          Expanded(
            child: Slider(
              value: value.clamp(min, max),
              min: min,
              max: max,
              onChanged: (v) {
                on(v);
                setState(() {});
              },
            ),
          ),
          SizedBox(
              width: 52,
              child: Text(fmt(value),
                  textAlign: TextAlign.right, style: AppType.num(size: 12.5))),
        ]),
      );
    }

    return CardPad(
      padding: const EdgeInsets.symmetric(vertical: 12),
      child: Column(children: [
        row('Kp (prop.)', st.kp, 0, 8, (v) => v.toStringAsFixed(2), (v) {
          st.setPid(kp: v);
          e.kp = v;
          e.pid.reset();
        }),
        row('Ki (integral)', st.ki, 0, 2, (v) => v.toStringAsFixed(2), (v) {
          st.setPid(ki: v);
          e.ki = v;
          e.pid.reset();
        }),
        row('Kd (deriv.)', st.kd, 0, 6, (v) => v.toStringAsFixed(2), (v) {
          st.setPid(kd: v);
          e.kd = v;
          e.pid.reset();
        }),
        row('base speed', st.baseSpeed, 40, 255,
            (v) => v.toStringAsFixed(0), (v) {
          st.setPid(baseSpeed: v);
          e.baseSpeed = v;
        }),
        const SizedBox(height: 6),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14),
          child: Row(children: [
            OutlinedButton(
              onPressed: () {
                st.setPid(kp: 2.6, ki: 0.03, kd: 1.4);
                e.kp = 2.6;
                e.ki = 0.03;
                e.kd = 1.4;
                e.pid.reset();
                setState(() {});
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
                    content: Text('✨ Z-N আনুমানিক টিউন: Kp=2.60 Ki=0.03 Kd=1.40')));
              },
              child: const Text('অটো-টিউন'),
            ),
            const SizedBox(width: 8),
            OutlinedButton(
              onPressed: () {
                e.pid.reset();
                ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('I-term রিসেট হয়েছে')));
              },
              child: const Text('I-term রিসেট'),
            ),
            const Spacer(),
            Row(children: [
              const Text('noise', style: TextStyle(fontSize: 12)),
              Switch(
                value: st.sensorNoise,
                activeColor: AppColors.accent,
                onChanged: (v) {
                  st.setPid(noise: v);
                  e.noise = v;
                },
              ),
            ]),
          ]),
        ),
        const SizedBox(height: 6),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 14),
          child: Text(
            'রুল: error > 0 মানে লাইন ডানে → বাঁ হুইল দ্রুত করে ডানে ঘোরাও।',
            style: Theme.of(context).textTheme.bodyMedium,
          ),
        ),
      ]),
    );
  }
}

/* ============================================================
   Code card — উদাহরণ দেখো / কপি করো (রান: sim-web প্লেগ্রাউন্ড)
   ============================================================ */
class _CodeCard extends StatefulWidget {
  final SimEngine engine;
  const _CodeCard({required this.engine});

  @override
  State<_CodeCard> createState() => _CodeCardState();
}

class _CodeCardState extends State<_CodeCard> {
  String _example = 'pid';

  static const _examples = <String, (String, String)>{
    'pid': ('PID লাইন ফলোয়ার', '''
const pid = robot.pid(2.4, 0.02, 1.2);

function loop(dt) {
  if (!robot.lineVisible()) {
    robot.motors(60, -60);   // লাইন হারালে ঘুরে খোঁজো
    return;
  }
  const err = robot.readLine();   // -1 .. +1
  const out = pid.update(err, dt) * 100;
  const base = 140;
  robot.motors(base + out, base - out);
}'''),
    'bang': ('ব্যাঙ-ব্যাং (সবচেয়ে সহজ)', '''
function loop(dt) {
  const err = robot.readLine();
  if (err > 0.15)       robot.motors(160, 40);
  else if (err < -0.15) robot.motors(40, 160);
  else                  robot.motors(120, 120);
}'''),
    'avoid': ('অবস্টাকল অভয়ড', '''
function loop(dt) {
  const d = robot.distance();
  if (d < 25) {
    robot.motors(-120, -120);
    return;
  }
  robot.motors(150, 150);
}'''),
    'wall': ('ডান-হাত ওয়াল ফলোয়ার', '''
function loop(dt) {
  const fr = robot.distance();
  const dr = robot.distanceRight();
  if (fr < 22)        robot.motors(-100, 100);
  else if (dr > 45)   robot.motors(140, 60);
  else {
    const err = (dr - 18) / 30;
    robot.motors(150 - err * 120, 150 + err * 120);
  }
}'''),
    'maze': ('মেজ সলভার (right-hand)', '''
function loop(dt) {
  const fr = robot.distance();
  const dr = robot.distanceRight();
  if (fr < 20)        robot.motors(-90, 90);
  else if (dr > 40)   robot.motors(120, 40);
  else {
    const err = (dr - 15) / 25;
    robot.motors(130 - err * 110, 130 + err * 110);
  }
}'''),
  };

  @override
  Widget build(BuildContext context) {
    final (title, code) = _examples[_example]!;
    return CardPad(
      padding: const EdgeInsets.all(AppSpacing.lg),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Row(children: [
          Expanded(
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: AppColors.paper,
                borderRadius: BorderRadius.circular(AppRadius.pill),
                border: Border.all(color: AppColors.border),
              ),
              child: DropdownButtonHideUnderline(
                child: DropdownButton<String>(
                  value: _example,
                  isExpanded: true,
                  style: const TextStyle(
                      fontSize: 12.5, color: AppColors.ink),
                  items: _examples.entries
                      .map((e) => DropdownMenuItem(
                          value: e.key, child: Text(e.value.$1)))
                      .toList(),
                  onChanged: (v) =>
                      setState(() => _example = v ?? 'pid'),
                ),
              ),
            ),
          ),
          const SizedBox(width: 8),
          OutlinedButton(
            onPressed: () async {
              await Clipboard.setData(ClipboardData(text: code));
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(
                    content: Text('কোড কপি হয়েছে — sim-web প্লেগ্রাউন্ডে পেস্ট করো')));
              }
            },
            child: const Text('কপি'),
          ),
        ]),
        const SizedBox(height: 12),
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.night,
            borderRadius: BorderRadius.circular(AppRadius.md),
            border: Border.all(color: AppColors.nightLine),
          ),
          child: SelectableText(
            code.trim(),
            style: const TextStyle(
              fontFamily: 'monospace',
              fontSize: 12,
              height: 1.6,
              color: Color(0xFFD6D3D1),
            ),
          ),
        ),
        const SizedBox(height: 10),
        Text(
          '💡 রান করতে: sim-web/index.html → কোড প্লেগ্রাউন্ডে পেস্ট করে '
          '「কোড চালাও」 চাপো। একই robot API — সিম ও রিয়েল হার্ডওয়্যারে।',
          style: Theme.of(context).textTheme.bodyMedium,
        ),
      ]),
    );
  }
}
