/// ============================================================
/// PID Controller — শিক্ষামূলক, স্বচ্ছ, anti-windup ও
/// ডেরিভেটিভ লো-পাস ফিল্টারসহ (M9 মডিউলের সাথে মিলে যায়)
/// ============================================================

class PidOutput {
  final double out, p, i, d;
  const PidOutput(this.out, this.p, this.i, this.d);
}

class PidController {
  double _integral = 0;
  double _prev = 0;
  double _dFilt = 0;

  void reset() {
    _integral = 0;
    _prev = 0;
    _dFilt = 0;
  }

  PidOutput update(double err, double dt, double kp, double ki, double kd) {
    // integral with anti-windup clamp
    _integral = (_integral + err * dt).clamp(-3.0, 3.0);
    // derivative with low-pass filter (noise robust)
    final dRaw = (err - _prev) / (dt < 1e-4 ? 1e-4 : dt);
    _dFilt = _dFilt * 0.85 + dRaw * 0.15;
    _prev = err;
    final p = kp * err;
    final i = ki * _integral;
    final d = kd * _dFilt;
    return PidOutput(p + i + d, p, i, d);
  }
}
