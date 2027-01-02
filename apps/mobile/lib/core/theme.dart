import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// Semantic Civic Calm light-only design tokens mirrored from apps/web.
/// Zero dark mode, zero neon, zero decorative dots, zero left-edge accent strips.
@immutable
class PinOorPalette extends ThemeExtension<PinOorPalette> {
  final Color bg;
  final Color surface;
  final Color surfaceSoft;
  final Color border;
  final Color borderStrong;
  final Color text;
  final Color textMuted;
  final Color primary;
  final Color primaryHover;
  final Color primarySoft;
  final Color primaryBorder;
  final Color amber;
  final Color amberSoft;
  final Color amberBorder;
  final Color open;
  final Color openSoft;
  final Color openBorder;
  final Color openText;
  final Color progress;
  final Color progressSoft;
  final Color progressBorder;
  final Color progressText;
  final Color confirm;
  final Color confirmSoft;
  final Color confirmBorder;
  final Color confirmText;
  final Color rejected;
  final Color rejectedSoft;
  final Color rejectedBorder;

  const PinOorPalette({
    required this.bg,
    required this.surface,
    required this.surfaceSoft,
    required this.border,
    required this.borderStrong,
    required this.text,
    required this.textMuted,
    required this.primary,
    required this.primaryHover,
    required this.primarySoft,
    required this.primaryBorder,
    required this.amber,
    required this.amberSoft,
    required this.amberBorder,
    required this.open,
    required this.openSoft,
    required this.openBorder,
    required this.openText,
    required this.progress,
    required this.progressSoft,
    required this.progressBorder,
    required this.progressText,
    required this.confirm,
    required this.confirmSoft,
    required this.confirmBorder,
    required this.confirmText,
    required this.rejected,
    required this.rejectedSoft,
    required this.rejectedBorder,
  });

  static const civicCalm = PinOorPalette(
    bg: Color(0xFFFAF8F4),
    surface: Color(0xFFFFFFFF),
    surfaceSoft: Color(0xFFF2EDE3),
    border: Color(0xFFD9D2C5),
    borderStrong: Color(0xFFB8AE9E),
    text: Color(0xFF1A1F24),
    textMuted: Color(0xFF4B5560),
    primary: Color(0xFF0F5257),
    primaryHover: Color(0xFF0B3E42),
    primarySoft: Color(0xFFE5F0F0),
    primaryBorder: Color(0xFF7BA7AA),
    amber: Color(0xFFF2A93B),
    amberSoft: Color(0xFFFDF1DA),
    amberBorder: Color(0xFFD9A043),
    open: Color(0xFF9B2C2C),
    openSoft: Color(0xFFFBEAEA),
    openBorder: Color(0xFFB45A5A),
    openText: Color(0xFF7A1E1E),
    progress: Color(0xFF8A5A00),
    progressSoft: Color(0xFFFDF3DC),
    progressBorder: Color(0xFFC59129),
    progressText: Color(0xFF5C3D00),
    confirm: Color(0xFF1B5E3A),
    confirmSoft: Color(0xFFE7F3EC),
    confirmBorder: Color(0xFF5A9474),
    confirmText: Color(0xFF13472B),
    rejected: Color(0xFF4B5560),
    rejectedSoft: Color(0xFFECEBE8),
    rejectedBorder: Color(0xFF9AA5B1),
  );

  @override
  PinOorPalette copyWith({
    Color? bg,
    Color? surface,
    Color? surfaceSoft,
    Color? border,
    Color? borderStrong,
    Color? text,
    Color? textMuted,
    Color? primary,
    Color? primaryHover,
    Color? primarySoft,
    Color? primaryBorder,
    Color? amber,
    Color? amberSoft,
    Color? amberBorder,
    Color? open,
    Color? openSoft,
    Color? openBorder,
    Color? openText,
    Color? progress,
    Color? progressSoft,
    Color? progressBorder,
    Color? progressText,
    Color? confirm,
    Color? confirmSoft,
    Color? confirmBorder,
    Color? confirmText,
    Color? rejected,
    Color? rejectedSoft,
    Color? rejectedBorder,
  }) {
    return PinOorPalette(
      bg: bg ?? this.bg,
      surface: surface ?? this.surface,
      surfaceSoft: surfaceSoft ?? this.surfaceSoft,
      border: border ?? this.border,
      borderStrong: borderStrong ?? this.borderStrong,
      text: text ?? this.text,
      textMuted: textMuted ?? this.textMuted,
      primary: primary ?? this.primary,
      primaryHover: primaryHover ?? this.primaryHover,
      primarySoft: primarySoft ?? this.primarySoft,
      primaryBorder: primaryBorder ?? this.primaryBorder,
      amber: amber ?? this.amber,
      amberSoft: amberSoft ?? this.amberSoft,
      amberBorder: amberBorder ?? this.amberBorder,
      open: open ?? this.open,
      openSoft: openSoft ?? this.openSoft,
      openBorder: openBorder ?? this.openBorder,
      openText: openText ?? this.openText,
      progress: progress ?? this.progress,
      progressSoft: progressSoft ?? this.progressSoft,
      progressBorder: progressBorder ?? this.progressBorder,
      progressText: progressText ?? this.progressText,
      confirm: confirm ?? this.confirm,
      confirmSoft: confirmSoft ?? this.confirmSoft,
      confirmBorder: confirmBorder ?? this.confirmBorder,
      confirmText: confirmText ?? this.confirmText,
      rejected: rejected ?? this.rejected,
      rejectedSoft: rejectedSoft ?? this.rejectedSoft,
      rejectedBorder: rejectedBorder ?? this.rejectedBorder,
    );
  }

  @override
  PinOorPalette lerp(ThemeExtension<PinOorPalette>? other, double t) {
    if (other is! PinOorPalette) return this;
    return PinOorPalette(
      bg: Color.lerp(bg, other.bg, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      surfaceSoft: Color.lerp(surfaceSoft, other.surfaceSoft, t)!,
      border: Color.lerp(border, other.border, t)!,
      borderStrong: Color.lerp(borderStrong, other.borderStrong, t)!,
      text: Color.lerp(text, other.text, t)!,
      textMuted: Color.lerp(textMuted, other.textMuted, t)!,
      primary: Color.lerp(primary, other.primary, t)!,
      primaryHover: Color.lerp(primaryHover, other.primaryHover, t)!,
      primarySoft: Color.lerp(primarySoft, other.primarySoft, t)!,
      primaryBorder: Color.lerp(primaryBorder, other.primaryBorder, t)!,
      amber: Color.lerp(amber, other.amber, t)!,
      amberSoft: Color.lerp(amberSoft, other.amberSoft, t)!,
      amberBorder: Color.lerp(amberBorder, other.amberBorder, t)!,
      open: Color.lerp(open, other.open, t)!,
      openSoft: Color.lerp(openSoft, other.openSoft, t)!,
      openBorder: Color.lerp(openBorder, other.openBorder, t)!,
      openText: Color.lerp(openText, other.openText, t)!,
      progress: Color.lerp(progress, other.progress, t)!,
      progressSoft: Color.lerp(progressSoft, other.progressSoft, t)!,
      progressBorder: Color.lerp(progressBorder, other.progressBorder, t)!,
      progressText: Color.lerp(progressText, other.progressText, t)!,
      confirm: Color.lerp(confirm, other.confirm, t)!,
      confirmSoft: Color.lerp(confirmSoft, other.confirmSoft, t)!,
      confirmBorder: Color.lerp(confirmBorder, other.confirmBorder, t)!,
      confirmText: Color.lerp(confirmText, other.confirmText, t)!,
      rejected: Color.lerp(rejected, other.rejected, t)!,
      rejectedSoft: Color.lerp(rejectedSoft, other.rejectedSoft, t)!,
      rejectedBorder: Color.lerp(rejectedBorder, other.rejectedBorder, t)!,
    );
  }
}

ThemeData buildCivicCalmTheme() {
  const p = PinOorPalette.civicCalm;
  String? catamaranFamily;
  try {
    catamaranFamily = GoogleFonts.catamaran().fontFamily;
  } catch (_) {
    // Graceful fallback if launched completely offline on first boot
    catamaranFamily = null;
  }
  final baseText = ThemeData.light().textTheme.apply(
        fontFamily: catamaranFamily,
        bodyColor: p.text,
        displayColor: p.text,
      );

  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.light,
    fontFamily: catamaranFamily,
    scaffoldBackgroundColor: p.bg,
    colorScheme: ColorScheme.light(
      primary: p.primary,
      onPrimary: Colors.white,
      secondary: p.amber,
      onSecondary: p.text,
      surface: p.surface,
      onSurface: p.text,
      error: p.open,
      onError: Colors.white,
      outline: p.borderStrong,
    ),
    textTheme: baseText.copyWith(
      bodyLarge: baseText.bodyLarge?.copyWith(fontSize: 17, height: 1.5),
      bodyMedium: baseText.bodyMedium?.copyWith(fontSize: 16, height: 1.5),
      titleLarge: baseText.titleLarge?.copyWith(fontSize: 22, fontWeight: FontWeight.w700),
      titleMedium: baseText.titleMedium?.copyWith(fontSize: 18, fontWeight: FontWeight.w700),
    ),
    appBarTheme: AppBarTheme(
      backgroundColor: p.surface,
      foregroundColor: p.text,
      elevation: 0,
      scrolledUnderElevation: 0,
      centerTitle: false,
      shape: Border(bottom: BorderSide(color: p.border, width: 1)),
    ),
    cardTheme: CardThemeData(
      color: p.surface,
      elevation: 0,
      margin: EdgeInsets.zero,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: BorderSide(color: p.border, width: 1),
      ),
    ),
    elevatedButtonTheme: ElevatedButtonThemeData(
      style: ElevatedButton.styleFrom(
        backgroundColor: p.primary,
        foregroundColor: Colors.white,
        elevation: 0,
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        textStyle: GoogleFonts.catamaran(fontSize: 16, fontWeight: FontWeight.w700),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        backgroundColor: p.surface,
        foregroundColor: p.text,
        minimumSize: const Size(48, 48),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
        side: BorderSide(color: p.borderStrong, width: 1),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
        textStyle: GoogleFonts.catamaran(fontSize: 16, fontWeight: FontWeight.w700),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: p.surface,
      contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: p.borderStrong, width: 1),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: p.border, width: 1),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(8),
        borderSide: BorderSide(color: p.primary, width: 2),
      ),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: p.surface,
      indicatorColor: p.primarySoft,
      elevation: 0,
      height: 70,
      labelTextStyle: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        return GoogleFonts.catamaran(
          fontSize: 13,
          fontWeight: FontWeight.w700,
          color: selected ? p.primary : p.textMuted,
        );
      }),
      iconTheme: WidgetStateProperty.resolveWith((states) {
        final selected = states.contains(WidgetState.selected);
        return IconThemeData(color: selected ? p.primary : p.textMuted, size: 24);
      }),
    ),
    extensions: const [PinOorPalette.civicCalm],
  );
}

extension PinOorThemeContext on BuildContext {
  PinOorPalette get palette =>
      Theme.of(this).extension<PinOorPalette>() ?? PinOorPalette.civicCalm;
}
