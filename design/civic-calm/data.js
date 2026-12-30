/* Grounded data from apps/web/src/lib/pins.ts and apps/web/src/data/officialPortals.ts */

const ICONS = {
  home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
  map: '<path d="M9 4L3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Z"/><path d="M9 4v13"/><path d="M15 6.5v13"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  list: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
  inbox: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5.5 5h13L21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6L5.5 5Z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 0 1 4.5 1.5c0 1.5-2 2-2 3.5"/><path d="M12 17.5h.01"/>',
  back: '<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>',
  pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/>',
  camera: '<path d="M4 7h3l2-2h6l2 2h3v12H4V7Z"/><circle cx="12" cy="13" r="3.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 3.5L21 19H3L12 3.5Z"/><path d="M12 9.5v4.5"/><path d="M12 16.5h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 6a2 2 0 0 1 2-2Z"/>',
  shield: '<path d="M12 3l8 3.5v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9v-6L12 3Z"/><path d="M9 12l2 2 4-4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4L10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  flag: '<path d="M5 3v18"/><path d="M5 4h11l-2 4 2 4H5"/>',
  thumb: '<path d="M7 11v9H4v-9h3Z"/><path d="M7 11l4-7a2 2 0 0 1 3.5 1.3L14 10h5a2 2 0 0 1 1.9 2.6l-1.5 5.5A2 2 0 0 1 17.5 20H7"/>',
  printer: '<path d="M7 8V3h10v5"/><path d="M6 17H4v-6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v6h-2"/><rect x="7" y="14" width="10" height="7"/>',
  upload: '<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5"/><path d="M12 16V6"/><path d="M17 16v-8"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  // 8 Categories matching apps/web/src/lib/pins.ts
  pothole: '<path d="M3 16c2.5-1.5 5.5-2 9-2s6.5.5 9 2"/><path d="M6.5 14.3L8.5 18.5h7l2-4.2"/><path d="M12 6v4"/><path d="M9.5 8.5L12 11l2.5-2.5"/>',
  drainage: '<path d="M4 6h16"/><path d="M4 10h16"/><path d="M6 10v8"/><path d="M10 10v8"/><path d="M14 10v8"/><path d="M18 10v8"/><path d="M4 18h16"/>',
  streetlight: '<path d="M8 21V6a3 3 0 0 1 3-3h3"/><path d="M14 3l4 3h-5l1-3Z"/><path d="M14 9v1.5"/><path d="M5 21h6"/>',
  garbage: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  water: '<path d="M12 3.5C9.5 7.5 6 11.2 6 14.5a6 6 0 0 0 12 0c0-3.3-3.5-7-6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  power: '<path d="M13 2.5L5.5 13h5.5l-1 8.5L18.5 11H13V2.5Z"/>',
  hazard: '<path d="M12 3.5L21 19H3L12 3.5Z"/><path d="M12 9.5v4.5"/><path d="M12 16.5h.01"/>',
  footpath: '<path d="M4 17h16"/><path d="M6 17l2.5-10h7L18 17"/><path d="M12 7v10"/><path d="M8.5 12h7"/>'
};

function ico(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
}

const CATEGORIES = [
  {
    key: 'pothole',
    en: 'Pothole',
    ta: 'சாலை குழி',
    meaningEn: 'Hole or broken tar on the road',
    meaningTa: 'சாலையில் குழி அல்லது உடைந்த தார்',
    agencyEn: 'GCC Roads Dept (1913)',
    agencyTa: 'GCC சாலைத் துறை (1913)',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints'
  },
  {
    key: 'drainage',
    en: 'Drainage',
    ta: 'வடிகால்',
    meaningEn: 'Blocked or overflowing stormwater drain',
    meaningTa: 'அடைப்பு அல்லது வழியும் மழைநீர் வடிகால்',
    agencyEn: 'GCC Stormwater Drains (1913)',
    agencyTa: 'GCC மழைநீர் வடிகால் (1913)',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints'
  },
  {
    key: 'streetlight',
    en: 'Streetlight',
    ta: 'தெருவிளக்கு',
    meaningEn: 'Streetlight not working or damaged pole',
    meaningTa: 'எரியாத தெருவிளக்கு அல்லது பழுதடைந்த கம்பம்',
    agencyEn: 'GCC Electrical Dept (1913)',
    agencyTa: 'GCC மின் துறை (1913)',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints'
  },
  {
    key: 'garbage',
    en: 'Garbage',
    ta: 'குப்பை',
    meaningEn: 'Uncollected waste or overflowing bin',
    meaningTa: 'அகற்றப்படாத குப்பை அல்லது நிரம்பிய தொட்டி',
    agencyEn: 'GCC Solid Waste Dept (1913)',
    agencyTa: 'GCC திடக்கழிவுத் துறை (1913)',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints'
  },
  {
    key: 'water',
    en: 'Water supply',
    ta: 'குடிநீர்',
    meaningEn: 'No drinking water, low pressure, or pipe leak',
    meaningTa: 'குடிநீர் இல்லை, குறைந்த அழுத்தம் அல்லது குழாய் கசிவு',
    agencyEn: 'CMWSSB / Metro Water (1916)',
    agencyTa: 'CMWSSB / குடிநீர் வாரியம் (1916)',
    url: 'https://cms-cmwssb.tn.gov.in/'
  },
  {
    key: 'power',
    en: 'Power cut',
    ta: 'மின்வெட்டு',
    meaningEn: 'Electricity outage or low voltage on street',
    meaningTa: 'மின் தடை அல்லது குறைந்த மின்னழுத்தம்',
    agencyEn: 'TNPDCL / TANGEDCO (94987 94987)',
    agencyTa: 'TNPDCL / மின் வாரியம் (94987 94987)',
    url: 'https://www.tnpdcl.org/'
  },
  {
    key: 'hazard',
    en: 'Safety hazard',
    ta: 'பாதுகாப்பு ஆபத்து',
    meaningEn: 'Open manhole, live wire, fallen tree (urgent)',
    meaningTa: 'திறந்த மேன்ஹோல், மின்கம்பி, விழுந்த மரம் (அவசரம்)',
    agencyEn: 'ERSS 112 + GCC Emergency (1913)',
    agencyTa: 'அவசரம் 112 + GCC (1913)',
    url: 'https://112.gov.in'
  },
  {
    key: 'footpath',
    en: 'Footpath',
    ta: 'நடைபாதை',
    meaningEn: 'Broken slabs or blocked walking path',
    meaningTa: 'உடைந்த நடைபாதை அல்லது பாதை அடைப்பு',
    agencyEn: 'GCC Roads Dept (1913)',
    agencyTa: 'GCC சாலைத் துறை (1913)',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints'
  }
];

const STATUSES = [
  {
    key: 'open',
    en: 'Open',
    ta: 'திறந்துள்ளது',
    shapeEn: 'Solid brick-red ring',
    shapeTa: 'முழு செங்கல்-சிவப்பு வளையம்',
    meaningEn: 'Newly reported and waiting for action.',
    meaningTa: 'புதிதாக பதிவு செய்யப்பட்டது; நடவடிக்கைக்கு காத்திருக்கிறது.',
    color: '#9B2C2C',
    ring: 'solid'
  },
  {
    key: 'in_progress',
    en: 'In progress',
    ta: 'நடைபெறுகிறது',
    shapeEn: 'Half amber ring',
    shapeTa: 'அரை ஆம்பர் வளையம்',
    meaningEn: 'Assigned and repair work has started.',
    meaningTa: 'பணி ஒதுக்கப்பட்டு வேலை நடைபெறுகிறது.',
    color: '#8A5A00',
    ring: 'half'
  },
  {
    key: 'awaiting_confirmation',
    en: 'Awaiting confirmation',
    ta: 'உறுதிப்படுத்தல் தேவை',
    shapeEn: 'Dashed green ring',
    shapeTa: 'இடைவிட்ட பச்சை வளையம்',
    meaningEn: 'Fix reported — please check and confirm.',
    meaningTa: 'சரிசெய்யப்பட்டதாக தகவல்; நேரில் சரிபார்க்கவும்.',
    color: '#1B5E3A',
    ring: 'dashed'
  },
  {
    key: 'confirmed',
    en: 'Confirmed',
    ta: 'உறுதிப்படுத்தப்பட்டது',
    shapeEn: 'Green ring with tick',
    shapeTa: 'டிக் குறியுடன் பச்சை வளையம்',
    meaningEn: 'Residents confirmed the issue is fixed. Archived after 30 days.',
    meaningTa: 'சரிசெய்யப்பட்டது உறுதிசெய்யப்பட்டது. 30 நாளுக்குப் பின் காப்பகம்.',
    color: '#1B5E3A',
    ring: 'tick'
  },
  {
    key: 'under_appeal',
    en: 'Under appeal',
    ta: 'மேல்முறையீட்டில்',
    shapeEn: 'Red ring with ! mark',
    shapeTa: '! குறியுடன் சிவப்பு வளையம்',
    meaningEn: 'A resident marked the issue as still not fixed.',
    meaningTa: 'இன்னும் சரிசெய்யப்படவில்லை என தெரிவிக்கப்பட்டது.',
    color: '#9B2C2C',
    ring: 'exclamation'
  },
  {
    key: 'reopened',
    en: 'Reopened',
    ta: 'மீண்டும் திறக்கப்பட்டது',
    shapeEn: 'Double red ring',
    shapeTa: 'இரட்டை சிவப்பு வளையம்',
    meaningEn: 'Reopened after appeal or recurring problem.',
    meaningTa: 'மேல்முறையீடு அல்லது மீண்டும் ஏற்பட்டதால் திறக்கப்பட்டது.',
    color: '#9B2C2C',
    ring: 'double'
  },
  {
    key: 'rejected',
    en: 'Rejected / duplicate',
    ta: 'நிராகரிக்கப்பட்டது / நகல்',
    shapeEn: 'Dashed grey ring',
    shapeTa: 'இடைவிட்ட சாம்பல் வளையம்',
    meaningEn: 'Duplicate or invalid report (hidden by default).',
    meaningTa: 'நகல் அல்லது செல்லாத புகார் (மறைக்கப்பட்டுள்ளது).',
    color: '#4B5560',
    ring: 'grey'
  }
];

function statusPinSvg(statusKey, catKey = 'pothole', size = 44) {
  const s = STATUSES.find((x) => x.key === statusKey) || STATUSES[0];
  const c = size / 2;
  const r = size * 0.36;
  let ring = '';
  if (s.ring === 'solid') {
    ring = `<circle cx="${c}" cy="${c}" r="${r}" fill="#FFFFFF" stroke="${s.color}" stroke-width="3.2"/>`;
  } else if (s.ring === 'half') {
    const circ = 2 * Math.PI * r;
    ring = `<circle cx="${c}" cy="${c}" r="${r}" fill="#FFFFFF" stroke="#D9D2C5" stroke-width="3.2"/>
            <circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${s.color}" stroke-width="3.4" stroke-dasharray="${(circ / 2).toFixed(1)} ${(circ / 2).toFixed(1)}" transform="rotate(-90 ${c} ${c})"/>`;
  } else if (s.ring === 'dashed' || s.ring === 'grey') {
    ring = `<circle cx="${c}" cy="${c}" r="${r}" fill="#FFFFFF" stroke="${s.color}" stroke-width="3" stroke-dasharray="4 3"/>`;
  } else if (s.ring === 'double') {
    ring = `<circle cx="${c}" cy="${c}" r="${r + 2.5}" fill="none" stroke="${s.color}" stroke-width="2"/>
            <circle cx="${c}" cy="${c}" r="${r - 1.5}" fill="#FFFFFF" stroke="${s.color}" stroke-width="2.4"/>`;
  } else if (s.ring === 'tick') {
    ring = `<circle cx="${c}" cy="${c}" r="${r}" fill="#FFFFFF" stroke="${s.color}" stroke-width="3"/>
            <circle cx="${c}" cy="${c + r}" r="6.5" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.5"/>
            <path d="M${c - 2.8} ${c + r}l1.9 2 3.5-3.8" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>`;
  } else {
    ring = `<circle cx="${c}" cy="${c}" r="${r}" fill="#FFFFFF" stroke="${s.color}" stroke-width="3"/>
            <circle cx="${c}" cy="${c + r}" r="6.5" fill="${s.color}" stroke="#FFFFFF" stroke-width="1.5"/>
            <path d="M${c} ${c + r - 3}v3.2" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round"/>
            <circle cx="${c}" cy="${c + r + 2.5}" r="0.8" fill="#FFFFFF"/>`;
  }
  const iconSz = Math.round(size * 0.42);
  const offset = c - iconSz / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${catKey}, ${s.en}">
    ${ring}
    <svg x="${offset}" y="${offset}" width="${iconSz}" height="${iconSz}" viewBox="0 0 24 24" fill="none" stroke="#1A1F24" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${ICONS[catKey] || ICONS.pothole}</svg>
  </svg>`;
}

function clusterSvg(count = 4) {
  return `<svg width="48" height="48" viewBox="0 0 48 48" role="img" aria-label="${count} grouped issues">
    <polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="#0F5257" stroke="#FFFFFF" stroke-width="2.5"/>
    <text x="24" y="24" text-anchor="middle" dominant-baseline="middle" font-size="15" font-weight="700" fill="#FFFFFF">${count}</text>
    <text x="24" y="38" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.06em" fill="#FAF8F4">GRP</text>
  </svg>`;
}

function statusBadge(statusKey, lang = 'en') {
  const s = STATUSES.find((x) => x.key === statusKey) || STATUSES[0];
  const label = lang === 'ta' ? s.ta : s.en;
  const mark =
    s.ring === 'tick' ? 'check' :
    s.ring === 'exclamation' ? 'alert' :
    s.ring === 'half' ? 'clock' : 'pin';
  return `<span class="status-badge status-${s.key}">${ico(mark, 16)}<span>${label}</span></span>`;
}

// Verified official contacts from apps/web/src/data/officialPortals.ts
const VERIFIED_CONTACTS = [
  {
    nameEn: 'Greater Chennai Corporation (GCC)',
    nameTa: 'பெருநகர சென்னை மாநகராட்சி (GCC)',
    coversEn: 'Roads, stormwater drains, streetlights, garbage & footpaths (Wards 190 & 191)',
    coversTa: 'சாலைகள், மழைநீர் வடிகால், தெருவிளக்கு, குப்பை, நடைபாதை (வார்டு 190 & 191)',
    helpline: '1913',
    whatsapp: '94450 61913',
    links: [
      { labelEn: 'Register complaint (PGR)', labelTa: 'புகார் பதிவு (PGR)', url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints' },
      { labelEn: 'Track status (PGR)', labelTa: 'நிலை அறி (PGR)', url: 'https://gccservices.chennaicorporation.gov.in/pgr' },
      { labelEn: 'GCC WhatsApp', labelTa: 'GCC வாட்ஸ்அப்', url: 'https://wa.me/919445061913' },
      { labelEn: 'GCC Online Services', labelTa: 'GCC இணைய சேவைகள்', url: 'https://chennaicorporation.gov.in/gcc/online-services/' }
    ]
  },
  {
    nameEn: 'CMWSSB (Chennai Metro Water)',
    nameTa: 'CMWSSB (சென்னை குடிநீர் வாரியம்)',
    coversEn: 'Drinking water supply, sewage blocks & tanker bookings',
    coversTa: 'குடிநீர் விநியோகம், கழிவுநீர் அடைப்பு, டேங்கர் பதிவு',
    helpline: '1916',
    links: [
      { labelEn: 'Water / sewage complaint', labelTa: 'குடிநீர் / கழிவுநீர் புகார்', url: 'https://cms-cmwssb.tn.gov.in/' },
      { labelEn: 'CMWSSB Services', labelTa: 'CMWSSB சேவைகள்', url: 'https://cmwssb.tn.gov.in/' }
    ]
  },
  {
    nameEn: 'TNPDCL / TANGEDCO (Electricity)',
    nameTa: 'TNPDCL / மின்சார வாரியம்',
    coversEn: 'Power cuts, street cable faults & EB Quick Pay',
    coversTa: 'மின்வெட்டு, கம்பி பழுது, மின் கட்டணம்',
    helpline: '94987 94987',
    links: [
      { labelEn: 'Electricity grievance', labelTa: 'மின்சார புகார்', url: 'https://www.tnpdcl.org/' }
    ]
  },
  {
    nameEn: 'CM Helpline / Mudhalvarin Mugavari',
    nameTa: 'முதல்வரின் முகவரி / உதவி மையம்',
    coversEn: 'Escalation & non-GCC neighbouring panchayat issues',
    coversTa: 'மேல்முறையீடு & அருகிலுள்ள ஊராட்சி புகார்கள்',
    helpline: '1100',
    links: [
      { labelEn: 'CM Helpline Portal', labelTa: 'முதல்வர் உதவி இணையம்', url: 'https://cmhelpline.tnega.org/portal/en/home' }
    ]
  },
  {
    nameEn: 'Emergency Response (ERSS)',
    nameTa: 'அவசர உதவி மையம் (ERSS)',
    coversEn: 'Immediate danger: open manhole, live wire, fallen tree',
    coversTa: 'உடனடி ஆபத்து: திறந்த மேன்ஹோல், மின்கம்பி, விழுந்த மரம்',
    helpline: '112',
    links: [
      { labelEn: 'ERSS 112 Portal', labelTa: 'ERSS 112 இணையம்', url: 'https://112.gov.in' }
    ]
  }
];

// 3 Non-Neon PWA Icon & Favicon Proposals (Civic Calm #0F5257, #FAF8F4, #F2A93B ONLY)
const ICON_PROPOSALS = [
  {
    id: 'A',
    nameEn: 'Teal Pin on Warm Cream (Recommended)',
    nameTa: 'இளமஞ்சள் பின்னணியில் டீல் பின் (பரிந்துரை)',
    descEn: 'Clean deep teal location pin with amber center dot on warm off-white rounded square. Highest clarity even at 16×16 favicon.',
    descTa: '16×16 அளவிலும் தெளிவாகத் தெரியும் எளிய வடிவம்.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
      <rect width="192" height="192" rx="40" fill="#FAF8F4"/>
      <path d="M96 30C63.4 30 37 56.1 37 88.4c0 39.2 59 73.6 59 73.6s59-34.4 59-73.6C155 56.1 128.6 30 96 30Z" fill="#0F5257"/>
      <circle cx="96" cy="87" r="22" fill="#F2A93B"/>
    </svg>`
  },
  {
    id: 'B',
    nameEn: 'Bold Cream Pin on Deep Teal',
    nameTa: 'ஆழமான டீல் பின்னணியில் கிரீம் பின்',
    descEn: 'High-contrast home-screen tile with cream pin silhouette and amber center ring.',
    descTa: 'தொலைபேசி திரையில் எளிதில் அடையாளம் காணக்கூடிய ஆழமான டீல் நிறம்.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
      <rect width="192" height="192" rx="40" fill="#0F5257"/>
      <path d="M96 32C64.5 32 39 57.3 39 88.5c0 37.8 57 71.5 57 71.5s57-33.7 57-71.5C153 57.3 127.5 32 96 32Z" fill="#FAF8F4"/>
      <circle cx="96" cy="87" r="20" fill="#0F5257"/>
      <circle cx="96" cy="87" r="10" fill="#F2A93B"/>
    </svg>`
  },
  {
    id: 'C',
    nameEn: 'Monogram "P" Pin',
    nameTa: '"P" எழுத்து பின் வடிவம்',
    descEn: 'Minimal geometric P formed inside a calm rounded-square badge for instant PinOor recognition.',
    descTa: 'PinOor பெயரைக் குறிக்கும் எளிய "P" வடிவம்.',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
      <rect width="192" height="192" rx="40" fill="#0F5257"/>
      <path d="M68 148V50h36c21 0 36 13.5 36 33s-15 33-36 33H88v32H68Z" fill="#FAF8F4"/>
      <circle cx="103" cy="83" r="13" fill="#F2A93B"/>
    </svg>`
  }
];

const SAMPLE_ITEMS = [
  {
    id: 'PIN-DEMO-1',
    titleEn: 'Deep pothole near Oil Mill junction',
    titleTa: 'ஆயில் மில் சந்திப்பு அருகே ஆழமான குழி',
    cat: 'pothole',
    status: 'open',
    ward: 'Ward 190',
    area: 'Pallikaranai',
    votes: 14,
    ageDays: 4
  },
  {
    id: 'PIN-DEMO-2',
    titleEn: 'Stormwater drain blocked after rain',
    titleTa: 'மழைக்குப் பின் மழைநீர் வடிகால் அடைப்பு',
    cat: 'drainage',
    status: 'in_progress',
    ward: 'Ward 190',
    area: 'Ambal Nagar',
    votes: 9,
    ageDays: 6
  },
  {
    id: 'PIN-DEMO-3',
    titleEn: 'Streetlight out near temple street',
    titleTa: 'கோயில் தெருவில் தெருவிளக்கு எரியவில்லை',
    cat: 'streetlight',
    status: 'awaiting_confirmation',
    ward: 'Ward 191',
    area: 'Jalladianpet',
    votes: 6,
    ageDays: 9
  },
  {
    id: 'PIN-DEMO-4',
    titleEn: 'Broken footpath slab near bus stop',
    titleTa: 'பேருந்து நிறுத்தம் அருகே உடைந்த நடைபாதை',
    cat: 'footpath',
    status: 'confirmed',
    ward: 'Ward 191',
    area: 'Sai Ganesh Nagar',
    votes: 11,
    ageDays: 38,
    archived: true
  }
];
