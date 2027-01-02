import 'package:flutter/material.dart';
import '../core/locale.dart';
import '../core/theme.dart';
import '../data/wards.dart';

class WardFilterControl extends StatelessWidget {
  final WardFilterId selected;
  final AppLocale locale;
  final ValueChanged<WardFilterId> onChanged;

  const WardFilterControl({
    super.key,
    required this.selected,
    required this.locale,
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final options = <(WardFilterId, String)>[
      (WardFilterId.all, tr(locale, 'All (190 & 191)', 'அனைத்தும்')),
      (WardFilterId.ward190, tr(locale, 'Ward 190', 'வார்டு 190')),
      (WardFilterId.ward191, tr(locale, 'Ward 191', 'வார்டு 191')),
    ];

    return Container(
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: p.surfaceSoft,
        borderRadius: BorderRadius.circular(10),
        border: Border.all(color: p.borderStrong, width: 1),
      ),
      child: Row(
        children: options.map((opt) {
          final active = selected == opt.$1;
          return Expanded(
            child: InkWell(
              borderRadius: BorderRadius.circular(8),
              onTap: () => onChanged(opt.$1),
              child: Container(
                constraints: const BoxConstraints(minHeight: 44),
                alignment: Alignment.center,
                padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 8),
                decoration: BoxDecoration(
                  color: active ? p.primary : Colors.transparent,
                  borderRadius: BorderRadius.circular(8),
                ),
                child: Text(
                  opt.$2,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w700,
                    color: active ? Colors.white : p.text,
                  ),
                ),
              ),
            ),
          );
        }).toList(),
      ),
    );
  }
}
