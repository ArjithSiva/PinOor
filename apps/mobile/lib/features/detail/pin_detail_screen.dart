import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/app_state.dart';
import '../../data/models.dart';
import '../../widgets/portal_handoff_sheet.dart';
import '../../widgets/status_badge.dart';

class PinDetailScreen extends StatefulWidget {
  final AppState state;
  final String pinId;

  const PinDetailScreen({
    super.key,
    required this.state,
    required this.pinId,
  });

  @override
  State<PinDetailScreen> createState() => _PinDetailScreenState();
}

class _PinDetailScreenState extends State<PinDetailScreen> {
  bool _busy = false;

  void _toast(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _confirmDelete(Complaint pin) async {
    final p = context.palette;
    final locale = widget.state.locale;
    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: p.surface,
        title: Text(
          tr(locale, 'Delete Pin permanently?', 'புகாரை நிரந்தரமாக நீக்கவா?'),
          style: TextStyle(color: p.openText, fontWeight: FontWeight.w700),
        ),
        content: Text(
          tr(
            locale,
            'Deleting "${pin.title}" (${pin.id}) is permanent and also removes its uploaded photo.',
            '"${pin.title}" (${pin.id}) புகாரை நீக்குவது நிரந்தரமானது; புகைப்படமும் நீக்கப்படும்.',
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: Text(tr(locale, 'Cancel', 'ரத்து')),
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: p.openSoft,
              foregroundColor: p.openText,
            ),
            onPressed: () => Navigator.pop(ctx, true),
            child: Text(tr(locale, 'Delete Pin', 'நீக்கு')),
          ),
        ],
      ),
    );
    if (ok != true) return;
    setState(() => _busy = true);
    final err = await widget.state.deletePin(pin.id);
    if (!mounted) return;
    setState(() => _busy = false);
    if (err != null) {
      _toast(err);
    } else {
      _toast(widget.state.t('Pin permanently deleted.', 'புகார் நிரந்தரமாக நீக்கப்பட்டது.'));
      Navigator.pop(context);
    }
  }

  void _openHandoff(Complaint pin, bool canEditRef) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: context.palette.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) => PortalHandoffSheet(
        state: widget.state,
        pin: pin,
        canEditRef: canEditRef,
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.state,
      builder: (context, _) {
        final p = context.palette;
        final locale = widget.state.locale;
        final pin = widget.state.pins.where((e) => e.id == widget.pinId).firstOrNull;

        if (pin == null) {
          return Scaffold(
            appBar: AppBar(title: Text(tr(locale, 'Pin details', 'புகார் விவரம்'))),
            body: Center(
              child: Text(
                tr(locale, 'Pin not found or deleted.', 'புகார் கிடைக்கவில்லை அல்லது நீக்கப்பட்டது.'),
              ),
            ),
          );
        }

        final isOwner = pin.reportedByMe || widget.state.canDeletePin(pin.id);

        return Scaffold(
          appBar: AppBar(
            title: Text(pin.id, style: const TextStyle(fontWeight: FontWeight.w700)),
          ),
          body: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        alignment: WrapAlignment.spaceBetween,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          StatusBadge(status: pin.status, locale: locale),
                          Text(
                            '${pin.ward} · ${pin.date}',
                            style: TextStyle(fontSize: 14, color: p.textMuted),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        pin.title,
                        style: TextStyle(
                          fontSize: 22,
                          fontWeight: FontWeight.w700,
                          color: p.text,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${pin.category.label(locale)} · ${pin.area}',
                        style: TextStyle(fontSize: 15, color: p.textMuted),
                      ),
                      if (pin.officialRef != null) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                          decoration: BoxDecoration(
                            color: p.confirmSoft,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: p.confirmBorder),
                          ),
                          child: Row(
                            children: [
                              Icon(Icons.confirmation_number_outlined, size: 18, color: p.confirmText),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  '${pin.officialRef!.portal.label(locale)} · ${pin.officialRef!.referenceId}',
                                  style: TextStyle(
                                    fontWeight: FontWeight.w700,
                                    color: p.confirmText,
                                    fontSize: 14,
                                  ),
                                ),
                              ),
                              IconButton(
                                icon: Icon(Icons.copy, size: 18, color: p.confirmText),
                                onPressed: () {
                                  Clipboard.setData(ClipboardData(text: pin.officialRef!.referenceId));
                                  _toast(tr(locale, 'Ticket number copied.', 'புகார் எண் நகலெடுக்கப்பட்டது.'));
                                },
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 14),
                      if (pin.photoUrl != null && pin.photoUrl!.isNotEmpty)
                        ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Image.network(
                            pin.photoUrl!,
                            height: 220,
                            width: double.infinity,
                            fit: BoxFit.cover,
                            errorBuilder: (_, _, _) => Container(
                              height: 120,
                              color: p.surfaceSoft,
                              alignment: Alignment.center,
                              child: Text(tr(locale, 'Photo unavailable offline', 'படம் கிடைக்கவில்லை')),
                            ),
                          ),
                        )
                      else
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: p.surfaceSoft,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: p.border),
                          ),
                          child: Text(
                            tr(locale, 'No photo attached.', 'புகைப்படம் இல்லை.'),
                            style: TextStyle(color: p.textMuted),
                          ),
                        ),
                      if (pin.description.isNotEmpty) ...[
                        const SizedBox(height: 14),
                        Text(pin.description, style: const TextStyle(fontSize: 16)),
                      ],
                      const SizedBox(height: 16),
                      if (pin.reportedByMe)
                        Container(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: p.surfaceSoft,
                            borderRadius: BorderRadius.circular(8),
                            border: Border.all(color: p.border),
                          ),
                          child: Text(
                            tr(locale, 'Your report · ${pin.votes} support', 'உங்கள் புகார் · ${pin.votes} ஆதரவு'),
                            style: TextStyle(fontWeight: FontWeight.w700, color: p.textMuted),
                          ),
                        )
                      else
                        ElevatedButton.icon(
                          onPressed: _busy
                              ? null
                              : () async {
                                  setState(() => _busy = true);
                                  final err = await widget.state.supportPin(pin.id);
                                  if (mounted) setState(() => _busy = false);
                                  if (err != null) _toast(err);
                                },
                          icon: const Icon(Icons.thumb_up_outlined),
                          label: Text(tr(
                            locale,
                            'Support this pin (${pin.votes})',
                            'ஆதரவு அளிக்கவும் (${pin.votes})',
                          )),
                        ),
                      const SizedBox(height: 10),
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: p.amber,
                          foregroundColor: p.text,
                        ),
                        onPressed: () => _openHandoff(pin, isOwner),
                        icon: const Icon(Icons.open_in_new),
                        label: Text(tr(locale, 'File Officially / Share', 'அரசு தளத்தில் புகார் / பகிர்')),
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _busy
                                  ? null
                                  : () async {
                                      setState(() => _busy = true);
                                      final err = await widget.state.confirmFixed(pin.id);
                                      if (mounted) setState(() => _busy = false);
                                      if (err != null) {
                                        _toast(err);
                                      } else {
                                        _toast(tr(locale, 'Confirmed fixed.', 'உறுதிசெய்யப்பட்டது.'));
                                      }
                                    },
                              child: Text(tr(locale, 'Confirm fixed', 'சரியானது')),
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _busy
                                  ? null
                                  : () async {
                                      setState(() => _busy = true);
                                      final err = await widget.state.appealPin(
                                        pin.id,
                                        'Issue is still not fixed on site.',
                                      );
                                      if (mounted) setState(() => _busy = false);
                                      if (err != null) {
                                        _toast(err);
                                      } else {
                                        _toast(tr(locale, 'Marked not fixed.', 'பதிவு செய்யப்பட்டது.'));
                                      }
                                    },
                              child: Text(tr(locale, 'Not fixed', 'சரியாகவில்லை')),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      Row(
                        children: [
                          Expanded(
                            child: OutlinedButton.icon(
                              onPressed: _busy
                                  ? null
                                  : () async {
                                      setState(() => _busy = true);
                                      final err = await widget.state.flagPin(pin.id, 'Flagged for review');
                                      if (mounted) setState(() => _busy = false);
                                      _toast(err ?? tr(locale, 'Flagged for review.', 'மதிப்பாய்விற்கு அனுப்பப்பட்டது.'));
                                    },
                              icon: const Icon(Icons.flag_outlined),
                              label: Text(tr(locale, 'Flag', 'அறிவி')),
                            ),
                          ),
                          if (widget.state.canDeletePin(pin.id)) ...[
                            const SizedBox(width: 8),
                            Expanded(
                              child: OutlinedButton.icon(
                                style: OutlinedButton.styleFrom(
                                  foregroundColor: p.openText,
                                  backgroundColor: p.openSoft,
                                  side: BorderSide(color: p.openBorder),
                                ),
                                onPressed: _busy ? null : () => _confirmDelete(pin),
                                icon: const Icon(Icons.delete_outline),
                                label: Text(tr(locale, 'Delete Pin', 'நீக்கு')),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
