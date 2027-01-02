import '../core/locale.dart';
import 'models.dart';

class PortalInfo {
  final OfficialPortalKey id;
  final String nameEn;
  final String nameTa;
  final String url;
  final String urlTa;
  final String helpline;
  final String hintEn;
  final String hintTa;
  final List<CategoryKey> categories;

  const PortalInfo({
    required this.id,
    required this.nameEn,
    required this.nameTa,
    required this.url,
    required this.urlTa,
    required this.helpline,
    required this.hintEn,
    required this.hintTa,
    required this.categories,
  });

  String name(AppLocale locale) => locale == AppLocale.ta ? nameTa : nameEn;
  String hint(AppLocale locale) => locale == AppLocale.ta ? hintTa : hintEn;
  String resolvedUrl(AppLocale locale) => locale == AppLocale.ta ? urlTa : url;
}

const List<PortalInfo> allOfficialPortals = [
  PortalInfo(
    id: OfficialPortalKey.gccPgr,
    nameEn: 'GCC PGR Portal',
    nameTa: 'GCC புகார் தளம்',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
    urlTa: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
    helpline: '1913',
    hintEn: 'Roads, potholes, garbage, streetlights, drainage, footpath',
    hintTa: 'சாலை, குழி, குப்பை, தெருவிளக்கு, வடிகால், நடைபாதை',
    categories: [
      CategoryKey.pothole,
      CategoryKey.garbage,
      CategoryKey.streetlight,
      CategoryKey.drainage,
      CategoryKey.footpath,
      CategoryKey.hazard,
    ],
  ),
  PortalInfo(
    id: OfficialPortalKey.nammaChennai,
    nameEn: 'Namma Chennai',
    nameTa: 'நம்ம சென்னை',
    url: 'https://chennaicorporation.gov.in/gcc/online-services/',
    urlTa: 'https://chennaicorporation.gov.in/gcc/online-services/',
    helpline: '1913',
    hintEn: 'Official GCC civic app & online services for Ward 190 & 191',
    hintTa: 'வார்டு 190 & 191-க்கான GCC அதிகாரப்பூர்வ சேவைகள்',
    categories: [
      CategoryKey.pothole,
      CategoryKey.garbage,
      CategoryKey.streetlight,
      CategoryKey.drainage,
      CategoryKey.footpath,
    ],
  ),
  PortalInfo(
    id: OfficialPortalKey.gccWhatsapp,
    nameEn: 'GCC WhatsApp',
    nameTa: 'GCC வாட்ஸ்அப்',
    url: 'https://wa.me/919445061913',
    urlTa: 'https://wa.me/919445061913',
    helpline: '94450 61913',
    hintEn: 'Send pre-filled text & photo straight on WhatsApp',
    hintTa: 'புகார் விவரம் & படத்தை வாட்ஸ்அப்பில் நேரடியாக அனுப்பவும்',
    categories: [
      CategoryKey.pothole,
      CategoryKey.garbage,
      CategoryKey.streetlight,
      CategoryKey.drainage,
      CategoryKey.footpath,
      CategoryKey.hazard,
    ],
  ),
  PortalInfo(
    id: OfficialPortalKey.cmwssb,
    nameEn: 'CMWSSB (Water / Sewage)',
    nameTa: 'குடிநீர் வாரியம் (CMWSSB)',
    url: 'https://cms-cmwssb.tn.gov.in/',
    urlTa: 'https://cms-cmwssb.tn.gov.in/',
    helpline: '1916',
    hintEn: 'Drinking water supply, low pressure, pipe leaks, sewage',
    hintTa: 'குடிநீர் விநியோகம், குழாய் கசிவு, கழிவுநீர்',
    categories: [CategoryKey.water, CategoryKey.drainage],
  ),
  PortalInfo(
    id: OfficialPortalKey.tnpdcl,
    nameEn: 'TNPDCL / Minnagam',
    nameTa: 'மின்சார வாரியம் (TNPDCL)',
    url: 'https://www.tnpdcl.org/en/tnpdcl/forms/grievence/',
    urlTa: 'https://www.tnpdcl.org/en/tnpdcl/forms/grievence/',
    helpline: '94987 94987',
    hintEn: 'Power outages, damaged poles, dangling wires',
    hintTa: 'மின்வெட்டு, பழுதடைந்த மின்கம்பம், தாழ்வான மின்கம்பி',
    categories: [CategoryKey.power, CategoryKey.hazard],
  ),
  PortalInfo(
    id: OfficialPortalKey.cmHelpline,
    nameEn: 'CM Helpline (1100)',
    nameTa: 'முதல்வர் உதவி (1100)',
    url: 'https://cmhelpline.tnega.org/portal/en/home',
    urlTa: 'https://cmhelpline.tnega.org/portal/ta/home',
    helpline: '1100',
    hintEn: 'Escalations and unresolved civic grievances (ERSS 112 for emergencies)',
    hintTa: 'தீர்க்கப்படாத புகார்களை மேல்முறையீடு செய்ய (அவசரத்திற்கு 112)',
    categories: [CategoryKey.hazard],
  ),
];

List<PortalInfo> getRecommendedPortals(CategoryKey category) {
  final matches =
      allOfficialPortals.where((p) => p.categories.contains(category)).toList();
  return matches.isNotEmpty
      ? matches
      : [allOfficialPortals[0], allOfficialPortals[2]];
}

String buildComplaintPacket(Complaint pin) {
  final mapsUrl =
      'https://maps.google.com/?q=${pin.lat.toStringAsFixed(5)},${pin.lng.toStringAsFixed(5)}';
  final lines = <String>[
    'Civic Issue Report — ${pin.ward}, ${pin.zone}, Chennai',
    'Issue: ${pin.title}',
    'Category: ${pin.category.en}',
    'Location: ${pin.area}, Pallikaranai',
    'GPS: ${pin.lat.toStringAsFixed(5)}, ${pin.lng.toStringAsFixed(5)}',
    'Google Maps: $mapsUrl',
    if (pin.description.isNotEmpty && pin.description != pin.title)
      'Details: ${pin.description}',
    'PinOor ID: ${pin.id} (${pin.date})',
  ];
  return lines.join('\n');
}

String buildGccWhatsAppUrl(String packet) {
  return 'https://wa.me/919445061913?text=${Uri.encodeComponent(packet)}';
}
