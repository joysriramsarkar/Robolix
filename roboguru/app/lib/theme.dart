import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// ============================================================
/// RoboGuru Design System — "Quiet Robotics"
/// নীতি: ফাঁপা সাদা জায়গা · টাইপোগ্রাফির শক্তি · বর্ডার (ছায়া নয়)
/// একটি অ্যাকসেন্ট (teal) · নরম টিন্ট চিপ · ট্যাবুলার সংখ্যা
/// ============================================================

class AppColors {
  // paper & ink (stone palette)
  static const paper = Color(0xFFFAFAF9);
  static const surface = Color(0xFFFFFFFF);
  static const ink = Color(0xFF1C1917);
  static const inkSoft = Color(0xFF57534E);
  static const inkFaint = Color(0xFFA8A29E);
  static const border = Color(0xFFE7E5E4);
  static const borderSoft = Color(0xFFF0EFEE);

  // accent (teal)
  static const accent = Color(0xFF0D9488);
  static const accentDeep = Color(0xFF0F766E);
  static const accentSoft = Color(0xFFCCFBF1);
  static const accentInk = Color(0xFF134E4A);

  // status
  static const amber = Color(0xFFF59E0B);
  static const amberSoft = Color(0xFFFEF3C7);
  static const rose = Color(0xFFE11D48);
  static const roseSoft = Color(0xFFFFE4E6);
  static const violet = Color(0xFF7C3AED);
  static const violetSoft = Color(0xFFEDE9FE);
  static const sky = Color(0xFF0284C7);
  static const skySoft = Color(0xFFE0F2FE);
  static const green = Color(0xFF059669);
  static const greenSoft = Color(0xFFD1FAE5);

  // sim canvas ("instrument")
  static const night = Color(0xFF0C0A09);
  static const night2 = Color(0xFF1C1917);
  static const nightLine = Color(0xFF292524);
  static const nightInk = Color(0xFFD6D3D1);
}

class AppSpacing {
  static const xs = 4.0;
  static const sm = 8.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const xl = 24.0;
  static const xxl = 32.0;
}

class AppRadius {
  static const sm = 10.0;
  static const md = 14.0;
  static const lg = 18.0;
  static const xl = 24.0;
  static const pill = 999.0;
}

/// ---------- Typography ----------
class AppType {
  static TextTheme buildTextTheme() {
    final base = GoogleFonts.hindSiliguriTextTheme(
      ThemeData.light().textTheme,
    );
    return base.copyWith(
      displayLarge: base.displayLarge?.copyWith(
        fontSize: 30, height: 1.25, letterSpacing: -0.3,
        fontWeight: FontWeight.w700, color: AppColors.ink,
      ),
      headlineMedium: base.headlineMedium?.copyWith(
        fontSize: 21, height: 1.35,
        fontWeight: FontWeight.w700, color: AppColors.ink,
      ),
      titleLarge: base.titleLarge?.copyWith(
        fontSize: 17, height: 1.4,
        fontWeight: FontWeight.w600, color: AppColors.ink,
      ),
      titleMedium: base.titleMedium?.copyWith(
        fontSize: 15, height: 1.45,
        fontWeight: FontWeight.w600, color: AppColors.ink,
      ),
      bodyLarge: base.bodyLarge?.copyWith(
        fontSize: 15, height: 1.7, color: AppColors.inkSoft,
      ),
      bodyMedium: base.bodyMedium?.copyWith(
        fontSize: 13.5, height: 1.65, color: AppColors.inkSoft,
      ),
      labelLarge: base.labelLarge?.copyWith(
        fontSize: 13.5, fontWeight: FontWeight.w600, letterSpacing: 0.1,
      ),
      labelSmall: base.labelSmall?.copyWith(
        fontSize: 10.5, fontWeight: FontWeight.w600,
        letterSpacing: 1.1, color: AppColors.inkFaint,
      ),
    );
  }

  /// ছোট আপার-কেস মাইক্রো লেবেল — ডিজাইনের স্বাক্ষর
  static Widget micro(String text, {Color? color}) => Text(
        text.toUpperCase(),
        style: TextStyle(
          fontSize: 10.5,
          letterSpacing: 1.2,
          fontWeight: FontWeight.w700,
          color: color ?? AppColors.inkFaint,
        ),
      );

  /// ট্যাবুলার সংখ্যা (টেলিমেট্রি/স্ট্যাটসের জন্য)
  static TextStyle num({double size = 15, Color color = AppColors.ink, FontWeight w = FontWeight.w700}) =>
      TextStyle(
        fontSize: size,
        fontWeight: w,
        color: color,
        fontFeatures: const [FontFeature.tabularFigures()],
      );
}

/// ---------- ThemeData ----------
class AppTheme {
  static ThemeData light() {
    final text = AppType.buildTextTheme();
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      scaffoldBackgroundColor: AppColors.paper,
      colorScheme: const ColorScheme.light(
        primary: AppColors.accent,
        onPrimary: Colors.white,
        secondary: AppColors.accentDeep,
        surface: AppColors.surface,
        onSurface: AppColors.ink,
        error: AppColors.rose,
      ),
      textTheme: text,
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.paper,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        centerTitle: false,
        titleTextStyle: text.titleLarge,
        iconTheme: const IconThemeData(color: AppColors.ink, size: 21),
      ),
      dividerTheme: const DividerThemeData(
        color: AppColors.border, thickness: 1, space: 1,
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: AppColors.surface,
        surfaceTintColor: Colors.transparent,
        indicatorColor: AppColors.accentSoft,
        height: 62,
        labelTextStyle: WidgetStatePropertyAll(
          text.labelSmall?.copyWith(letterSpacing: 0.2, fontSize: 11),
        ),
        iconTheme: WidgetStateProperty.resolveWith((s) => IconThemeData(
              size: 21,
              color: s.contains(WidgetState.selected)
                  ? AppColors.accentDeep
                  : AppColors.inkFaint,
            )),
      ),
      sliderTheme: SliderThemeData(
        trackHeight: 4,
        activeTrackColor: AppColors.accent,
        inactiveTrackColor: AppColors.border,
        thumbColor: AppColors.surface,
        thumbShape: const RoundSliderThumbShape(enabledThumbRadius: 8),
        overlayShape: SliderComponentShape.noOverlay,
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.accent,
          foregroundColor: Colors.white,
          minimumSize: const Size(0, 46),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadius.pill),
          ),
          textStyle: text.labelLarge,
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.ink,
          minimumSize: const Size(0, 44),
          side: const BorderSide(color: AppColors.border),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(AppRadius.pill),
          ),
          textStyle: text.labelLarge,
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AppColors.ink,
        contentTextStyle: text.bodyMedium?.copyWith(color: Colors.white),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(AppRadius.md)),
      ),
    );
  }
}

/// ============================================================
/// Reusable UI atoms — ছোট, নির্ভুল, ন্যূনতম
/// ============================================================

/// সাদা কার্ড: ১px বর্ডার, কোনো ছায়া নেই
class CardPad extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final Color? color;
  final BorderRadius? radius;
  final VoidCallback? onTap;

  const CardPad({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(AppSpacing.lg),
    this.color,
    this.radius,
    this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final card = Container(
      padding: padding,
      decoration: BoxDecoration(
        color: color ?? AppColors.surface,
        borderRadius: radius ?? BorderRadius.circular(AppRadius.lg),
        border: Border.all(color: AppColors.border),
      ),
      child: child,
    );
    if (onTap == null) return card;
    return InkWell(
      onTap: onTap,
      borderRadius: radius ?? BorderRadius.circular(AppRadius.lg),
      child: card,
    );
  }
}

/// নরম টিন্ট চিপ
class ChipTint extends StatelessWidget {
  final String label;
  final Color fg;
  final Color bg;
  final IconData? icon;

  const ChipTint({
    super.key,
    required this.label,
    this.fg = AppColors.accentDeep,
    this.bg = AppColors.accentSoft,
    this.icon,
  });

  const ChipTint.amber(this.label, {super.key, this.icon})
      : fg = const Color(0xFF92400E),
        bg = AppColors.amberSoft;

  const ChipTint.violet(this.label, {super.key, this.icon})
      : fg = const Color(0xFF5B21B6),
        bg = AppColors.violetSoft;

  const ChipTint.sky(this.label, {super.key, this.icon})
      : fg = const Color(0xFF075985),
        bg = AppColors.skySoft;

  const ChipTint.rose(this.label, {super.key, this.icon})
      : fg = const Color(0xFF9F1239),
        bg = AppColors.roseSoft;

  const ChipTint.green(this.label, {super.key, this.icon})
      : fg = const Color(0xFF065F46),
        bg = AppColors.greenSoft;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4.5),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(AppRadius.pill),
      ),
      child: Row(mainAxisSize: MainAxisSize.min, children: [
        if (icon != null) ...[
          Icon(icon, size: 12, color: fg),
          const SizedBox(width: 4),
        ],
        Text(label,
            style: TextStyle(
                fontSize: 11, fontWeight: FontWeight.w700, color: fg)),
      ]),
    );
  }
}

/// পাতলা প্রোগ্রেস বার
class ProgressBar extends StatelessWidget {
  final double value; // 0..1
  final Color color;
  final double height;

  const ProgressBar({
    super.key,
    required this.value,
    this.color = AppColors.accent,
    this.height = 5,
  });

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(AppRadius.pill),
      child: SizedBox(
        height: height,
        child: Stack(children: [
          Container(color: AppColors.borderSoft),
          FractionallySizedBox(
            widthFactor: value.clamp(0.0, 1.0),
            child: Container(color: color),
          ),
        ]),
      ),
    );
  }
}

/// সেকশন হেডার: micro label + title
class SectionHeader extends StatelessWidget {
  final String micro;
  final String title;
  final Widget? trailing;

  const SectionHeader({
    super.key,
    required this.micro,
    required this.title,
    this.trailing,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: AppSpacing.md),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                AppType.micro(micro),
                const SizedBox(height: 4),
                Text(title, style: Theme.of(context).textTheme.headlineMedium),
              ],
            ),
          ),
          if (trailing != null) trailing!,
        ],
      ),
    );
  }
}

/// ছোট স্ট্যাট টাইল
class StatTile extends StatelessWidget {
  final String label;
  final String value;
  final IconData icon;
  final Color tint;

  const StatTile({
    super.key,
    required this.label,
    required this.value,
    required this.icon,
    this.tint = AppColors.accent,
  });

  @override
  Widget build(BuildContext context) {
    return CardPad(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 17, color: tint),
          const SizedBox(height: 10),
          Text(value, style: AppType.num(size: 19)),
          const SizedBox(height: 2),
          Text(label,
              style: const TextStyle(fontSize: 11.5, color: AppColors.inkFaint)),
        ],
      ),
    );
  }
}

/// বৃত্তাকার প্রোগ্রেস রিং (হোম/প্রোফাইল)
class ProgressRing extends StatelessWidget {
  final double value; // 0..1
  final double size;
  final Widget center;
  final Color color;

  const ProgressRing({
    super.key,
    required this.value,
    required this.center,
    this.size = 96,
    this.color = AppColors.accent,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _RingPainter(value.clamp(0, 1), color),
        child: Center(child: center),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  final double v;
  final Color color;
  _RingPainter(this.v, this.color);

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.width / 2 - 5;
    final track = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..color = AppColors.borderSoft;
    final fill = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..strokeCap = StrokeCap.round
      ..color = color;
    canvas.drawCircle(c, r, track);
    canvas.drawArc(
      Rect.fromCircle(center: c, radius: r),
      -1.5708,
      6.2832 * v,
      false,
      fill,
    );
  }

  @override
  bool shouldRepaint(_RingPainter old) => old.v != v || old.color != color;
}

/// মিনিমাল আইকন বোতাম (সিম কন্ট্রোল)
class IconDot extends StatelessWidget {
  final IconData icon;
  final VoidCallback onTap;
  final bool filled;
  final String? tooltip;

  const IconDot({
    super.key,
    required this.icon,
    required this.onTap,
    this.filled = false,
    this.tooltip,
  });

  @override
  Widget build(BuildContext context) {
    final btn = InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(AppRadius.pill),
      child: Container(
        width: 40,
        height: 40,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: filled ? AppColors.accent : AppColors.surface,
          border: Border.all(
              color: filled ? AppColors.accent : AppColors.border),
        ),
        child: Icon(icon,
            size: 18, color: filled ? Colors.white : AppColors.ink),
      ),
    );
    return tooltip == null ? btn : Tooltip(message: tooltip!, child: btn);
  }
}
