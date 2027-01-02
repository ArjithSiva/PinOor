import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:uuid/uuid.dart';
import '../core/locale.dart';
import 'api_client.dart';
import 'local_db.dart';
import 'models.dart';
import 'outbox_sync_service.dart';
import 'secure_store.dart';
import 'wards.dart';

enum SyncState { idle, syncing, updated, offline }

class AppState extends ChangeNotifier {
  static const String _localePrefKey = 'pinoor.locale';
  static const String _wardPrefKey = 'pinoor.ward_filter';

  final ApiClient api;
  final LocalDb db;
  final SecureStore secure;
  late final OutboxSyncService syncService;
  final Uuid _uuid = const Uuid();

  AppLocale locale = AppLocale.en;
  WardFilterId wardFilter = WardFilterId.all;
  List<Complaint> pins = [];
  List<OutboxEntry> outbox = [];
  Set<String> ownedPinIds = {};
  SyncState syncState = SyncState.idle;
  String deviceId = '';
  String? lastError;

  AppState({
    ApiClient? api,
    LocalDb? db,
    SecureStore? secure,
  })  : api = api ?? ApiClient(),
        db = db ?? LocalDb(),
        secure = secure ?? SecureStore() {
    syncService = OutboxSyncService(db: this.db, api: this.api, secure: this.secure);
  }

  Future<void> init() async {
    final prefs = await SharedPreferences.getInstance();
    locale = prefs.getString(_localePrefKey) == 'ta' ? AppLocale.ta : AppLocale.en;
    final savedWard = prefs.getString(_wardPrefKey);
    wardFilter = switch (savedWard) {
      'ward-190' => WardFilterId.ward190,
      'ward-191' => WardFilterId.ward191,
      _ => WardFilterId.all,
    };

    deviceId = await secure.getOrCreateDeviceId();
    ownedPinIds = await secure.listOwnedPinIds();
    pins = await db.getCachedServerPins();
    outbox = await db.listOutboxEntries();
    notifyListeners();

    syncService.startListening(() {
      refreshPins();
      flushOutbox();
    });

    await refreshPins();
    if (outbox.isNotEmpty) {
      await flushOutbox();
    }
  }

  @override
  void dispose() {
    syncService.dispose();
    super.dispose();
  }

  String t(String en, String ta) => tr(locale, en, ta);

  Future<void> setLocale(AppLocale next) async {
    if (locale == next) return;
    locale = next;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_localePrefKey, next == AppLocale.ta ? 'ta' : 'en');
  }

  Future<void> setWardFilter(WardFilterId next) async {
    if (wardFilter == next) return;
    wardFilter = next;
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    final wire = switch (next) {
      WardFilterId.ward190 => 'ward-190',
      WardFilterId.ward191 => 'ward-191',
      WardFilterId.all => 'all',
    };
    await prefs.setString(_wardPrefKey, wire);
  }

  List<Complaint> get visiblePins {
    return pins.where((p) {
      if (p.status == StatusKey.rejected) return false;
      if (wardFilter == WardFilterId.ward190 && p.wardId != 'ward-190') return false;
      if (wardFilter == WardFilterId.ward191 && p.wardId != 'ward-191') return false;
      return true;
    }).toList();
  }

  bool canDeletePin(String id) {
    return ownedPinIds.contains(id) || outbox.any((o) => o.clientRequestId == id);
  }

  Future<void> refreshPins() async {
    syncState = SyncState.syncing;
    lastError = null;
    notifyListeners();
    try {
      final fetched = await api.fetchComplaints(deviceId: deviceId);
      pins = fetched;
      await db.cacheServerPins(fetched);
      syncState = SyncState.updated;
    } catch (err) {
      syncState = SyncState.offline;
      lastError = api.extractErrorMessage(err);
    }
    notifyListeners();
  }

  Future<OutboxEntry> submitReport({
    required String title,
    required CategoryKey category,
    required String description,
    required double lat,
    required double lng,
    double? accuracyMeters,
    required bool locationUnverified,
    String? localPhotoPath,
  }) async {
    final entry = OutboxEntry(
      clientRequestId: 'req-${_uuid.v4()}',
      deleteToken: secure.generateDeleteToken(),
      title: title.trim(),
      category: category,
      description: description.trim(),
      lat: lat,
      lng: lng,
      accuracyMeters: accuracyMeters,
      locationUnverified: locationUnverified,
      localPhotoPath: localPhotoPath,
      status: 'pending',
      attempts: 0,
      createdAt: DateTime.now().toIso8601String(),
    );
    await db.upsertOutboxEntry(entry);
    outbox = await db.listOutboxEntries();
    notifyListeners();

    await flushOutbox();
    return entry;
  }

  Future<void> flushOutbox() async {
    final res = await syncService.flushPending();
    outbox = res.remaining;
    ownedPinIds = await secure.listOwnedPinIds();
    if (res.confirmed.isNotEmpty) {
      final map = {for (final p in pins) p.id: p};
      for (final c in res.confirmed) {
        map[c.id] = c;
      }
      pins = map.values.toList();
      await db.cacheServerPins(pins);
      syncState = SyncState.updated;
    }
    notifyListeners();
  }

  Future<void> cancelOutboxEntry(String clientRequestId) async {
    await db.deleteOutboxEntry(clientRequestId);
    outbox = await db.listOutboxEntries();
    notifyListeners();
  }

  Future<String?> supportPin(String id) async {
    try {
      final updated = await api.toggleUpvote(id, deviceId);
      pins = pins.map((p) => p.id == id ? updated : p).toList();
      await db.cacheServerPins(pins);
      notifyListeners();
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }

  Future<String?> confirmFixed(String id) async {
    try {
      final updated = await api.confirmFixed(id, deviceId);
      pins = pins.map((p) => p.id == id ? updated : p).toList();
      await db.cacheServerPins(pins);
      notifyListeners();
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }

  Future<String?> appealPin(String id, String reason) async {
    try {
      final updated = await api.appealPin(id, deviceId, reason);
      pins = pins.map((p) => p.id == id ? updated : p).toList();
      await db.cacheServerPins(pins);
      notifyListeners();
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }

  Future<String?> flagPin(String id, String reason) async {
    try {
      await api.flagPin(id, deviceId, reason);
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }

  Future<String?> saveOfficialRef({
    required String id,
    required OfficialPortalKey portal,
    required String referenceId,
  }) async {
    final token = await secure.getDeleteToken(id);
    if (token == null) {
      return t('Only the report owner can save the official ticket.', 'உரிமையாளர் மட்டுமே புகார் எண்ணை சேமிக்க முடியும்.');
    }
    try {
      final updated = await api.updateOfficialRef(
        id: id,
        portal: portal,
        referenceId: referenceId.trim(),
        deleteToken: token,
      );
      pins = pins.map((p) => p.id == id ? updated : p).toList();
      await db.cacheServerPins(pins);
      notifyListeners();
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }

  Future<String?> deletePin(String id) async {
    final outboxMatch = outbox.where((o) => o.clientRequestId == id).toList();
    if (outboxMatch.isNotEmpty) {
      await cancelOutboxEntry(id);
      return null;
    }
    final token = await secure.getDeleteToken(id);
    if (token == null) {
      return t('Delete token not found on this device.', 'நீக்கும் அனுமதி இந்தச் சாதனத்தில் இல்லை.');
    }
    try {
      await api.deleteComplaint(id: id, deleteToken: token);
      await secure.removeDeleteToken(id);
      await db.removeCachedServerPin(id);
      ownedPinIds = await secure.listOwnedPinIds();
      pins = pins.where((p) => p.id != id).toList();
      notifyListeners();
      return null;
    } catch (err) {
      return api.extractErrorMessage(err);
    }
  }
}
