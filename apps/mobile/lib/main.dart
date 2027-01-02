import 'package:flutter/material.dart';
import 'core/locale.dart';
import 'core/theme.dart';
import 'data/app_state.dart';
import 'features/contacts/contacts_screen.dart';
import 'features/list/list_screen.dart';
import 'features/map/map_screen.dart';
import 'features/my_reports/my_reports_screen.dart';
import 'features/report/report_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final state = AppState();
  await state.init();
  runApp(PinOorApp(state: state));
}

class PinOorApp extends StatelessWidget {
  final AppState state;

  const PinOorApp({super.key, required this.state});

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: state,
      builder: (context, _) {
        return MaterialApp(
          title: 'PinOor',
          debugShowCheckedModeBanner: false,
          theme: buildCivicCalmTheme(),
          home: PinOorShell(state: state),
        );
      },
    );
  }
}

class PinOorShell extends StatefulWidget {
  final AppState state;

  const PinOorShell({super.key, required this.state});

  @override
  State<PinOorShell> createState() => _PinOorShellState();
}

class _PinOorShellState extends State<PinOorShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final state = widget.state;
    final locale = state.locale;
    final pendingCount = state.outbox.length;

    final syncText = switch (state.syncState) {
      SyncState.syncing => tr(locale, 'Syncing', 'ஒத்திசைப்பு'),
      SyncState.offline => tr(locale, 'Offline', 'இணையம் இல்லை'),
      SyncState.updated => tr(locale, 'Synced', 'புதுப்பிக்கப்பட்டது'),
      SyncState.idle => tr(locale, 'Ready', 'தயார்'),
    };

    final screens = [
      MapScreen(state: state),
      ListScreen(state: state),
      ReportScreen(
        state: state,
        onSubmitted: () => setState(() => _index = 3),
      ),
      MyReportsScreen(state: state),
    ];

    return Scaffold(
      appBar: AppBar(
        title: const Text(
          'PinOor',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: p.surfaceSoft,
                borderRadius: BorderRadius.circular(999),
                border: Border.all(color: p.border),
              ),
              child: Text(
                syncText,
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.textMuted),
              ),
            ),
          ),
          IconButton(
            tooltip: tr(locale, 'Contacts & Helplines', 'தொடர்புகள்'),
            icon: const Icon(Icons.phone_outlined),
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute<void>(
                builder: (_) => ContactsScreen(locale: locale),
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(right: 8),
            child: TextButton(
              style: TextButton.styleFrom(
                minimumSize: const Size(48, 44),
                backgroundColor: p.primarySoft,
                foregroundColor: p.primary,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(8),
                  side: BorderSide(color: p.primaryBorder),
                ),
              ),
              onPressed: () => state.setLocale(
                locale == AppLocale.en ? AppLocale.ta : AppLocale.en,
              ),
              child: Text(
                locale == AppLocale.en ? 'தமிழ்' : 'EN',
                style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14),
              ),
            ),
          ),
        ],
      ),
      body: IndexedStack(index: _index, children: screens),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          border: Border(top: BorderSide(color: p.border, width: 1)),
        ),
        child: NavigationBar(
          selectedIndex: _index,
          onDestinationSelected: (i) => setState(() => _index = i),
          destinations: [
            NavigationDestination(
              icon: const Icon(Icons.map_outlined),
              selectedIcon: const Icon(Icons.map),
              label: tr(locale, 'Map', 'வரைபடம்'),
            ),
            NavigationDestination(
              icon: const Icon(Icons.list_alt_outlined),
              selectedIcon: const Icon(Icons.list_alt),
              label: tr(locale, 'List', 'பட்டியல்'),
            ),
            NavigationDestination(
              icon: const Icon(Icons.add_circle_outline),
              selectedIcon: const Icon(Icons.add_circle),
              label: tr(locale, 'Report', 'புகார்'),
            ),
            NavigationDestination(
              icon: Badge(
                isLabelVisible: pendingCount > 0,
                label: Text('$pendingCount'),
                child: const Icon(Icons.inbox_outlined),
              ),
              selectedIcon: const Icon(Icons.inbox),
              label: tr(locale, 'My Reports', 'என் புகார்கள்'),
            ),
          ],
        ),
      ),
    );
  }
}
