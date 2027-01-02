import 'dart:io';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:path_provider/path_provider.dart';
import 'package:share_plus/share_plus.dart';
import 'package:url_launcher/url_launcher.dart';
import '../core/locale.dart';
import '../core/theme.dart';
import '../data/app_state.dart';
import '../data/models.dart';
import '../data/portal_handoff.dart';

class PortalHandoffSheet extends StatefulWidget {
  final AppState state;
  final Complaint pin;
  final bool canEditRef;

  const PortalHandoffSheet({
    super.key,
    required this.state,
    required this.pin,
    required this.canEditRef,
  });

  @override
  State<PortalHandoffSheet> createState() => _PortalHandoffSheetState();
}

class _PortalHandoffSheetState extends State<PortalHandoffSheet> {
  late OfficialPortalKey _selectedPortal;
  late final TextEditingController _refCtrl;
  bool _savingRef = false;
  bool _sharing = false;

  @override
  void initState() {
    super.initState();
    final recommended = getRecommendedPortals(widget.pin.category);
    _selectedPortal = widget.pin.officialRef?.portal ?? recommended.first.id;
    _refCtrl = TextEditingController(text: widget.pin.officialRef?.referenceId ?? '');
  }

  @override
  void dispose() {
    _refCtrl.dispose();
    super.dispose();
  }

  void _toast(String msg) {
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(msg)));
  }

  Future<void> _copyAndOpen(PortalInfo portal, String packet) async {
    await Clipboard.setData(ClipboardData(text: packet));
    _toast(widget.state.t(
      'Copied complaint details. Paste into ${portal.nameEn}.',
      'விவரம் நகலெடுக்கப்பட்டது. ${portal.nameTa} தளத்தில் ஒட்டவும்.',
    ));
    final uri = Uri.parse(portal.resolvedUrl(widget.state.locale));
    await launchUrl(uri, mode: LaunchMode.externalApplication);
  }

  Future<void> _shareWithPhoto(String packet) async {
    setState(() => _sharing = true);
    try {
      final photoUrl = widget.pin.photoUrl;
      if (photoUrl != null && photoUrl.startsWith('https://')) {
        final dir = await getTemporaryDirectory();
        final filePath = '${dir.path}/pinoor-${widget.pin.id}.jpg';
        await Dio().download(photoUrl, filePath);
        final file = File(filePath);
        if (await file.exists()) {
          await SharePlus.instance.share(
            ShareParams(
              text: packet,
              subject: 'PinOor — ${widget.pin.title}',
              files: [XFile(file.path)],
            ),
          );
          return;
        }
      }
      await SharePlus.instance.share(
        ShareParams(
          text: packet,
          subject: 'PinOor — ${widget.pin.title}',
        ),
      );
    } catch (_) {
      await Clipboard.setData(ClipboardData(text: packet));
      _toast(widget.state.t('Complaint packet copied.', 'புகார் விவரம் நகலெடுக்கப்பட்டது.'));
    } finally {
      if (mounted) setState(() => _sharing = false);
    }
  }

  Future<void> _saveTicket() async {
    final ref = _refCtrl.text.trim();
    if (ref.length < 3) {
      _toast(widget.state.t('Enter a valid ticket number.', 'சரியான புகார் எண்ணை உள்ளிடவும்.'));
      return;
    }
    setState(() => _savingRef = true);
    final err = await widget.state.saveOfficialRef(
      id: widget.pin.id,
      portal: _selectedPortal,
      referenceId: ref,
    );
    if (mounted) setState(() => _savingRef = false);
    if (err != null) {
      _toast(err);
    } else {
      _toast(widget.state.t('Official ticket saved.', 'அரசு புகார் எண் சேமிக்கப்பட்டது.'));
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final locale = widget.state.locale;
    final recommended = getRecommendedPortals(widget.pin.category);
    final packet = buildComplaintPacket(widget.pin);
    final waUri = Uri.parse(buildGccWhatsAppUrl(packet));

    return SafeArea(
      child: SingleChildScrollView(
        padding: EdgeInsets.fromLTRB(
          16,
          16,
          16,
          16 + MediaQuery.viewInsetsOf(context).bottom,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              tr(locale, 'Official Portal Handoff', 'அதிகாரப்பூர்வ தளத்தில் புகார் அளி'),
              style: TextStyle(fontSize: 22, fontWeight: FontWeight.w700, color: p.text),
            ),
            const SizedBox(height: 6),
            Text(
              tr(
                locale,
                'Government portals require OTP/CAPTCHA. Use 1 tap below to send your pre-filled report with zero re-typing.',
                'அரசு தளங்களில் OTP/CAPTCHA தேவை. மீண்டும் தட்டச்சு செய்யாமல் கீழே ஒரு தட்டில் அனுப்பவும்.',
              ),
              style: TextStyle(fontSize: 15, color: p.textMuted),
            ),
            const SizedBox(height: 14),
            ElevatedButton.icon(
              onPressed: () => launchUrl(waUri, mode: LaunchMode.externalApplication),
              icon: const Icon(Icons.chat_outlined),
              label: Text(tr(locale, 'Send on GCC WhatsApp (94450 61913)', 'GCC வாட்ஸ்அப்பில் அனுப்பு')),
            ),
            const SizedBox(height: 10),
            ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: p.amber,
                foregroundColor: p.text,
              ),
              onPressed: () => _copyAndOpen(recommended.first, packet),
              icon: const Icon(Icons.open_in_new),
              label: Text(
                tr(
                  locale,
                  'Copy & Open ${recommended.first.nameEn}',
                  'நகலெடுத்து திற (${recommended.first.nameTa})',
                ),
              ),
            ),
            const SizedBox(height: 10),
            OutlinedButton.icon(
              onPressed: _sharing ? null : () => _shareWithPhoto(packet),
              icon: const Icon(Icons.share_outlined),
              label: Text(
                _sharing
                    ? tr(locale, 'Preparing...', 'தயாராகிறது...')
                    : tr(locale, 'Share Photo + Details', 'புகைப்படத்துடன் பகிர்'),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => launchUrl(Uri.parse('tel:1100')),
                    icon: const Icon(Icons.call_outlined),
                    label: Text(tr(locale, 'Call 1100', 'அழை 1100')),
                  ),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: OutlinedButton.icon(
                    onPressed: () => launchUrl(Uri.parse('tel:112')),
                    icon: const Icon(Icons.emergency_outlined),
                    label: Text(tr(locale, 'Call 112', 'அவசரம் 112')),
                  ),
                ),
              ],
            ),
            if (widget.canEditRef) ...[
              const SizedBox(height: 16),
              Container(
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: p.surfaceSoft,
                  borderRadius: BorderRadius.circular(12),
                  border: Border.all(color: p.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      tr(locale, 'Record Official Ticket #', 'அரசு புகார் எண்ணை சேமிக்கவும்'),
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700, color: p.text),
                    ),
                    const SizedBox(height: 10),
                    DropdownButtonFormField<OfficialPortalKey>(
                      initialValue: _selectedPortal,
                      decoration: InputDecoration(
                        labelText: tr(locale, 'Portal', 'தளம்'),
                      ),
                      items: OfficialPortalKey.values
                          .map((k) => DropdownMenuItem(
                                value: k,
                                child: Text(k.label(locale)),
                              ))
                          .toList(),
                      onChanged: (val) {
                        if (val != null) setState(() => _selectedPortal = val);
                      },
                    ),
                    const SizedBox(height: 10),
                    TextField(
                      controller: _refCtrl,
                      decoration: InputDecoration(
                        labelText: tr(locale, 'Ticket / Docket #', 'புகார் எண்'),
                        hintText: 'GCC-2026-4812',
                      ),
                    ),
                    const SizedBox(height: 10),
                    ElevatedButton.icon(
                      onPressed: _savingRef ? null : _saveTicket,
                      icon: const Icon(Icons.check),
                      label: Text(_savingRef
                          ? tr(locale, 'Saving...', 'சேமிக்கிறது...')
                          : tr(locale, 'Save Ticket', 'சேமி')),
                    ),
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
