import 'package:flutter/material.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/app_state.dart';
import '../../data/models.dart';
import '../../widgets/status_badge.dart';
import '../../widgets/ward_filter_control.dart';
import '../detail/pin_detail_screen.dart';

class ListScreen extends StatefulWidget {
  final AppState state;

  const ListScreen({super.key, required this.state});

  @override
  State<ListScreen> createState() => _ListScreenState();
}

class _ListScreenState extends State<ListScreen> {
  String _query = '';
  CategoryKey? _catFilter;

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final locale = widget.state.locale;
    final q = _query.trim().toLowerCase();

    final items = widget.state.visiblePins.where((pin) {
      if (_catFilter != null && pin.category != _catFilter) return false;
      if (q.isNotEmpty) {
        final hay = '${pin.id} ${pin.title} ${pin.area} ${pin.ward} ${pin.description}'.toLowerCase();
        if (!hay.contains(q)) return false;
      }
      return true;
    }).toList();

    return RefreshIndicator(
      onRefresh: widget.state.refreshPins,
      child: ListView(
        padding: const EdgeInsets.all(12),
        children: [
          WardFilterControl(
            selected: widget.state.wardFilter,
            locale: locale,
            onChanged: widget.state.setWardFilter,
          ),
          const SizedBox(height: 10),
          TextField(
            onChanged: (v) => setState(() => _query = v),
            decoration: InputDecoration(
              prefixIcon: const Icon(Icons.search),
              hintText: tr(locale, 'Search street, landmark, or ID', 'தெரு, அடையாளம் அல்லது எண்'),
            ),
          ),
          const SizedBox(height: 8),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                FilterChip(
                  label: Text(tr(locale, 'All', 'அனைத்தும்')),
                  selected: _catFilter == null,
                  onSelected: (_) => setState(() => _catFilter = null),
                ),
                const SizedBox(width: 6),
                ...CategoryKey.values.map(
                  (c) => Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: FilterChip(
                      label: Text(c.label(locale)),
                      selected: _catFilter == c,
                      onSelected: (_) => setState(() => _catFilter = _catFilter == c ? null : c),
                    ),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 10),
          if (items.isEmpty)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Text(
                  tr(locale, 'No matching issues found.', 'பொருந்தும் புகார்கள் இல்லை.'),
                  textAlign: TextAlign.center,
                  style: TextStyle(fontSize: 16, color: p.textMuted),
                ),
              ),
            )
          else
            ...items.map(
              (pin) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Card(
                  child: InkWell(
                    borderRadius: BorderRadius.circular(12),
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute<void>(
                        builder: (_) => PinDetailScreen(state: widget.state, pinId: pin.id),
                      ),
                    ),
                    child: Padding(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              Icon(pin.category.icon, size: 22, color: p.primary),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  pin.title,
                                  style: TextStyle(
                                    fontSize: 17,
                                    fontWeight: FontWeight.w700,
                                    color: p.text,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 6),
                          Text(
                            '${pin.ward} · ${pin.area} · ${pin.date}',
                            style: TextStyle(fontSize: 14, color: p.textMuted),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              StatusBadge(status: pin.status, locale: locale),
                              Text(
                                '${pin.votes} ${tr(locale, 'support', 'ஆதரவு')}',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: p.text,
                                ),
                              ),
                            ],
                          ),
                        ],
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
