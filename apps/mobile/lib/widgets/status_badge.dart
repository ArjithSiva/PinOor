import 'package:flutter/material.dart';
import '../core/locale.dart';
import '../core/theme.dart';
import '../data/models.dart';

class StatusBadge extends StatelessWidget {
  final StatusKey status;
  final AppLocale locale;

  const StatusBadge({
    super.key,
    required this.status,
    required this.locale,
  });

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final (Color bg, Color border, Color fg, IconData icon) = switch (status) {
      StatusKey.open => (p.openSoft, p.openBorder, p.openText, Icons.radio_button_unchecked),
      StatusKey.reopened => (p.openSoft, p.openBorder, p.openText, Icons.refresh),
      StatusKey.underAppeal => (p.openSoft, p.openBorder, p.openText, Icons.priority_high),
      StatusKey.inProgress => (p.progressSoft, p.progressBorder, p.progressText, Icons.timelapse),
      StatusKey.awaitingConfirmation => (p.confirmSoft, p.confirmBorder, p.confirmText, Icons.help_outline),
      StatusKey.confirmed => (p.confirmSoft, p.confirmBorder, p.confirmText, Icons.check_circle_outline),
      StatusKey.rejected => (p.rejectedSoft, p.rejectedBorder, p.rejected, Icons.block),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: border, width: 1),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, size: 15, color: fg),
          const SizedBox(width: 5),
          Text(
            status.label(locale),
            style: TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: fg,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }
}
