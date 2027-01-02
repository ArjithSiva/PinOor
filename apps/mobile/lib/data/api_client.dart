import 'dart:io';
import 'package:dio/dio.dart';
import '../core/config.dart';
import 'models.dart';

class UploadedPhotoResult {
  final String photoUrl;
  final String? photoPublicId;
  final int bytes;

  const UploadedPhotoResult({
    required this.photoUrl,
    this.photoPublicId,
    required this.bytes,
  });
}

class CreatePinResponse {
  final Complaint item;
  final String? deleteToken;
  final bool idempotent;

  const CreatePinResponse({
    required this.item,
    this.deleteToken,
    this.idempotent = false,
  });
}

class ApiClient {
  final Dio _dio;

  ApiClient({String? baseUrl, Dio? dio})
      : _dio = dio ??
            Dio(
              BaseOptions(
                baseUrl: (baseUrl ?? AppConfig.apiBaseUrl).replaceAll(RegExp(r'/$'), ''),
                connectTimeout: const Duration(seconds: 12),
                receiveTimeout: const Duration(seconds: 20),
                sendTimeout: const Duration(seconds: 25),
                headers: const {
                  'User-Agent': AppConfig.userAgent,
                  'Accept': 'application/json',
                },
              ),
            );

  Future<List<Complaint>> fetchComplaints({
    String? deviceId,
    String? wardId,
    bool archiveOnly = false,
    int limit = 100,
  }) async {
    final query = <String, dynamic>{
      'limit': limit.clamp(1, 100),
      if (deviceId != null && deviceId.isNotEmpty) 'deviceId': deviceId,
      if (wardId != null && wardId != 'all') 'wardId': wardId,
      if (archiveOnly) 'archiveOnly': 'true',
    };
    final res = await _dio.get<Map<String, dynamic>>(
      '/api/complaints',
      queryParameters: query,
    );
    final items = res.data?['items'];
    if (items is! List) return [];
    return items
        .whereType<Map<String, dynamic>>()
        .map(Complaint.fromJson)
        .toList();
  }

  Future<Complaint> fetchComplaintById(String id, {String? deviceId}) async {
    final res = await _dio.get<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}',
      queryParameters: deviceId != null ? {'deviceId': deviceId} : null,
    );
    final item = res.data?['item'] as Map<String, dynamic>?;
    if (item == null) {
      throw Exception('Complaint not found');
    }
    return Complaint.fromJson(item);
  }

  Future<UploadedPhotoResult> uploadPhotoFile(File file, {String mimeType = 'image/jpeg'}) async {
    final bytes = await file.readAsBytes();
    if (bytes.length > AppConfig.maxUploadBytes) {
      throw Exception('Photo exceeds the 2 MB upload limit.');
    }
    final res = await _dio.post<Map<String, dynamic>>(
      '/api/uploads/photo',
      data: Stream.fromIterable([bytes]),
      options: Options(
        headers: {
          'Content-Type': mimeType,
          'Content-Length': bytes.length,
        },
      ),
    );
    final data = res.data ?? {};
    final url = (data['photoUrl'] ?? data['url'] ?? '').toString();
    if (url.isEmpty) {
      throw Exception('Upload did not return a valid photo URL.');
    }
    return UploadedPhotoResult(
      photoUrl: url,
      photoPublicId: data['photoPublicId'] as String?,
      bytes: (data['bytes'] as num?)?.toInt() ?? bytes.length,
    );
  }

  Future<CreatePinResponse> createComplaint({
    required String clientRequestId,
    required String deleteToken,
    required String title,
    required CategoryKey category,
    required String description,
    required double lat,
    required double lng,
    double? accuracyMeters,
    required bool locationUnverified,
    required String deviceId,
    String? photoUrl,
    String? photoPublicId,
  }) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/api/complaints',
      data: {
        'clientRequestId': clientRequestId,
        'deleteToken': deleteToken,
        'title': title,
        'category': category.wire,
        'description': description,
        'lat': lat,
        'lng': lng,
        'accuracyMeters': ?accuracyMeters,
        'locationUnverified': locationUnverified,
        'safetyHazard': category == CategoryKey.hazard,
        'deviceId': deviceId,
        'photoUrl': ?photoUrl,
        'photoPublicId': ?photoPublicId,
        'captureMeta': photoUrl != null
            ? 'Mobile photo attached (EXIF stripped on-device)'
            : 'No photo attached',
      },
    );
    final data = res.data ?? {};
    final item = Complaint.fromJson(data['item'] as Map<String, dynamic>);
    return CreatePinResponse(
      item: item,
      deleteToken: data['deleteToken'] as String?,
      idempotent: data['idempotent'] == true,
    );
  }

  Future<Complaint> toggleUpvote(String id, String deviceId) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}/upvote',
      data: {'deviceId': deviceId},
    );
    return Complaint.fromJson(res.data!['item'] as Map<String, dynamic>);
  }

  Future<Complaint> confirmFixed(String id, String deviceId) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}/confirm',
      data: {'deviceId': deviceId},
    );
    return Complaint.fromJson(res.data!['item'] as Map<String, dynamic>);
  }

  Future<Complaint> appealPin(String id, String deviceId, String reason) async {
    final res = await _dio.post<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}/appeal',
      data: {'deviceId': deviceId, 'reason': reason},
    );
    return Complaint.fromJson(res.data!['item'] as Map<String, dynamic>);
  }

  Future<void> flagPin(String id, String deviceId, String reason) async {
    await _dio.post<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}/flag',
      data: {'deviceId': deviceId, 'reason': reason},
    );
  }

  Future<Complaint> updateOfficialRef({
    required String id,
    required OfficialPortalKey portal,
    required String referenceId,
    required String deleteToken,
  }) async {
    final res = await _dio.patch<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}/official-ref',
      data: {
        'portal': portal.wire,
        'referenceId': referenceId,
        'filedAt': DateTime.now().toIso8601String(),
      },
      options: Options(headers: {'X-Delete-Token': deleteToken}),
    );
    return Complaint.fromJson(res.data!['item'] as Map<String, dynamic>);
  }

  Future<void> deleteComplaint({
    required String id,
    required String deleteToken,
  }) async {
    await _dio.delete<Map<String, dynamic>>(
      '/api/complaints/${Uri.encodeComponent(id)}',
      options: Options(headers: {'X-Delete-Token': deleteToken}),
    );
  }

  String extractErrorMessage(Object err) {
    if (err is DioException) {
      final data = err.response?.data;
      if (data is Map && data['error'] is String) {
        return data['error'] as String;
      }
      if (err.type == DioExceptionType.connectionError ||
          err.type == DioExceptionType.connectionTimeout) {
        return 'Offline or server unreachable.';
      }
      return err.message ?? 'Network error.';
    }
    return err.toString();
  }
}
