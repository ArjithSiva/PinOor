import 'package:flutter_test/flutter_test.dart';
import 'package:pinoor_mobile/data/models.dart';
import 'package:pinoor_mobile/data/portal_handoff.dart';
import 'package:pinoor_mobile/data/wards.dart';

void main() {
  group('Ward 190 & 191 boundary detection', () {
    test('detects point inside Ward 190 (Pallikaranai)', () {
      final ward = detectWardFromCoords(12.9425, 80.2088);
      expect(ward, isNotNull);
      expect(ward!.id, 'ward-190');
    });

    test('detects point inside Ward 191 (Jalladianpet)', () {
      final ward = detectWardFromCoords(12.9222, 80.2102);
      expect(ward, isNotNull);
      expect(ward!.id, 'ward-191');
    });

    test('returns null for point outside both wards', () {
      final ward = detectWardFromCoords(13.0827, 80.2707); // Central Chennai
      expect(ward, isNull);
    });
  });

  group('Portal handoff routing & packet formatting', () {
    test('routes water issues to CMWSSB', () {
      final portals = getRecommendedPortals(CategoryKey.water);
      expect(portals.any((p) => p.id == OfficialPortalKey.cmwssb), isTrue);
    });

    test('routes power issues to TNPDCL', () {
      final portals = getRecommendedPortals(CategoryKey.power);
      expect(portals.any((p) => p.id == OfficialPortalKey.tnpdcl), isTrue);
    });

    test('formats complaint packet with GPS, Google Maps link, and Ward', () {
      const sample = Complaint(
        id: 'PIN-TEST1',
        title: 'Broken road slab',
        category: CategoryKey.pothole,
        department: 'Roads',
        status: StatusKey.open,
        lat: 12.9425,
        lng: 80.2088,
        zone: 'Zone 14 (Perungudi)',
        wardId: 'ward-190',
        ward: 'Ward 190',
        area: 'Pallikaranai',
        date: '2027-01-02',
        votes: 3,
        overdue: false,
        safetyHazard: false,
        locationUnverified: false,
        hasUpvoted: false,
        reportedByMe: true,
        captureMeta: 'No photo',
        description: 'Near bus stop',
      );
      final packet = buildComplaintPacket(sample);
      expect(packet, contains('Ward 190'));
      expect(packet, contains('Broken road slab'));
      expect(packet, contains('12.94250, 80.20880'));
      expect(packet, contains('https://maps.google.com/?q=12.94250,80.20880'));
    });
  });

  group('OutboxEntry serialization', () {
    test('round-trips SQLite map cleanly', () {
      const entry = OutboxEntry(
        clientRequestId: 'req-abc-123',
        deleteToken: 'deadbeef',
        title: 'Streetlight out',
        category: CategoryKey.streetlight,
        description: 'Dark corner',
        lat: 12.9222,
        lng: 80.2102,
        accuracyMeters: 12.5,
        locationUnverified: false,
        localPhotoPath: '/tmp/photo.jpg',
        status: 'pending',
        attempts: 1,
        createdAt: '2027-01-02T10:00:00Z',
      );
      final restored = OutboxEntry.fromMap(entry.toMap());
      expect(restored.clientRequestId, entry.clientRequestId);
      expect(restored.deleteToken, entry.deleteToken);
      expect(restored.category, CategoryKey.streetlight);
      expect(restored.locationUnverified, isFalse);
      expect(restored.localPhotoPath, '/tmp/photo.jpg');
    });
  });
}
