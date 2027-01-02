import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/portal_handoff.dart';

class ContactsScreen extends StatelessWidget {
  final AppLocale locale;

  const ContactsScreen({super.key, required this.locale});

  @override
  Widget build(BuildContext context) {
    final p = context.palette;

    return Scaffold(
      appBar: AppBar(
        title: Text(
          tr(locale, 'Official Helplines & Portals', 'அதிகாரப்பூர்வ தொடர்புகள்'),
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(14),
        children: [
          Card(
            color: p.primarySoft,
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    tr(locale, 'Emergency & Quick Dial', 'அவசரம் & விரைவு அழைப்பு'),
                    style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700, color: p.primary),
                  ),
                  const SizedBox(height: 10),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      ElevatedButton.icon(
                        onPressed: () => launchUrl(Uri.parse('tel:1913')),
                        icon: const Icon(Icons.call),
                        label: const Text('GCC 1913'),
                      ),
                      ElevatedButton.icon(
                        onPressed: () => launchUrl(Uri.parse('tel:1916')),
                        icon: const Icon(Icons.call),
                        label: const Text('CMWSSB 1916'),
                      ),
                      ElevatedButton.icon(
                        onPressed: () => launchUrl(Uri.parse('tel:1100')),
                        icon: const Icon(Icons.call),
                        label: const Text('CM 1100'),
                      ),
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(backgroundColor: p.open),
                        onPressed: () => launchUrl(Uri.parse('tel:112')),
                        icon: const Icon(Icons.emergency),
                        label: const Text('ERSS 112'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          ...allOfficialPortals.map(
            (portal) => Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(14),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        portal.name(locale),
                        style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: p.text),
                      ),
                      const SizedBox(height: 4),
                      Text(portal.hint(locale), style: TextStyle(color: p.textMuted, fontSize: 14)),
                      const SizedBox(height: 10),
                      Wrap(
                        spacing: 8,
                        runSpacing: 8,
                        children: [
                          OutlinedButton.icon(
                            onPressed: () => launchUrl(
                              Uri.parse(portal.resolvedUrl(locale)),
                              mode: LaunchMode.externalApplication,
                            ),
                            icon: const Icon(Icons.open_in_new, size: 18),
                            label: Text(tr(locale, 'Open Portal', 'தளத்தைத் திற')),
                          ),
                          if (portal.helpline.isNotEmpty)
                            OutlinedButton.icon(
                              onPressed: () => launchUrl(
                                Uri.parse('tel:${portal.helpline.replaceAll(' ', '')}'),
                              ),
                              icon: const Icon(Icons.call_outlined, size: 18),
                              label: Text(portal.helpline),
                            ),
                        ],
                      ),
                    ],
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
