import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';

enum WardFilterId { all, ward190, ward191 }

class WardBoundary {
  final String id;
  final String ward;
  final String area;
  final String areaTa;
  final String zone;
  final LatLng center;
  final List<LatLng> polygon;

  const WardBoundary({
    required this.id,
    required this.ward,
    required this.area,
    required this.areaTa,
    required this.zone,
    required this.center,
    required this.polygon,
  });

  LatLngBounds get bounds => LatLngBounds.fromPoints(polygon);
}

/// Exact port of Ward 190 & Ward 191 boundary polygons from
/// apps/web/src/data/southChennaiWards.ts (approximate POC boundaries).
const WardBoundary ward190 = WardBoundary(
  id: 'ward-190',
  ward: 'Ward 190',
  area: 'Pallikaranai',
  areaTa: 'பள்ளிக்கரணை',
  zone: 'Zone 14 (Perungudi)',
  center: LatLng(12.9425, 80.2088),
  polygon: [
    LatLng(12.958, 80.197),
    LatLng(12.958, 80.223),
    LatLng(12.934, 80.226),
    LatLng(12.934, 80.197),
    LatLng(12.958, 80.197),
  ],
);

const WardBoundary ward191 = WardBoundary(
  id: 'ward-191',
  ward: 'Ward 191',
  area: 'Jalladianpet / Pallikaranai',
  areaTa: 'ஜல்லடியன்பேட்டை / பள்ளிக்கரணை',
  zone: 'Zone 14 (Perungudi)',
  center: LatLng(12.9222, 80.2102),
  polygon: [
    LatLng(12.934, 80.196),
    LatLng(12.934, 80.226),
    LatLng(12.912, 80.226),
    LatLng(12.912, 80.196),
    LatLng(12.934, 80.196),
  ],
);

const List<WardBoundary> allowedWards = [ward190, ward191];

LatLngBounds combinedWardBounds() {
  return LatLngBounds.fromPoints([
    ...ward190.polygon,
    ...ward191.polygon,
  ]);
}

/// Ray-casting point-in-polygon check matching apps/web & apps/api.
bool pointInPolygon(double lat, double lng, List<LatLng> ring) {
  var inside = false;
  for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    final xi = ring[i].longitude;
    final yi = ring[i].latitude;
    final xj = ring[j].longitude;
    final yj = ring[j].latitude;
    final denom = (yj - yi) == 0 ? 1e-12 : (yj - yi);
    final intersect = ((yi > lat) != (yj > lat)) &&
        (lng < (xj - xi) * (lat - yi) / denom + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

WardBoundary? detectWardFromCoords(double lat, double lng) {
  for (final w in allowedWards) {
    if (pointInPolygon(lat, lng, w.polygon)) return w;
  }
  return null;
}
