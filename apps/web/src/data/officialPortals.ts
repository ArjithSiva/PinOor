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
  locale: Locale;
}): string {
  const mapUrl = `https://www.google.com/maps?q=${params.lat.toFixed(5)},${params.lng.toFixed(5)}`;
  const lines =
    params.locale === 'ta'
      ? [
          `*${params.title}* (${params.id})`,
          `இடம்: ${params.ward} · ${params.area}`,
          `நிலை: ${params.statusLabel} · ${params.votes} ஆதரவுகள்`,
          `வரைபடம்: ${mapUrl}`,
          `அதிகாரப்பூர்வ புகார் (${params.portalName}): ${params.portalUrl}`,
          `— PinOor சமூகக் கண்காணிப்பு`
        ]
      : [
          `*${params.title}* (${params.id})`,
          `Location: ${params.ward} · ${params.area}`,
          `Status: ${params.statusLabel} · ${params.votes} upvotes`,
          `Map pin: ${mapUrl}`,
          `File officially (${params.portalName}): ${params.portalUrl}`,
          `— Shared via PinOor community tracker`
        ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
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
