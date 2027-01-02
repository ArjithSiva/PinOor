import 'package:flutter/material.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/app_state.dart';
import '../../widgets/status_badge.dart';
import '../detail/pin_detail_screen.dart';

class MyReportsScreen extends StatelessWidget {
  final AppState state;

  const MyReportsScreen({super.key, required this.state});

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final locale = state.locale;
    final myPins = state.pins.where((pin) => pin.reportedByMe || state.ownedPinIds.contains(pin.id)).toList();

    return RefreshIndicator(
      onRefresh: () async {
        await state.flushOutbox();
        await state.refreshPins();
      },
      child: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                tr(locale, 'My Reports', 'என் புகார்கள்'),
                style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, color: p.text),
              ),
              if (state.outbox.isNotEmpty)
                ElevatedButton.icon(
                  onPressed: state.flushOutbox,
                  icon: const Icon(Icons.sync),
                  label: Text(tr(locale, 'Sync now', 'ஒத்திசை')),
                ),
            ],
          ),
          const SizedBox(height: 12),
          if (state.outbox.isNotEmpty) ...[
            Text(
              tr(locale, 'Pending Sync (${state.outbox.length})', 'அனுப்ப காத்திருக்கிறது (${state.outbox.length})'),
              style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: p.progressText),
            ),
            const SizedBox(height: 8),
            ...state.outbox.map(
              (entry) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Card(
                  color: p.amberSoft,
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          entry.title,
                          style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: p.text),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${entry.category.label(locale)} · ${tr(locale, 'Pending Sync', 'அனுப்ப காத்திருக்கிறது')}',
                          style: TextStyle(fontSize: 14, color: p.progressText),
                        ),
                        if (entry.lastError != null) ...[
                          const SizedBox(height: 4),
                          Text(
                            entry.lastError!,
                            style: TextStyle(fontSize: 13, color: p.openText),
                          ),
                        ],
                        const SizedBox(height: 8),
                        OutlinedButton.icon(
                          style: OutlinedButton.styleFrom(
                            foregroundColor: p.openText,
                            backgroundColor: p.surface,
                            side: BorderSide(color: p.openBorder),
                          ),
                          onPressed: () => state.cancelOutboxEntry(entry.clientRequestId),
                          icon: const Icon(Icons.delete_outline, size: 18),
                          label: Text(tr(locale, 'Cancel & Remove', 'ரத்து செய்')),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],
          Text(
            tr(locale, 'Sent Reports (${myPins.length})', 'அனுப்பப்பட்ட புகார்கள் (${myPins.length})'),
            style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: p.text),
          ),
          const SizedBox(height: 8),
          if (myPins.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Text(
                  tr(locale, 'No sent reports from this device yet.', 'இந்தச் சாதனத்திலிருந்து புகார்கள் இல்லை.'),
                  style: TextStyle(color: p.textMuted),
                ),
              ),
            )
          else
            ...myPins.map(
              (pin) => Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Card(
                  child: ListTile(
                    contentPadding: const EdgeInsets.all(12),
                    title: Text(pin.title, style: const TextStyle(fontWeight: FontWeight.w700)),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Wrap(
                        spacing: 8,
                        runSpacing: 4,
                        crossAxisAlignment: WrapCrossAlignment.center,
                        children: [
                          StatusBadge(status: pin.status, locale: locale),
                          Text('${pin.id} · ${pin.ward}', style: TextStyle(color: p.textMuted, fontSize: 13)),
                        ],
                      ),
                    ),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute<void>(
                        builder: (_) => PinDetailScreen(state: state, pinId: pin.id),
                      ),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );
  }
}
