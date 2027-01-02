import 'dart:async';
import 'dart:io';
import 'package:connectivity_plus/connectivity_plus.dart';
import 'package:dio/dio.dart';
import 'api_client.dart';
import 'local_db.dart';
import 'models.dart';
import 'secure_store.dart';

class SyncFlushResult {
  final List<Complaint> confirmed;
  final List<OutboxEntry> remaining;

  const SyncFlushResult({
    required this.confirmed,
    required this.remaining,
  });
}

/// Concurrency-locked offline-first outbox sync service.
class OutboxSyncService {
  final LocalDb _db;
  final ApiClient _api;
  final SecureStore _secure;
  final Connectivity _connectivity;
  bool _isFlushing = false;
  StreamSubscription<List<ConnectivityResult>>? _connSub;

  OutboxSyncService({
    required this._db,
    required this._api,
    required this._secure,
    Connectivity? connectivity,
  }) : _connectivity = connectivity ?? Connectivity();

  void startListening(void Function() onOnline) {
    _connSub?.cancel();
    _connSub = _connectivity.onConnectivityChanged.listen((results) {
      final hasNetwork = results.any((r) => r != ConnectivityResult.none);
      if (hasNetwork) onOnline();
    });
  }

  void dispose() {
    _connSub?.cancel();
  }

  Future<SyncFlushResult> flushPending() async {
    if (_isFlushing) {
      final remaining = await _db.listOutboxEntries();
      return SyncFlushResult(confirmed: const [], remaining: remaining);
    }
    _isFlushing = true;
    final confirmed = <Complaint>[];
    try {
      final deviceId = await _secure.getOrCreateDeviceId();
      final entries = await _db.listOutboxEntries();

      for (final entry in entries) {
        // Non-retryable validation errors (409 duplicate / 422 outside ward) stay paused
        // so the user can review/edit or remove them without infinite retry loops.
        if (entry.status == 'needs_action') continue;

        final sending = OutboxEntry(
          clientRequestId: entry.clientRequestId,
          deleteToken: entry.deleteToken,
          title: entry.title,
          category: entry.category,
          description: entry.description,
          lat: entry.lat,
          lng: entry.lng,
          accuracyMeters: entry.accuracyMeters,
          locationUnverified: entry.locationUnverified,
          localPhotoPath: entry.localPhotoPath,
          status: 'sending',
          attempts: entry.attempts + 1,
          createdAt: entry.createdAt,
        );
        await _db.upsertOutboxEntry(sending);

        try {
          String? photoUrl;
          String? photoPublicId;
          if (entry.localPhotoPath != null && entry.localPhotoPath!.isNotEmpty) {
            final file = File(entry.localPhotoPath!);
            if (await file.exists()) {
              final uploaded = await _api.uploadPhotoFile(file, mimeType: 'image/jpeg');
              photoUrl = uploaded.photoUrl;
              photoPublicId = uploaded.photoPublicId;
            }
          }

          final created = await _api.createComplaint(
            clientRequestId: entry.clientRequestId,
            deleteToken: entry.deleteToken,
            title: entry.title,
            category: entry.category,
            description: entry.description,
            lat: entry.lat,
            lng: entry.lng,
            accuracyMeters: entry.accuracyMeters,
            locationUnverified: entry.locationUnverified,
            deviceId: deviceId,
            photoUrl: photoUrl,
            photoPublicId: photoPublicId,
          );

          final tokenToStore = created.deleteToken ?? entry.deleteToken;
          await _secure.saveDeleteToken(created.item.id, tokenToStore);
          await _db.deleteOutboxEntry(entry.clientRequestId);
          confirmed.add(created.item);
        } catch (err) {
          final statusCode = err is DioException ? err.response?.statusCode : null;
          final isNonRetryable = statusCode == 409 || statusCode == 422;
          final friendlyError = statusCode == 409
              ? 'Similar report already exists nearby (duplicate). Review or remove.'
              : statusCode == 422
                  ? 'Location is outside Ward 190 & 191 boundary. Remove and re-pin.'
                  : _api.extractErrorMessage(err);
          await _db.upsertOutboxEntry(
            OutboxEntry(
              clientRequestId: entry.clientRequestId,
              deleteToken: entry.deleteToken,
              title: entry.title,
              category: entry.category,
              description: entry.description,
              lat: entry.lat,
              lng: entry.lng,
              accuracyMeters: entry.accuracyMeters,
              locationUnverified: entry.locationUnverified,
              localPhotoPath: entry.localPhotoPath,
              status: isNonRetryable ? 'needs_action' : 'failed',
              attempts: sending.attempts,
              lastError: friendlyError,
              createdAt: entry.createdAt,
            ),
          );
        }
      }

      final remaining = await _db.listOutboxEntries();
      return SyncFlushResult(confirmed: confirmed, remaining: remaining);
    } finally {
      _isFlushing = false;
    }
  }
}
