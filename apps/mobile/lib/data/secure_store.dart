import 'dart:math';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:uuid/uuid.dart';

/// Stores device identity and per-pin deleteTokens in Android Keystore / iOS Keychain.
class SecureStore {
  static const String _deviceIdKey = 'pinoor.device_id.v1';
  static const String _deleteTokenPrefix = 'pinoor.del_token.';
  final FlutterSecureStorage _storage;
  final Uuid _uuid = const Uuid();

  SecureStore({FlutterSecureStorage? storage})
      : _storage = storage ?? const FlutterSecureStorage();

  Future<String> getOrCreateDeviceId() async {
    final existing = await _storage.read(key: _deviceIdKey);
    if (existing != null && existing.length >= 8) {
      return existing;
    }
    final generated = 'mob-${_uuid.v4()}';
    await _storage.write(key: _deviceIdKey, value: generated);
    return generated;
  }

  String generateDeleteToken() {
    final rng = Random.secure();
    final bytes = List<int>.generate(32, (_) => rng.nextInt(256));
    return bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join();
  }

  Future<void> saveDeleteToken(String pinId, String token) async {
    await _storage.write(key: '$_deleteTokenPrefix$pinId', value: token);
  }

  Future<String?> getDeleteToken(String pinId) {
    return _storage.read(key: '$_deleteTokenPrefix$pinId');
  }

  Future<void> removeDeleteToken(String pinId) {
    return _storage.delete(key: '$_deleteTokenPrefix$pinId');
  }

  Future<Set<String>> listOwnedPinIds() async {
    final all = await _storage.readAll();
    final ids = <String>{};
    for (final key in all.keys) {
      if (key.startsWith(_deleteTokenPrefix)) {
        ids.add(key.substring(_deleteTokenPrefix.length));
      }
    }
    return ids;
  }
}
