import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../../core/config.dart';
import '../../core/locale.dart';
import '../../core/theme.dart';
import '../../data/app_state.dart';
import '../../data/models.dart';
import '../../data/wards.dart';
import '../../widgets/status_badge.dart';
import '../../widgets/ward_filter_control.dart';
import '../detail/pin_detail_screen.dart';

class MapScreen extends StatefulWidget {
  final AppState state;

  const MapScreen({super.key, required this.state});

  @override
  State<MapScreen> createState() => _MapScreenState();
}

class _MapScreenState extends State<MapScreen> {
  final MapController _mapCtrl = MapController();

  void _fitWardBounds(WardFilterId filter) {
    final bounds = switch (filter) {
      WardFilterId.ward190 => ward190.bounds,
      WardFilterId.ward191 => ward191.bounds,
      WardFilterId.all => combinedWardBounds(),
    };
    _mapCtrl.fitCamera(
      CameraFit.bounds(bounds: bounds, padding: const EdgeInsets.all(28)),
    );
  }

  void _showPinPreview(Complaint pin) {
    final p = context.palette;
    final locale = widget.state.locale;
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: p.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (ctx) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  StatusBadge(status: pin.status, locale: locale),
                  Text(
                    '${pin.ward} · ${pin.votes} ${tr(locale, 'support', 'ஆதரவு')}',
                    style: TextStyle(fontSize: 14, color: p.textMuted, fontWeight: FontWeight.w600),
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                pin.title,
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.w700, color: p.text),
              ),
              const SizedBox(height: 4),
              Text(
                '${pin.category.label(locale)} · ${pin.area}',
                style: TextStyle(fontSize: 15, color: p.textMuted),
              ),
              if (pin.photoUrl != null && pin.photoUrl!.isNotEmpty) ...[
                const SizedBox(height: 10),
                ClipRRect(
                  borderRadius: BorderRadius.circular(8),
                  child: Image.network(
                    pin.photoUrl!,
                    height: 140,
                    width: double.infinity,
                    fit: BoxFit.cover,
                    errorBuilder: (_, _, _) => const SizedBox.shrink(),
                  ),
                ),
              ],
              const SizedBox(height: 12),
              ElevatedButton(
                onPressed: () {
                  Navigator.pop(ctx);
                  Navigator.push(
                    context,
                    MaterialPageRoute<void>(
                      builder: (_) => PinDetailScreen(state: widget.state, pinId: pin.id),
                    ),
                  );
                },
                child: Text(tr(locale, 'View Details', 'விவரம் பார்க்க')),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Color _pinColor(PinOorPalette p, StatusKey s) {
    return switch (s) {
      StatusKey.open || StatusKey.reopened || StatusKey.underAppeal => p.open,
      StatusKey.inProgress => p.progress,
      StatusKey.awaitingConfirmation || StatusKey.confirmed => p.confirm,
      StatusKey.rejected => p.rejected,
    };
  }

  @override
  Widget build(BuildContext context) {
    final p = context.palette;
    final locale = widget.state.locale;
    final filter = widget.state.wardFilter;
    final pins = widget.state.visiblePins;
    final w190Active = filter == WardFilterId.all || filter == WardFilterId.ward190;
    final w191Active = filter == WardFilterId.all || filter == WardFilterId.ward191;

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 10, 12, 8),
          child: WardFilterControl(
            selected: filter,
            locale: locale,
            onChanged: (next) async {
              await widget.state.setWardFilter(next);
              _fitWardBounds(next);
            },
          ),
        ),
        Expanded(
          child: FlutterMap(
            mapController: _mapCtrl,
            options: MapOptions(
              initialCenter: const LatLng(12.934, 80.210),
              initialZoom: 13.2,
              minZoom: 11.5,
              maxZoom: 19,
            ),
            children: [
              TileLayer(
                urlTemplate: AppConfig.osmTileUrl,
                userAgentPackageName: 'in.pinoor.app',
                maxZoom: 19,
              ),
              PolygonLayer(
                polygons: [
                  Polygon(
                    points: ward190.polygon,
                    color: p.primary.withValues(alpha: w190Active ? 0.08 : 0.02),
                    borderColor: p.primary,
                    borderStrokeWidth: w190Active ? 2.5 : 1.2,
                  ),
                  Polygon(
                    points: ward191.polygon,
                    color: p.amber.withValues(alpha: w191Active ? 0.14 : 0.03),
                    borderColor: p.progress,
                    borderStrokeWidth: w191Active ? 2.5 : 1.2,
                  ),
                ],
              ),
              MarkerLayer(
                markers: [
                  Marker(
                    point: const LatLng(12.954, 80.210),
                    width: 96,
                    height: 28,
                    child: Container(
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: p.surface,
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: p.primary),
                      ),
                      child: Text(
                        tr(locale, 'Ward 190', 'வார்டு 190'),
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.primary),
                      ),
                    ),
                  ),
                  Marker(
                    point: const LatLng(12.916, 80.210),
                    width: 96,
                    height: 28,
                    child: Container(
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: p.surface,
                        borderRadius: BorderRadius.circular(999),
                        border: Border.all(color: p.progress),
                      ),
                      child: Text(
                        tr(locale, 'Ward 191', 'வார்டு 191'),
                        style: TextStyle(fontSize: 12, fontWeight: FontWeight.w700, color: p.progressText),
                      ),
                    ),
                  ),
                  ...pins.map(
                    (pin) => Marker(
                      point: LatLng(pin.lat, pin.lng),
                      width: 48,
                      height: 48,
                      child: GestureDetector(
                        onTap: () => _showPinPreview(pin),
                        child: Center(
                          child: Container(
                            width: 36,
                            height: 36,
                            decoration: BoxDecoration(
                              color: p.surface,
                              shape: BoxShape.circle,
                              border: Border.all(color: _pinColor(p, pin.status), width: 3),
                            ),
                            child: Icon(pin.category.icon, size: 18, color: p.text),
                          ),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              RichAttributionWidget(
                attributions: [
                  TextSourceAttribution('OpenStreetMap contributors'),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}
