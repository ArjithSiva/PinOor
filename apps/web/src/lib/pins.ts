import type { Category, CategoryKey, Complaint, Locale, StatusKey } from '@/types/domain';

export interface StatusMeta {
  key: StatusKey;
  color: string;
  softBg: string;
  borderColor: string;
  textColor: string;
  ring: 'solid' | 'half' | 'dashed' | 'tick' | 'exclamation' | 'double' | 'hidden';
  en: string;
  ta: string;
  shapeEn: string;
  shapeTa: string;
}

export const STATUS_META: Record<StatusKey, StatusMeta> = {
  open: {
    key: 'open',
    color: '#9B2C2C',
    softBg: '#FBEAEA',
    borderColor: '#B45A5A',
    textColor: '#7A1E1E',
    ring: 'solid',
    en: 'Open',
    ta: 'திறந்துள்ளது',
    shapeEn: 'Solid brick-red ring',
    shapeTa: 'முழு செங்கல்-சிவப்பு வளையம்'
  },
  in_progress: {
    key: 'in_progress',
    color: '#8A5A00',
    softBg: '#FDF3DC',
    borderColor: '#C59129',
    textColor: '#5C3D00',
    ring: 'half',
    en: 'In progress',
    ta: 'நடைபெறுகிறது',
    shapeEn: 'Half amber ring',
    shapeTa: 'அரை ஆம்பர் வளையம்'
  },
  awaiting_confirmation: {
    key: 'awaiting_confirmation',
    color: '#1B5E3A',
    softBg: '#E7F3EC',
    borderColor: '#5A9474',
    textColor: '#13472B',
    ring: 'dashed',
    en: 'Awaiting confirmation',
    ta: 'உறுதிப்படுத்தல் தேவை',
    shapeEn: 'Dashed green ring',
    shapeTa: 'இடைவிட்ட பச்சை வளையம்'
  },
  confirmed: {
    key: 'confirmed',
    color: '#1B5E3A',
    softBg: '#E7F3EC',
    borderColor: '#5A9474',
    textColor: '#13472B',
    ring: 'tick',
    en: 'Confirmed',
    ta: 'உறுதிப்படுத்தப்பட்டது',
    shapeEn: 'Green ring with tick',
    shapeTa: 'டிக் குறியுடன் பச்சை வளையம்'
  },
  under_appeal: {
    key: 'under_appeal',
    color: '#9B2C2C',
    softBg: '#FBEAEA',
    borderColor: '#B45A5A',
    textColor: '#7A1E1E',
    ring: 'exclamation',
    en: 'Under appeal',
    ta: 'மேல்முறையீட்டில்',
    shapeEn: 'Red ring with ! mark',
    shapeTa: '! குறியுடன் சிவப்பு வளையம்'
  },
  reopened: {
    key: 'reopened',
    color: '#9B2C2C',
    softBg: '#FBEAEA',
    borderColor: '#B45A5A',
    textColor: '#7A1E1E',
    ring: 'double',
    en: 'Reopened',
    ta: 'மீண்டும் திறக்கப்பட்டது',
    shapeEn: 'Double red ring',
    shapeTa: 'இரட்டை சிவப்பு வளையம்'
  },
  rejected: {
    key: 'rejected',
    color: '#4B5560',
    softBg: '#ECEBE8',
    borderColor: '#9AA5B1',
    textColor: '#36414C',
    ring: 'hidden',
    en: 'Rejected / duplicate',
    ta: 'நிராகரிக்கப்பட்டது / நகல்',
    shapeEn: 'Dashed grey ring',
    shapeTa: 'இடைவிட்ட சாம்பல் வளையம்'
  }
};

export const CATEGORIES: Record<CategoryKey, Category> = {
  pothole: { key: 'pothole', icon: 'pothole', department: 'Roads', en: 'Pothole', ta: 'சாலை குழி' },
  drainage: { key: 'drainage', icon: 'drainage', department: 'Stormwater Drains', en: 'Drainage', ta: 'வடிகால்' },
  streetlight: { key: 'streetlight', icon: 'streetlight', department: 'Electrical', en: 'Streetlight', ta: 'தெருவிளக்கு' },
  garbage: { key: 'garbage', icon: 'garbage', department: 'Solid Waste', en: 'Garbage', ta: 'குப்பை' },
  water: { key: 'water', icon: 'water', department: 'Water Supply', en: 'Water supply', ta: 'குடிநீர்' },
  power: { key: 'power', icon: 'power', department: 'Electrical', en: 'Power cut', ta: 'மின்வெட்டு' },
  hazard: { key: 'hazard', icon: 'hazard', department: 'Emergency Works', en: 'Safety hazard', ta: 'பாதுகாப்பு ஆபத்து' },
  footpath: { key: 'footpath', icon: 'footpath', department: 'Roads', en: 'Footpath', ta: 'நடைபாதை' }
};

export const CATEGORY_MEANINGS: Record<CategoryKey, { en: string; ta: string }> = {
  pothole: { en: 'Hole or broken tar on the road', ta: 'சாலையில் குழி அல்லது உடைந்த தார்' },
  drainage: { en: 'Blocked or overflowing stormwater drain', ta: 'அடைப்பு அல்லது வழியும் மழைநீர் வடிகால்' },
  streetlight: { en: 'Streetlight not working or damaged pole', ta: 'எரியாத தெருவிளக்கு அல்லது பழுதடைந்த கம்பம்' },
  garbage: { en: 'Uncollected waste or overflowing bin', ta: 'அகற்றப்படாத குப்பை அல்லது நிரம்பிய தொட்டி' },
  water: { en: 'No drinking water, low pressure, or pipe leak', ta: 'குடிநீர் இல்லை, குறைந்த அழுத்தம் அல்லது குழாய் கசிவு' },
  power: { en: 'Electricity outage or low voltage on street', ta: 'மின் தடை அல்லது குறைந்த மின்னழுத்தம்' },
  hazard: { en: 'Open manhole, live wire, fallen tree (urgent)', ta: 'திறந்த மேன்ஹோல், மின்கம்பி, விழுந்த மரம் (அவசரம்)' },
  footpath: { en: 'Broken slabs or blocked walking path', ta: 'உடைந்த நடைபாதை அல்லது பாதை அடைப்பு' }
};

// Uniform 1.75 stroke inline SVG category paths for map pins (zero emojis, zero animations)
export const CATEGORY_ICON_PATHS: Record<CategoryKey, string> = {
  pothole:
    '<path d="M3 16c2.5-1.5 5.5-2 9-2s6.5.5 9 2"/><path d="M6.5 14.3L8.5 18.5h7l2-4.2"/><path d="M12 6v4"/><path d="M9.5 8.5L12 11l2.5-2.5"/>',
  drainage:
    '<path d="M4 6h16"/><path d="M4 10h16"/><path d="M6 10v8"/><path d="M10 10v8"/><path d="M14 10v8"/><path d="M18 10v8"/><path d="M4 18h16"/>',
  streetlight:
    '<path d="M8 21V6a3 3 0 0 1 3-3h3"/><path d="M14 3l4 3h-5l1-3Z"/><path d="M14 9v1.5"/><path d="M5 21h6"/>',
  garbage:
    '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  water:
    '<path d="M12 3.5C9.5 7.5 6 11.2 6 14.5a6 6 0 0 0 12 0c0-3.3-3.5-7-6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  power: '<path d="M13 2.5L5.5 13h5.5l-1 8.5L18.5 11H13V2.5Z"/>',
  hazard: '<path d="M12 3.5L21 19H3L12 3.5Z"/><path d="M12 9.5v4.5"/><path d="M12 16.5h.01"/>',
  footpath: '<path d="M4 17h16"/><path d="M6 17l2.5-10h7L18 17"/><path d="M12 7v10"/><path d="M8.5 12h7"/>'
};

export function formatVoteBadge(count: number): string {
  return count >= 100 ? '99+' : String(count);
}

export function getPinDimensions(votes: number) {
  if (votes >= 25) return { hit: 56, disc: 44, r: 19, icon: 18 };
  if (votes >= 10) return { hit: 50, disc: 38, r: 16, icon: 16 };
  return { hit: 46, disc: 34, r: 14.5, icon: 15 };
}

export function getStatusLabel(status: StatusKey, locale: Locale): string {
  return locale === 'ta' ? STATUS_META[status].ta : STATUS_META[status].en;
}

export function getCategoryLabel(category: CategoryKey, locale: Locale): string {
  return locale === 'ta' ? CATEGORIES[category].ta : CATEGORIES[category].en;
}

/**
 * Pure hand-built inline SVG status pin (Civic Calm palette — zero neon, zero animations).
 */
export function createPinSvg(
  issue: Pick<Complaint, 'status' | 'category' | 'votes'>,
  opts: { selected?: boolean; size?: number; hideVoteBadge?: boolean } = {}
): string {
  const status = STATUS_META[issue.status];
  const cat = CATEGORIES[issue.category];
  const dims = opts.size
    ? { hit: opts.size, disc: opts.size * 0.78, r: opts.size * 0.35, icon: Math.round(opts.size * 0.4) }
    : getPinDimensions(issue.votes);

  const cx = dims.hit / 2;
  const cy = dims.hit / 2;
  const r = dims.r;
  const ringColor = status.color;
  const discBg = '#FFFFFF';
  const iconColor = '#1A1F24';

  let ringSvg = '';
  if (status.ring === 'solid') {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>`;
  } else if (status.ring === 'half') {
    const circ = 2 * Math.PI * r;
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="#D9D2C5" stroke-width="3.2"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${ringColor}" stroke-width="3.4" stroke-dasharray="${(circ / 2).toFixed(2)} ${(circ / 2).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`;
  } else if (status.ring === 'dashed') {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2" stroke-dasharray="4.5 3.2"/>`;
  } else if (status.ring === 'tick') {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>
      <g transform="translate(${cx}, ${cy + r - 2})">
        <circle cx="0" cy="0" r="6.5" fill="${status.color}" stroke="#FFFFFF" stroke-width="1.5"/>
        <path d="M-2.8 0l1.9 2 3.8-4" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>`;
  } else if (status.ring === 'exclamation') {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>
      <g transform="translate(${cx}, ${cy + r - 2})">
        <circle cx="0" cy="0" r="6.5" fill="#9B2C2C" stroke="#FFFFFF" stroke-width="1.5"/>
        <path d="M0-3v3.5" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="0" cy="2.9" r="0.9" fill="#FFFFFF"/>
      </g>`;
  } else if (status.ring === 'double') {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="none" stroke="${ringColor}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 1.2}" fill="${discBg}" stroke="${ringColor}" stroke-width="2.4"/>`;
  } else {
    ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="2.6" stroke-dasharray="3 3"/>`;
  }

  const selRing = opts.selected
    ? `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="#0F5257" stroke-width="2.4" stroke-dasharray="3 2"/>`
    : '';

  const iconSize = dims.icon;
  const ix = cx - iconSize / 2;
  const iy = cy - iconSize / 2;
  const iconMarkup = `<svg x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${CATEGORY_ICON_PATHS[cat.icon]}</svg>`;

  if (opts.hideVoteBadge) {
    return `<svg class="pinor-pin-svg" width="${dims.hit}" height="${dims.hit}" viewBox="0 0 ${dims.hit} ${dims.hit}" role="img" aria-label="${cat.en}, ${status.en}">${selRing}${ringSvg}${iconMarkup}</svg>`;
  }

  const label = formatVoteBadge(issue.votes);
  const badgeW = label.length >= 3 ? 25 : label.length === 2 ? 21 : 17;
  const badgeH = 15;
  const bx = dims.hit - badgeW + 2;
  const by = 1;

  const badgeSvg = `<g>
    <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="4" fill="#1A1F24" stroke="#FFFFFF" stroke-width="1.4"/>
    <text x="${bx + badgeW / 2}" y="${by + 10.8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF" style="font-variant-numeric:tabular-nums;">${label}</text>
  </g>`;

  return `<svg class="pinor-pin-svg" width="${dims.hit}" height="${dims.hit}" viewBox="0 0 ${dims.hit} ${dims.hit}" role="img" aria-label="${cat.en}, ${status.en}, ${issue.votes} votes">${selRing}${ringSvg}${iconMarkup}${badgeSvg}</svg>`;
}

export function createReportPinSvg(): string {
  return `<svg class="pinor-pin-svg" width="44" height="54" viewBox="0 0 44 54" role="img" aria-label="Selected report location">
    <path d="M22 3C12.06 3 4 10.84 4 20.5 4 32.1 22 47 22 47S40 32.1 40 20.5C40 10.84 31.94 3 22 3Z" fill="#0F5257" stroke="#FFFFFF" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="22" cy="20.5" r="9.5" fill="#F2A93B"/>
    <path d="M22 15.5v10M17 20.5h10" stroke="#1A1F24" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

export function createClusterSvg(count: number): string {
  const size = 48;
  const c = size / 2;
  return `<svg class="pinor-cluster-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${count} grouped issues">
    <polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="#0F5257" stroke="#FFFFFF" stroke-width="2.5"/>
    <text x="${c}" y="${c}" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="700" fill="#FFFFFF" style="font-variant-numeric:tabular-nums;">${count}</text>
    <text x="${c}" y="${size - 9}" text-anchor="middle" font-size="6.5" font-weight="700" letter-spacing="0.06em" fill="#FAF8F4">GRP</text>
  </svg>`;
}

export function createLegendRingSvg(statusKey: StatusKey): string {
  const s = STATUS_META[statusKey];
  const color = s.color;
  if (s.ring === 'half') {
    const c = 2 * Math.PI * 8;
    return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="#D9D2C5" stroke-width="2.6"/>
      <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="${(c / 2).toFixed(2)} ${(c / 2).toFixed(2)}" transform="rotate(-90 11 11)"/>
    </svg>`;
  }
  if (s.ring === 'dashed' || s.ring === 'hidden') {
    return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="3.5 2.5"/>
    </svg>`;
  }
  if (s.ring === 'double') {
    return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="9" fill="none" stroke="${color}" stroke-width="1.8"/>
      <circle cx="11" cy="11" r="5.5" fill="none" stroke="${color}" stroke-width="1.8"/>
    </svg>`;
  }
  if (s.ring === 'tick') {
    return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.5"/>
      <path d="M7.5 11.2l2.3 2.3 4.8-5" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  if (s.ring === 'exclamation') {
    return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.5"/>
      <path d="M11 7v5" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="11" cy="14.8" r="1.1" fill="${color}"/>
    </svg>`;
  }
  return `<svg width="20" height="20" viewBox="0 0 22 22" aria-hidden="true">
    <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6"/>
  </svg>`;
}
