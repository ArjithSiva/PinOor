import 'package:flutter/material.dart';
import '../core/locale.dart';

enum StatusKey {
  open('open', 'Open', 'திறந்துள்ளது'),
  inProgress('in_progress', 'In progress', 'நடைபெறுகிறது'),
  awaitingConfirmation('awaiting_confirmation', 'Awaiting confirmation', 'உறுதிப்படுத்தல் தேவை'),
  confirmed('confirmed', 'Confirmed', 'உறுதிப்படுத்தப்பட்டது'),
  underAppeal('under_appeal', 'Under appeal', 'மேல்முறையீட்டில்'),
  reopened('reopened', 'Reopened', 'மீண்டும் திறக்கப்பட்டது'),
  rejected('rejected', 'Rejected / duplicate', 'நிராகரிக்கப்பட்டது / நகல்');

  final String wire;
  final String en;
  final String ta;
  const StatusKey(this.wire, this.en, this.ta);

  String label(AppLocale locale) => locale == AppLocale.ta ? ta : en;

  static StatusKey fromWire(String? raw) {
    return StatusKey.values.firstWhere(
      (s) => s.wire == raw,
      orElse: () => StatusKey.open,
    );
  }
}

enum CategoryKey {
  pothole('pothole', 'Pothole', 'சாலை குழி', 'Roads', Icons.construction),
  drainage('drainage', 'Drainage', 'வடிகால்', 'Stormwater Drains', Icons.water_damage_outlined),
  streetlight('streetlight', 'Streetlight', 'தெருவிளக்கு', 'Electrical', Icons.lightbulb_outline),
  garbage('garbage', 'Garbage', 'குப்பை', 'Solid Waste', Icons.delete_outline),
  water('water', 'Water supply', 'குடிநீர்', 'Water Supply', Icons.water_drop_outlined),
  power('power', 'Power cut', 'மின்வெட்டு', 'Electrical', Icons.bolt_outlined),
  hazard('hazard', 'Safety hazard', 'பாதுகாப்பு ஆபத்து', 'Emergency Works', Icons.warning_amber_outlined),
  footpath('footpath', 'Footpath', 'நடைபாதை', 'Roads', Icons.directions_walk_outlined);

  final String wire;
  final String en;
  final String ta;
  final String department;
  final IconData icon;
  const CategoryKey(this.wire, this.en, this.ta, this.department, this.icon);

  String label(AppLocale locale) => locale == AppLocale.ta ? ta : en;

  static CategoryKey fromWire(String? raw) {
    return CategoryKey.values.firstWhere(
      (c) => c.wire == raw,
      orElse: () => CategoryKey.pothole,
    );
  }
}

enum OfficialPortalKey {
  gccPgr('gcc_pgr', 'GCC PGR Portal', 'GCC புகார் தளம்', '1913'),
  nammaChennai('namma_chennai', 'Namma Chennai', 'நம்ம சென்னை', '1913'),
  gccWhatsapp('gcc_whatsapp', 'GCC WhatsApp', 'GCC வாட்ஸ்அப்', '94450 61913'),
  cmwssb('cmwssb', 'CMWSSB (Water / Sewage)', 'குடிநீர் வாரியம் (CMWSSB)', '1916'),
  tnpdcl('tnpdcl', 'TNPDCL / Minnagam', 'மின்சார வாரியம் (TNPDCL)', '94987 94987'),
  cmHelpline('cm_helpline', 'CM Helpline (1100)', 'முதல்வர் உதவி (1100)', '1100');

  final String wire;
  final String en;
  final String ta;
  final String helpline;
  const OfficialPortalKey(this.wire, this.en, this.ta, this.helpline);

  String label(AppLocale locale) => locale == AppLocale.ta ? ta : en;

  static OfficialPortalKey fromWire(String? raw) {
    return OfficialPortalKey.values.firstWhere(
      (p) => p.wire == raw,
      orElse: () => OfficialPortalKey.gccPgr,
    );
  }
}

class OfficialRefRecord {
  final OfficialPortalKey portal;
  final String referenceId;
  final String filedAt;

  const OfficialRefRecord({
    required this.portal,
    required this.referenceId,
    required this.filedAt,
  });

  factory OfficialRefRecord.fromDynamic(dynamic raw) {
    if (raw is String) {
      return OfficialRefRecord(
        portal: OfficialPortalKey.gccPgr,
        referenceId: raw,
        filedAt: '',
      );
    }
    if (raw is Map<String, dynamic>) {
      return OfficialRefRecord(
        portal: OfficialPortalKey.fromWire(raw['portal'] as String?),
        referenceId: (raw['referenceId'] ?? '').toString(),
        filedAt: (raw['filedAt'] ?? '').toString(),
      );
    }
    return const OfficialRefRecord(
      portal: OfficialPortalKey.gccPgr,
      referenceId: '',
      filedAt: '',
    );
  }

  Map<String, dynamic> toJson() => {
        'portal': portal.wire,
        'referenceId': referenceId,
        'filedAt': filedAt,
      };
}

class Complaint {
  final String id;
  final String title;
  final CategoryKey category;
  final String department;
  final StatusKey status;
  final double lat;
  final double lng;
  final String zone;
  final String wardId;
  final String ward;
  final String area;
  final String date;
  final int votes;
  final bool overdue;
  final bool safetyHazard;
  final bool locationUnverified;
  final bool hasUpvoted;
  final bool reportedByMe;
  final String? photoUrl;
  final String captureMeta;
  final String description;
  final OfficialRefRecord? officialRef;

  const Complaint({
    required this.id,
    required this.title,
    required this.category,
    required this.department,
    required this.status,
    required this.lat,
    required this.lng,
    required this.zone,
    required this.wardId,
    required this.ward,
    required this.area,
    required this.date,
    required this.votes,
    required this.overdue,
    required this.safetyHazard,
    required this.locationUnverified,
    required this.hasUpvoted,
    required this.reportedByMe,
    this.photoUrl,
    required this.captureMeta,
    required this.description,
    this.officialRef,
  });

  factory Complaint.fromJson(Map<String, dynamic> json) {
    final evidence = json['evidence'];
    String? extractedPhoto;
    if (evidence is List && evidence.isNotEmpty) {
      final first = evidence.first;
      if (first is Map && first['url'] is String) {
        extractedPhoto = first['url'] as String;
      }
    }
    final rawRef = json['officialRef'];
    final ref = rawRef != null ? OfficialRefRecord.fromDynamic(rawRef) : null;

    return Complaint(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      category: CategoryKey.fromWire(json['category'] as String?),
      department: (json['department'] ?? 'Roads').toString(),
      status: StatusKey.fromWire(json['status'] as String?),
      lat: (json['lat'] as num?)?.toDouble() ?? 12.934,
      lng: (json['lng'] as num?)?.toDouble() ?? 80.210,
      zone: (json['zone'] ?? 'Zone 14 (Perungudi)').toString(),
      wardId: (json['wardId'] ?? 'ward-190').toString(),
      ward: (json['ward'] ?? 'Ward 190').toString(),
      area: (json['area'] ?? 'Pallikaranai').toString(),
      date: (json['date'] ?? '').toString(),
      votes: (json['votes'] as num?)?.toInt() ?? 1,
      overdue: json['overdue'] == true,
      safetyHazard: json['safetyHazard'] == true,
      locationUnverified: json['locationUnverified'] == true,
      hasUpvoted: json['hasUpvoted'] == true,
      reportedByMe: json['reportedByMe'] == true,
      photoUrl: extractedPhoto ?? (json['photoUrl'] as String?),
      captureMeta: (json['captureMeta'] ?? '').toString(),
      description: (json['description'] ?? '').toString(),
      officialRef: (ref != null && ref.referenceId.isNotEmpty) ? ref : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'category': category.wire,
        'department': department,
        'status': status.wire,
        'lat': lat,
        'lng': lng,
        'zone': zone,
        'wardId': wardId,
        'ward': ward,
        'area': area,
        'date': date,
        'votes': votes,
        'overdue': overdue,
        'safetyHazard': safetyHazard,
        'locationUnverified': locationUnverified,
        'hasUpvoted': hasUpvoted,
        'reportedByMe': reportedByMe,
        if (photoUrl != null) 'photoUrl': photoUrl,
        'captureMeta': captureMeta,
        'description': description,
        if (officialRef != null) 'officialRef': officialRef!.toJson(),
      };
}

class OutboxEntry {
  final String clientRequestId;
  final String deleteToken;
  final String title;
  final CategoryKey category;
  final String description;
  final double lat;
  final double lng;
  final double? accuracyMeters;
  final bool locationUnverified;
  final String? localPhotoPath;
  final String status; // pending | sending | failed
  final int attempts;
  final String? lastError;
  final String createdAt;

  const OutboxEntry({
    required this.clientRequestId,
    required this.deleteToken,
    required this.title,
    required this.category,
    required this.description,
    required this.lat,
    required this.lng,
    this.accuracyMeters,
    required this.locationUnverified,
    this.localPhotoPath,
    required this.status,
    required this.attempts,
    this.lastError,
    required this.createdAt,
  });

  factory OutboxEntry.fromMap(Map<String, dynamic> map) {
    return OutboxEntry(
      clientRequestId: map['clientRequestId'] as String,
      deleteToken: map['deleteToken'] as String,
      title: map['title'] as String,
      category: CategoryKey.fromWire(map['category'] as String?),
      description: (map['description'] ?? '') as String,
      lat: (map['lat'] as num).toDouble(),
      lng: (map['lng'] as num).toDouble(),
      accuracyMeters: (map['accuracyMeters'] as num?)?.toDouble(),
      locationUnverified: (map['locationUnverified'] as num? ?? 0) == 1,
      localPhotoPath: map['localPhotoPath'] as String?,
      status: (map['status'] ?? 'pending') as String,
      attempts: (map['attempts'] as num? ?? 0).toInt(),
      lastError: map['lastError'] as String?,
      createdAt: map['createdAt'] as String,
    );
  }

  Map<String, dynamic> toMap() => {
        'clientRequestId': clientRequestId,
        'deleteToken': deleteToken,
        'title': title,
        'category': category.wire,
        'description': description,
        'lat': lat,
        'lng': lng,
        'accuracyMeters': accuracyMeters,
        'locationUnverified': locationUnverified ? 1 : 0,
        'localPhotoPath': localPhotoPath,
        'status': status,
        'attempts': attempts,
        'lastError': lastError,
        'createdAt': createdAt,
      };
}
