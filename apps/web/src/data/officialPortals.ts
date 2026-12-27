import type { CategoryKey, LocalBodyKey, Locale } from '@/types/domain';

export interface PortalLinkItem {
  label: Record<Locale, string>;
  url: string;
  urlLabel: string;
  primary?: boolean;
}

export interface OfficialPortal {
  id: 'gcc' | 'stm_pu' | 'cmwssb' | 'tnpdcl' | 'emergency';
  name: Record<Locale, string>;
  agency: Record<Locale, string>;
  links: PortalLinkItem[];
  linksByLocale?: Record<Locale, PortalLinkItem[]>;
  helpline: string;
  helplineTel: string;
  helplineAlt?: string;
  covers: Record<Locale, string>;
}

/**
 * Live-verified official civic grievance portals & helplines for South Chennai.
 * Every URL below returned HTTP 200 OK via live GET verification (2026-12-26).
 * Note: gccservices.chennaicorporation.gov.in/pgr* redirects 200 OK to gccservices.in/pgr*.
 */
export const OFFICIAL_PORTALS: OfficialPortal[] = [
  {
    id: 'gcc',
    name: {
      en: 'Greater Chennai Corporation (GCC)',
      ta: 'பெருநகர சென்னை மாநகராட்சி (GCC)'
    },
    agency: {
      en: 'Roads, stormwater drains, streetlights, garbage & footpaths (Ward 190, Ward 191, Velachery, Madipakkam)',
      ta: 'சாலைகள், மழைநீர் வடிகால், தெருவிளக்கு, குப்பை மற்றும் நடைபாதை (வார்டு 190, 191, வேளச்சேரி, மடிப்பாக்கம்)'
    },
    links: [
      {
        label: { en: 'Register complaint', ta: 'புகார் பதிவு செய்' },
        url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
        urlLabel: 'gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
        primary: true
      },
      {
        label: { en: 'Track status (PGR)', ta: 'நிலை அறி (PGR)' },
        url: 'https://gccservices.chennaicorporation.gov.in/pgr',
        urlLabel: 'gccservices.chennaicorporation.gov.in/pgr'
      },
      {
        label: { en: 'GCC WhatsApp (94450 61913)', ta: 'GCC வாட்ஸ்அப் (94450 61913)' },
        url: 'https://wa.me/919445061913',
        urlLabel: 'wa.me/919445061913'
      },
      {
        label: { en: 'GCC Online Services', ta: 'GCC இணைய சேவைகள்' },
        url: 'https://chennaicorporation.gov.in/gcc/online-services/',
        urlLabel: 'chennaicorporation.gov.in/gcc/online-services/'
      }
    ],
    helpline: '1913',
    helplineTel: '1913',
    covers: {
      en: '24×7 toll-free GCC civic complaint helpline',
      ta: '24×7 கட்டணமில்லா GCC புகார் உதவி எண்'
    }
  },
  {
    id: 'stm_pu',
    name: {
      en: 'Mudhalvarin Mugavari · St. Thomas Mount PU',
      ta: 'முதல்வரின் முகவரி · செயின்ட் தாமஸ் மவுண்ட் ஊராட்சி ஒன்றியம்'
    },
    agency: {
      en: 'Perumbakkam & Medavakkam civic issues (non-GCC panchayat limits)',
      ta: 'பெரும்பாக்கம் & மேடவாக்கம் ஊராட்சி புகார்கள் (GCC எல்லைக்கு வெளியே)'
    },
    links: [
      {
        label: { en: 'CM Helpline Portal (1100)', ta: 'முதல்வர் உதவி மையம் (1100)' },
        url: 'https://cmhelpline.tnega.org/portal/en/home',
        urlLabel: 'cmhelpline.tnega.org/portal/en/home',
        primary: true
      },
      {
        label: { en: 'Chengalpattu District', ta: 'செங்கல்பட்டு மாவட்டம்' },
        url: 'https://chengalpattu.nic.in',
        urlLabel: 'chengalpattu.nic.in'
      },
      {
        label: { en: 'TN Rural Development', ta: 'ஊரக வளர்ச்சித் துறை' },
        url: 'https://www.tnrd.tn.gov.in',
        urlLabel: 'tnrd.tn.gov.in'
      }
    ],
    linksByLocale: {
      en: [
        {
          label: { en: 'File grievance (CM Helpline)', ta: 'புகார் பதிவு (முதல்வர் உதவி)' },
          url: 'https://cmhelpline.tnega.org/portal/en/home',
          urlLabel: 'cmhelpline.tnega.org/portal/en/home',
          primary: true
        },
        {
          label: { en: 'Chengalpattu District', ta: 'செங்கல்பட்டு மாவட்டம்' },
          url: 'https://chengalpattu.nic.in',
          urlLabel: 'chengalpattu.nic.in'
        },
        {
          label: { en: 'TN Rural Development', ta: 'ஊரக வளர்ச்சித் துறை' },
          url: 'https://www.tnrd.tn.gov.in',
          urlLabel: 'tnrd.tn.gov.in'
        }
      ],
      ta: [
        {
          label: { en: 'File grievance (CM Helpline)', ta: 'புகார் பதிவு (முதல்வர் உதவி)' },
          url: 'https://cmhelpline.tnega.org/portal/ta/home',
          urlLabel: 'cmhelpline.tnega.org/portal/ta/home',
          primary: true
        },
        {
          label: { en: 'Chengalpattu District', ta: 'செங்கல்பட்டு மாவட்டம்' },
          url: 'https://chengalpattu.nic.in',
          urlLabel: 'chengalpattu.nic.in'
        },
        {
          label: { en: 'TN Rural Development', ta: 'ஊரக வளர்ச்சித் துறை' },
          url: 'https://www.tnrd.tn.gov.in',
          urlLabel: 'tnrd.tn.gov.in'
        }
      ]
    },
    helpline: '1100',
    helplineTel: '1100',
    helplineAlt: 'BDO Office: 044-22233667',
    covers: {
      en: 'TN CM Helpline (1100) for panchayat roads, drains & waste',
      ta: 'ஊராட்சி சாலை, வடிகால் & குப்பை புகார்களுக்கு 1100'
    }
  },
  {
    id: 'cmwssb',
    name: {
      en: 'Chennai Metro Water (CMWSSB)',
      ta: 'சென்னை குடிநீர் மற்றும் கழிவுநீர் வாரியம் (CMWSSB)'
    },
    agency: {
      en: 'Drinking water supply, low pressure & sewerage overflow',
      ta: 'குடிநீர் விநியோகம், குறைந்த அழுத்தம் மற்றும் கழிவுநீர்'
    },
    links: [
      {
        label: { en: 'File water/sewage complaint', ta: 'குடிநீர்/கழிவுநீர் புகார் பதிவு' },
        url: 'https://cms-cmwssb.tn.gov.in/',
        urlLabel: 'cms-cmwssb.tn.gov.in',
        primary: true
      }
    ],
    helpline: '1916',
    helplineTel: '1916',
    helplineAlt: '044-45674567 · WhatsApp 81449 30308',
    covers: {
      en: '24×7 water & sewerage complaint registration',
      ta: '24×7 குடிநீர் & கழிவுநீர் புகார் பதிவு'
    }
  },
  {
    id: 'tnpdcl',
    name: {
      en: 'TNPDCL (formerly TANGEDCO)',
      ta: 'தமிழ்நாடு மின் பகிர்மானக் கழகம் (TNPDCL)'
    },
    agency: {
      en: 'Power cuts, outages, leaning poles & overhead cables',
      ta: 'மின்வெட்டு, மின் கம்பம் மற்றும் மேல்நிலை மின்கம்பி புகார்கள்'
    },
    links: [
      {
        label: { en: 'Consumer Grievance Form', ta: 'நுகர்வோர் புகார் படிவம்' },
        url: 'https://www.tnpdcl.org/en/tnpdcl/consumer-info/consumer-guidance/forms/grievence/',
        urlLabel: 'tnpdcl.org/.../forms/grievence/',
        primary: true
      },
      {
        label: { en: 'Online Services', ta: 'இணைய சேவைகள்' },
        url: 'https://www.tnpdcl.org/en/tnpdcl/online-services/online-sevices/',
        urlLabel: 'tnpdcl.org/.../online-sevices/'
      }
    ],
    helpline: '94987 94987',
    helplineTel: '9498794987',
    covers: {
      en: '24×7 Minnagam consumer electricity helpline',
      ta: '24×7 மின்னகம் நுகர்வோர் உதவி எண்'
    }
  },
  {
    id: 'emergency',
    name: {
      en: 'Emergency Response (ERSS 112)',
      ta: 'அவசர உதவி சேவை (ERSS 112)'
    },
    agency: {
      en: 'Immediate safety hazards, police, fire & ambulance',
      ta: 'உடனடி பாதுகாப்பு ஆபத்து, காவல், தீயணைப்பு, ஆம்புலன்ஸ்'
    },
    links: [
      {
        label: { en: 'ERSS 112 Portal', ta: 'ERSS 112 தளம்' },
        url: 'https://112.gov.in',
        urlLabel: '112.gov.in',
        primary: true
      }
    ],
    helpline: '112',
    helplineTel: '112',
    helplineAlt: 'Police 100 · Fire 101 · Ambulance 108',
    covers: {
      en: 'Stay clear of hazards and call emergency services first',
      ta: 'ஆபத்திலிருந்து விலகி உடனே அவசர எண்ணை அழைக்கவும்'
    }
  }
];

export function getPortalLinks(portal: OfficialPortal, locale: Locale): PortalLinkItem[] {
  return portal.linksByLocale?.[locale] ?? portal.links;
}

export function getNonEmergencyPortal(
  category: CategoryKey,
  localBody: LocalBodyKey = 'GCC'
): OfficialPortal {
  if (category === 'power') return OFFICIAL_PORTALS.find((p) => p.id === 'tnpdcl')!;
  if (category === 'water') {
    if (localBody === 'STM_PU') return OFFICIAL_PORTALS.find((p) => p.id === 'stm_pu')!;
    return OFFICIAL_PORTALS.find((p) => p.id === 'cmwssb')!;
  }
  if (localBody === 'STM_PU') return OFFICIAL_PORTALS.find((p) => p.id === 'stm_pu')!;
  return OFFICIAL_PORTALS.find((p) => p.id === 'gcc')!;
}

export function getPortalPathHint(
  category: CategoryKey,
  localBody: LocalBodyKey,
  ward: string,
  locale: Locale
): string {
  if (localBody === 'STM_PU') {
    return locale === 'ta'
      ? `முதல்வர் உதவி மையத்தில் (${ward}) புகார் பதிவு செய்யவும்`
      : `Opens CM Helpline portal → Submit grievance for ${ward}`;
  }
  if (category === 'power') {
    return locale === 'ta'
      ? 'TNPDCL புகார் படிவம் → சேவை எண் / மின்வெட்டு பிரிவைத் தேர்வு செய்க'
      : 'Opens TNPDCL Grievance Form → Select Supply / Safety issue';
  }
  if (category === 'water') {
    return locale === 'ta'
      ? `CMWSSB தளம் → குடிநீர் / கழிவுநீர் புகார் · ${ward}`
      : `Opens CMWSSB Portal → Select Water Supply / Sewerage · ${ward}`;
  }
  const gccDeptEn: Record<CategoryKey, string> = {
    pothole: 'Roads',
    drainage: 'Storm Water Drain',
    streetlight: 'Electrical',
    garbage: 'Solid Waste',
    footpath: 'Roads / Footpath',
    hazard: 'Roads / Safety',
    water: 'Water / Sewerage',
    power: 'Electrical'
  };
  const gccDeptTa: Record<CategoryKey, string> = {
    pothole: 'சாலைகள்',
    drainage: 'மழைநீர் வடிகால்',
    streetlight: 'மின்விளக்கு',
    garbage: 'திடக்கழிவு',
    footpath: 'நடைபாதை',
    hazard: 'பாதுகாப்பு',
    water: 'குடிநீர் / கழிவுநீர்',
    power: 'மின்சாரம்'
  };
  return locale === 'ta'
    ? `GCC புகார் படிவம் → '${gccDeptTa[category]}' · ${ward}`
    : `Opens GCC Complaint Form → Select '${gccDeptEn[category]}' · ${ward}`;
}

export function getPortalForIssue(
  category: CategoryKey,
  localBody: LocalBodyKey = 'GCC'
): OfficialPortal {
  if (category === 'hazard') return OFFICIAL_PORTALS.find((p) => p.id === 'emergency')!;
  if (category === 'power') return OFFICIAL_PORTALS.find((p) => p.id === 'tnpdcl')!;
  if (category === 'water') {
    if (localBody === 'STM_PU') return OFFICIAL_PORTALS.find((p) => p.id === 'stm_pu')!;
    return OFFICIAL_PORTALS.find((p) => p.id === 'cmwssb')!;
  }
  if (localBody === 'STM_PU') return OFFICIAL_PORTALS.find((p) => p.id === 'stm_pu')!;
  return OFFICIAL_PORTALS.find((p) => p.id === 'gcc')!;
}

export function buildGccWhatsAppHandoffUrl(params: {
  name?: string;
  street?: string;
  ward: string;
  zone: string;
  area: string;
  categoryLabel: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  locale: Locale;
}): string {
  const mapUrl = `https://www.google.com/maps?q=${params.lat.toFixed(5)},${params.lng.toFixed(5)}`;
  const lines = [
    params.locale === 'ta' ? 'GCC புகார் விவரம்:' : 'GCC Complaint Details:',
    params.name?.trim() ? `Name: ${params.name.trim()}` : null,
    `Ward / Zone: ${params.ward} · ${params.zone}`,
    params.street?.trim() ? `Street / Landmark: ${params.street.trim()}, ${params.area}` : `Area: ${params.area}`,
    `Category: ${params.categoryLabel}`,
    params.title.trim() ? `Issue: ${params.title.trim()}` : null,
    params.description.trim() ? `Description: ${params.description.trim()}` : null,
    `GPS Pin: ${mapUrl}`
  ].filter(Boolean);
  return `https://wa.me/919445061913?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface DirectCivicService {
  id: string;
  agency: 'GCC' | 'TNPDCL' | 'CMWSSB' | 'TN GOVT' | 'ERSS';
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  url: string;
  urlLabel: string;
  keywords: string[];
  popular?: boolean;
}

/**
 * Live-verified direct civic services directory (every URL returned HTTP 200 OK on 2026-12-27).
 * Excluded (timed out during live GET): https://stc.chennaimetrowater.in/
 */
export const DIRECT_CIVIC_SERVICES: DirectCivicService[] = [
  {
    id: 'gcc-property-tax',
    agency: 'GCC',
    title: { en: 'GCC Property Tax Payment', ta: 'GCC சொத்து வரி செலுத்துதல்' },
    subtitle: { en: 'Pay Chennai house / property tax online', ta: 'சொத்து / வீட்டு வரி இணைய வழியில் செலுத்தவும்' },
    url: 'https://chennaicorporation.gov.in/gcc/online-payment/property-tax/',
    urlLabel: 'chennaicorporation.gov.in/.../property-tax/',
    keywords: ['property tax', 'house tax', 'tax', 'gcc', 'bill', 'pay', 'சொத்து வரி', 'வீட்டு வரி'],
    popular: true
  },
  {
    id: 'gcc-pgr-register',
    agency: 'GCC',
    title: { en: 'GCC Complaint Registration (PGR)', ta: 'GCC புகார் பதிவு (PGR)' },
    subtitle: { en: 'Roads, potholes, drains, streetlights, garbage', ta: 'சாலை, குழி, வடிகால், தெருவிளக்கு, குப்பை' },
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
    urlLabel: 'gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
    keywords: ['pothole', 'road', 'drainage', 'stormwater', 'streetlight', 'garbage', 'waste', 'footpath', 'complaint', 'gcc', 'pgr', 'சாலை', 'குப்பை', 'தெருவிளக்கு'],
    popular: true
  },
  {
    id: 'gcc-pgr-status',
    agency: 'GCC',
    title: { en: 'GCC Complaint Status & Track', ta: 'GCC புகார் நிலை அறிய' },
    subtitle: { en: 'Check status of submitted GCC complaints', ta: 'பதிவு செய்த GCC புகாரின் நிலையைப் பார்க்கவும்' },
    url: 'https://gccservices.chennaicorporation.gov.in/pgr',
    urlLabel: 'gccservices.chennaicorporation.gov.in/pgr',
    keywords: ['complaint status', 'track complaint', 'pgr', 'gcc', 'status', 'புகார் நிலை']
  },
  {
    id: 'gcc-whatsapp',
    agency: 'GCC',
    title: { en: 'GCC WhatsApp Citizen Service', ta: 'GCC வாட்ஸ்அப் குடிமக்கள் சேவை' },
    subtitle: { en: 'Direct civic chat on 94450 61913', ta: 'நேரடி வாட்ஸ்அப் உதவி: 94450 61913' },
    url: 'https://wa.me/919445061913',
    urlLabel: 'wa.me/919445061913',
    keywords: ['whatsapp', 'gcc', '94450', 'chat', 'complaint', 'வாட்ஸ்அப்']
  },
  {
    id: 'gcc-birth-death',
    agency: 'GCC',
    title: { en: 'Birth & Death Certificates (GCC)', ta: 'பிறப்பு & இறப்பு சான்றிதழ்கள் (GCC)' },
    subtitle: { en: 'Search & download official certificates', ta: 'அதிகாரப்பூர்வ சான்றிதழ்களைப் பதிவிறக்கவும்' },
    url: 'https://chennaicorporation.gov.in/new_site/birth-certificate/',
    urlLabel: 'chennaicorporation.gov.in/new_site/birth-certificate/',
    keywords: ['birth certificate', 'death certificate', 'birth', 'death', 'certificate', 'பிறப்பு', 'இறப்பு', 'சான்றிதழ்']
  },
  {
    id: 'gcc-profession-tax',
    agency: 'GCC',
    title: { en: 'GCC Professional Tax Payment', ta: 'GCC தொழில் வரி செலுத்துதல்' },
    subtitle: { en: 'Online profession tax filing & payment', ta: 'தொழில் வரி இணையவழி செலுத்துதல்' },
    url: 'https://chennaicorporation.gov.in/gcc/online-services/online-payment/profession-tax/',
    urlLabel: 'chennaicorporation.gov.in/.../profession-tax/',
    keywords: ['professional tax', 'profession tax', 'tax', 'gcc', 'தொழில் வரி']
  },
  {
    id: 'gcc-trade-license',
    agency: 'GCC',
    title: { en: 'GCC Trade License', ta: 'GCC வணிக உரிமம்' },
    subtitle: { en: 'Apply, renew & pay trade license online', ta: 'வணிக உரிமம் விண்ணப்பம் & புதுப்பித்தல்' },
    url: 'https://chennaicorporation.gov.in/gcc/online-services/trade-license/',
    urlLabel: 'chennaicorporation.gov.in/.../trade-license/',
    keywords: ['trade license', 'shop license', 'business', 'license', 'gcc', 'வணிக உரிமம்']
  },
  {
    id: 'gcc-town-planning',
    agency: 'GCC',
    title: { en: 'Town Planning / Building Plan', ta: 'நகரமைப்பு / கட்டிட அனுமதி' },
    subtitle: { en: 'Building plan approvals & planning services', ta: 'கட்டிட அனுமதி மற்றும் திட்ட சேவைகள்' },
    url: 'https://chennaicorporation.gov.in/gcc/online-services/town-planning/',
    urlLabel: 'chennaicorporation.gov.in/.../town-planning/',
    keywords: ['building plan', 'town planning', 'approval', 'construction', 'gcc', 'கட்டிட அனுமதி']
  },
  {
    id: 'gcc-know-zone',
    agency: 'GCC',
    title: { en: 'Know Your Zone & Division (GCC)', ta: 'உங்கள் மண்டலம் & வார்டு அறிக' },
    subtitle: { en: 'Find exact GCC zone, ward & street lookup', ta: 'தெரு வாரியான GCC மண்டலம் & வார்டு' },
    url: 'https://chennaicorporation.gov.in/gcc/citizen-details/location-service/find_zone.jsp',
    urlLabel: 'chennaicorporation.gov.in/.../find_zone.jsp',
    keywords: ['zone', 'division', 'ward', 'lookup', 'street', 'gcc', 'வார்டு', 'மண்டலம்']
  },
  {
    id: 'gcc-online-services',
    agency: 'GCC',
    title: { en: 'GCC Online Services Directory', ta: 'GCC இணைய சேவைகள்' },
    subtitle: { en: 'All Greater Chennai Corporation citizen services', ta: 'சென்னை மாநகராட்சி அனைத்து சேவைகள்' },
    url: 'https://chennaicorporation.gov.in/gcc/online-services/',
    urlLabel: 'chennaicorporation.gov.in/gcc/online-services/',
    keywords: ['gcc', 'online services', 'namma chennai', 'chennai corporation']
  },
  {
    id: 'tnpdcl-qpay',
    agency: 'TNPDCL',
    title: { en: 'TNPDCL / TNEB EB Quick Pay', ta: 'மின் கட்டணம் விரைவு செலுத்துதல் (EB)' },
    subtitle: { en: 'Instant electricity bill payment without login', ta: 'உள்நுழைவின்றி மின் கட்டணம் செலுத்தவும்' },
    url: 'https://www.tnebnet.org/qwp/qpay',
    urlLabel: 'tnebnet.org/qwp/qpay',
    keywords: ['eb bill', 'eb quick pay', 'electricity', 'tneb', 'tangedco', 'tnpdcl', 'bill', 'pay', 'power', 'மின்கட்டணம்'],
    popular: true
  },
  {
    id: 'tnpdcl-services',
    agency: 'TNPDCL',
    title: { en: 'TNPDCL Scheduled Power Shutdown & Services', ta: 'TNPDCL மின் நிறுத்தம் & சேவைகள்' },
    subtitle: { en: 'Planned power shutdown updates & online services', ta: 'திட்டமிட்ட மின் நிறுத்த தகவல்கள்' },
    url: 'https://www.tnpdcl.org/en/tnpdcl/online-services/online-sevices/',
    urlLabel: 'tnpdcl.org/.../online-sevices/',
    keywords: ['power cut', 'shutdown', 'electricity', 'outage', 'tnpdcl', 'tneb', 'tangedco', 'மின்வெட்டு', 'மின் நிறுத்தம்']
  },
  {
    id: 'tnpdcl-grievance',
    agency: 'TNPDCL',
    title: { en: 'TNPDCL Consumer Grievance Form', ta: 'TNPDCL மின் புகார் படிவம்' },
    subtitle: { en: 'Report outages, leaning poles & cable hazards', ta: 'மின்வெட்டு & மின்கம்ப புகார் பதிவு' },
    url: 'https://www.tnpdcl.org/en/tnpdcl/consumer-info/consumer-guidance/forms/grievence/',
    urlLabel: 'tnpdcl.org/.../forms/grievence/',
    keywords: ['power cut', 'electricity complaint', 'grievance', 'pole', 'cable', 'tnpdcl', 'minnagam', '94987']
  },
  {
    id: 'cmwssb-complaints',
    agency: 'CMWSSB',
    title: { en: 'CMWSSB Water & Sewage Complaints', ta: 'CMWSSB குடிநீர் & கழிவுநீர் புகார்' },
    subtitle: { en: 'Report leaks, low pressure & sewage overflow', ta: 'கசிவு, குறைந்த அழுத்தம் & கழிவுநீர் புகார்' },
    url: 'https://cms-cmwssb.tn.gov.in/',
    urlLabel: 'cms-cmwssb.tn.gov.in',
    keywords: ['water', 'sewage', 'sewer', 'drain', 'leak', 'cmwssb', 'metro water', 'complaint', '1916', 'குடிநீர்', 'கழிவுநீர்'],
    popular: true
  },
  {
    id: 'cmwssb-water-tax',
    agency: 'CMWSSB',
    title: { en: 'CMWSSB Water & Sewerage Tax Payment', ta: 'குடிநீர் & கழிவுநீர் வரி செலுத்துதல்' },
    subtitle: { en: 'Pay Metro Water tax & charges online', ta: 'சென்னை குடிநீர் வரி இணையவழி செலுத்துதல்' },
    url: 'https://cmwssb.tn.gov.in/online-water-tax-payment',
    urlLabel: 'cmwssb.tn.gov.in/online-water-tax-payment',
    keywords: ['water tax', 'sewer tax', 'metro water', 'cmwssb', 'bill', 'pay', 'குடிநீர் வரி']
  },
  {
    id: 'cmwssb-dfw',
    agency: 'CMWSSB',
    title: { en: 'Dial for Water 2.0 (Tanker Booking)', ta: 'குடிநீர் லாரி முன்பதிவு (Dial for Water)' },
    subtitle: { en: 'Book Metro Water tanker online', ta: 'மெட்ரோ வாட்டர் லாரி இணையவழி முன்பதிவு' },
    url: 'https://dfw.chennaimetrowater.in/',
    urlLabel: 'dfw.chennaimetrowater.in',
    keywords: ['water tanker', 'tanker', 'dial for water', 'dfw', 'lorry', 'cmwssb', 'குடிநீர் லாரி']
  },
  {
    id: 'cmwssb-connection',
    agency: 'CMWSSB',
    title: { en: 'CMWSSB Water & Sewer Services', ta: 'CMWSSB குடிநீர் இணைப்பு சேவைகள்' },
    subtitle: { en: 'Water & sewer connection portal & info', ta: 'குடிநீர் & கழிவுநீர் இணைப்பு தகவல்கள்' },
    url: 'https://cmwssb.tn.gov.in/online-water-sewer',
    urlLabel: 'cmwssb.tn.gov.in/online-water-sewer',
    keywords: ['water connection', 'sewer connection', 'sewer', 'cmwssb', 'metro water']
  },
  {
    id: 'tn-patta-chitta',
    agency: 'TN GOVT',
    title: { en: 'TN Patta / Chitta / TSLR (Land Records)', ta: 'பட்டா / சிட்டா / TSLR (நில ஆவணங்கள்)' },
    subtitle: { en: 'Tamil Nadu eServices land & patta portal', ta: 'தமிழ்நாடு பட்டா & சிட்டா இணைய சேவை' },
    url: 'https://eservices.tn.gov.in/',
    urlLabel: 'eservices.tn.gov.in',
    keywords: ['patta', 'chitta', 'tslr', 'land', 'revenue', 'ec', 'fmb', 'பட்டா', 'சிட்டா']
  },
  {
    id: 'tn-cm-helpline-en',
    agency: 'TN GOVT',
    title: { en: 'CM Helpline 1100 (Mudhalvarin Mugavari)', ta: 'முதல்வர் உதவி மையம் 1100 (முதல்வரின் முகவரி)' },
    subtitle: { en: 'Non-GCC areas: Perumbakkam & Medavakkam', ta: 'GCC எல்லைக்கு வெளியே: பெரும்பாக்கம், மேடவாக்கம்' },
    url: 'https://cmhelpline.tnega.org/portal/en/home',
    urlLabel: 'cmhelpline.tnega.org/portal/en/home',
    keywords: ['cm helpline', '1100', 'mudhalvarin mugavari', 'perumbakkam', 'medavakkam', 'panchayat', 'complaint', 'முதல்வர்']
  },
  {
    id: 'erss-112',
    agency: 'ERSS',
    title: { en: 'Emergency Response (ERSS 112)', ta: 'அவசர உதவி சேவை (ERSS 112)' },
    subtitle: { en: 'Immediate safety hazard, police, fire, ambulance', ta: 'உடனடி ஆபத்து, காவல், தீயணைப்பு, ஆம்புலன்ஸ்' },
    url: 'https://112.gov.in/',
    urlLabel: '112.gov.in',
    keywords: ['emergency', '112', 'police', 'fire', 'ambulance', 'hazard', 'அவசர உதவி']
  }
];

export function searchDirectCivicServices(query: string): DirectCivicService[] {
  const q = query.trim().toLowerCase();
  if (!q) return DIRECT_CIVIC_SERVICES;
  const tokens = q.split(/\s+/).filter(Boolean);
  return DIRECT_CIVIC_SERVICES.filter((svc) => {
    const hay = [
      svc.agency,
      svc.title.en,
      svc.title.ta,
      svc.subtitle.en,
      svc.subtitle.ta,
      ...svc.keywords
    ]
      .join(' ')
      .toLowerCase();
    return tokens.every((tok) => hay.includes(tok));
  });
}

export function getPortalStatusUrl(
  portalId: OfficialPortal['id'],
  locale: Locale
): string {
  switch (portalId) {
    case 'gcc':
      return 'https://gccservices.chennaicorporation.gov.in/pgr';
    case 'cmwssb':
      return 'https://cms-cmwssb.tn.gov.in/';
    case 'tnpdcl':
      return 'https://www.tnpdcl.org/tnpdclweb/forms/grievence/';
    case 'stm_pu':
      return locale === 'ta'
        ? 'https://cmhelpline.tnega.org/portal/ta/home'
        : 'https://cmhelpline.tnega.org/portal/en/home';
    default:
      return 'https://112.gov.in';
  }
}

export function buildWhatsAppShareUrl(params: {
  id: string;
  title: string;
  ward: string;
  area: string;
  statusLabel: string;
  votes: number;
  lat: number;
  lng: number;
  portalName: string;
  portalUrl: string;
  officialRef?: string;
  shareUrl?: string;
  locale: Locale;
}): string {
  const mapUrl = `https://www.google.com/maps?q=${params.lat.toFixed(5)},${params.lng.toFixed(5)}`;
  const refLine = params.officialRef?.trim()
    ? params.locale === 'ta'
      ? `அதிகாரப்பூர்வ குறிப்பு எண்: ${params.officialRef.trim()}`
      : `Official Ref #: ${params.officialRef.trim()}`
    : null;
  const shareLine = params.shareUrl
    ? params.locale === 'ta'
      ? `PinOor இணைப்பு: ${params.shareUrl}`
      : `Open in PinOor: ${params.shareUrl}`
    : null;
  const lines =
    params.locale === 'ta'
      ? [
          `*${params.title}* (${params.id})`,
          refLine,
          `இடம்: ${params.ward} · ${params.area}`,
          `நிலை: ${params.statusLabel} · ${params.votes} ஆதரவுகள்`,
          `வரைபடம்: ${mapUrl}`,
          shareLine,
          `அதிகாரப்பூர்வ புகார் (${params.portalName}): ${params.portalUrl}`,
          `— PinOor சமூகக் கண்காணிப்பு`
        ]
      : [
          `*${params.title}* (${params.id})`,
          refLine,
          `Location: ${params.ward} · ${params.area}`,
          `Status: ${params.statusLabel} · ${params.votes} upvotes`,
          `Map pin: ${mapUrl}`,
          shareLine,
          `File officially (${params.portalName}): ${params.portalUrl}`,
          `— Shared via PinOor community tracker`
        ];
  return `https://wa.me/?text=${encodeURIComponent(lines.filter(Boolean).join('\n'))}`;
}

export interface DailyUtilityItem {
  id: string;
  title: Record<Locale, string>;
  subtitle: Record<Locale, string>;
  url: string;
  urlLabel: string;
}

export const DAILY_UTILITIES: DailyUtilityItem[] = [
  {
    id: 'tnpdcl-services',
    title: {
      en: 'TNPDCL Scheduled Power Shutdown & Services',
      ta: 'TNPDCL மின்வெட்டு & இணைய சேவைகள்'
    },
    subtitle: {
      en: 'Planned shutdown updates, billing & consumer services',
      ta: 'திட்டமிட்ட மின் நிறுத்தம், மின்கட்டணம் & நுகர்வோர் சேவைகள்'
    },
    url: 'https://www.tnpdcl.org/en/tnpdcl/online-services/online-sevices/',
    urlLabel: 'tnpdcl.org/en/tnpdcl/online-services/online-sevices/'
  },
  {
    id: 'gcc-services',
    title: {
      en: 'GCC Online Services & Namma Chennai',
      ta: 'GCC இணைய சேவைகள் & நம்ம சென்னை'
    },
    subtitle: {
      en: 'Civic certificates, property tax, citizen PGR & ward updates',
      ta: 'சான்றிதழ்கள், சொத்து வரி, புகார் பதிவு & வார்டு சேவைகள்'
    },
    url: 'https://chennaicorporation.gov.in/gcc/online-services/',
    urlLabel: 'chennaicorporation.gov.in/gcc/online-services/'
  },
  {
    id: 'cmwssb-portal',
    title: {
      en: 'CMWSSB (Chennai Metro Water) Portal',
      ta: 'CMWSSB (சென்னை குடிநீர் வாரியம்) தளம்'
    },
    subtitle: {
      en: 'Water supply schedules, tanker bookings & sewerage updates',
      ta: 'குடிநீர் விநியோகம், லாரி முன்பதிவு & கழிவுநீர் தகவல்கள்'
    },
    url: 'https://cmwssb.tn.gov.in/',
    urlLabel: 'cmwssb.tn.gov.in'
  }
];

export interface CivicHelplineItem {
  label: Record<Locale, string>;
  number: string;
  tel: string;
  note: Record<Locale, string>;
}

export const CIVIC_HELPLINES: CivicHelplineItem[] = [
  {
    label: { en: 'GCC Civic Helpline', ta: 'GCC புகார் எண்' },
    number: '1913',
    tel: '1913',
    note: { en: 'Roads, drains, lights, waste', ta: 'சாலை, வடிகால், விளக்கு, குப்பை' }
  },
  {
    label: { en: 'CMWSSB Water & Sewage', ta: 'CMWSSB குடிநீர் & கழிவுநீர்' },
    number: '1916',
    tel: '1916',
    note: { en: '24×7 water / sewage issues', ta: '24×7 குடிநீர் / கழிவுநீர்' }
  },
  {
    label: { en: 'TNPDCL Minnagam', ta: 'TNPDCL மின்னகம்' },
    number: '94987 94987',
    tel: '9498794987',
    note: { en: 'Power cuts & leaning poles', ta: 'மின்வெட்டு & மின்கம்பம்' }
  },
  {
    label: { en: 'CM Helpline (Non-GCC)', ta: 'முதல்வர் உதவி (ஊராட்சி)' },
    number: '1100',
    tel: '1100',
    note: { en: 'Perumbakkam / Medavakkam', ta: 'பெரும்பாக்கம் / மேடவாக்கம்' }
  },
  {
    label: { en: 'Emergency (ERSS)', ta: 'அவசர உதவி (ERSS)' },
    number: '112',
    tel: '112',
    note: { en: 'Immediate safety hazards', ta: 'உடனடி பாதுகாப்பு ஆபத்து' }
  }
];

export function formatIssueForClipboard(params: {
  id?: string;
  category: string;
  title: string;
  area: string;
  ward: string;
  zone: string;
  lat: number;
  lng: number;
  description: string;
  date: string;
}): string {
  const lines = [
    params.id ? `Issue ID: ${params.id}` : null,
    `Category: ${params.category}`,
    `Title: ${params.title || '—'}`,
    `Location: ${params.area} (${params.ward}, ${params.zone})`,
    `Coordinates: ${params.lat.toFixed(5)}, ${params.lng.toFixed(5)}`,
    `Date: ${params.date}`,
    `Description: ${params.description || '—'}`
  ].filter(Boolean);
  return lines.join('\n');
}

/**
 * Tailored 3-step portal filing checklist for Guided Handoff (EN & தமிழ்).
 */
export function getPortalChecklistSteps(
  portalId: OfficialPortal['id'],
  category: CategoryKey,
  ward: string,
  locale: Locale
): string[] {
  const isTa = locale === 'ta';
  const wardLabel = ward || (isTa ? 'வார்டு 190 / 191' : 'Ward 190 / 191');

  if (portalId === 'cmwssb') {
    return isTa
      ? [
          'அதிகாரப்பூர்வ படிவத்தைத் திற என்பதைத் தட்டவும் (விவரங்கள் தானாக நகலெடுக்கப்படும்).',
          `CMWSSB தளத்தில் ${wardLabel} மற்றும் குடிநீர்/கழிவுநீர் வகையைத் தேர்ந்தெடுக்கவும்.`,
          'நகலெடுத்த விவரங்களை ஒட்டி உங்கள் புகைப்படத்தை இணைத்துச் சமர்ப்பிக்கவும்.'
        ]
      : [
          'Tap Open official form (your details copy automatically).',
          `Select water / sewer complaint type and ${wardLabel} on the CMWSSB portal.`,
          'Paste the copied details and attach your photo before submitting.'
        ];
  }

  if (portalId === 'tnpdcl') {
    return isTa
      ? [
          'அதிகாரப்பூர்வ படிவத்தைத் திற என்பதைத் தட்டவும் (விவரங்கள் தானாக நகலெடுக்கப்படும்).',
          'TNPDCL தளத்தில் உங்கள் சேவை எண் (SC No) மற்றும் மின்வெட்டு வகையைத் தேர்ந்தெடுக்கவும்.',
          'நகலெடுத்த விவரங்களை ஒட்டி, அவசர உதவிக்கு மின்னகம் 94987 94987 அழைக்கவும்.'
        ]
      : [
          'Tap Open official form (your details copy automatically).',
          'Enter your EB service number (if handy) and pick the power-issue category.',
          'Paste the copied details & attach your photo (or call Minnagam 94987 94987).'
        ];
  }

  if (portalId === 'stm_pu') {
    return isTa
      ? [
          'அதிகாரப்பூர்வ படிவத்தைத் திற என்பதைத் தட்டவும் (விவரங்கள் தானாக நகலெடுக்கப்படும்).',
          'முதல்வரின் முகவரி (CM Helpline) தளத்தில் செங்கல்பட்டு மாவட்டம் & ஊராட்சியைத் தேர்ந்தெடுக்கவும்.',
          'நகலெடுத்த விவரங்களை ஒட்டி உங்கள் புகைப்படத்தை இணைத்துச் சமர்ப்பிக்கவும்.'
        ]
      : [
          'Tap Open official form (your details copy automatically).',
          'Choose Chengalpattu District & St. Thomas Mount PU on CM Helpline (1100).',
          'Paste the copied details and attach your photo before submitting.'
        ];
  }

  if (portalId === 'emergency') {
    return isTa
      ? [
          'ஆபத்தான இடத்திலிருந்து விலகி உடனடியாக 112 (ERSS) அழைக்கவும்.',
          'உள்ளூர் புகாரைப் பதிவு செய்ய கீழே உள்ள அதிகாரப்பூர்வ படிவத்தைத் திறக்கவும்.',
          `${wardLabel} இடத்தையும் புகைப்படத்தையும் இணைத்துத் தொடர் நடவடிக்கை எண் பெறவும்.`
        ]
      : [
          'Move clear of the hazard and call 112 (ERSS) immediately.',
          'Tap Open official form below to log a formal complaint with the agency.',
          `Select ${wardLabel}, paste your details, and attach your photo.`
        ];
  }

  // Default: GCC PGR
  const catHintEn: Partial<Record<CategoryKey, string>> = {
    pothole: 'Road / Pothole',
    drainage: 'Storm Water Drain',
    streetlight: 'Street Light',
    garbage: 'Solid Waste / Garbage',
    footpath: 'Road / Footpath'
  };
  const catLabel = catHintEn[category] ?? 'the matching category';

  return isTa
    ? [
        'அதிகாரப்பூர்வ படிவத்தைத் திற என்பதைத் தட்டவும் (விவரங்கள் தானாக நகலெடுக்கப்படும்).',
        `GCC PGR தளத்தில் பொருந்தும் புகார் வகையையும் ${wardLabel} ஐயும் தேர்ந்தெடுக்கவும்.`,
        'விவரங்களை ஒட்டி உங்கள் புகைப்படத்தை இணைத்துச் சமர்ப்பிக்கவும்.'
      ]
    : [
        'Tap Open official form (your details copy automatically).',
        `Pick ${catLabel} & ${wardLabel} on the GCC PGR portal.`,
        'Paste the details & attach your photo.'
      ];
}
