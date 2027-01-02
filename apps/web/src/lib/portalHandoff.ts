import type { CategoryKey, Complaint, Locale, OfficialPortalKey, OfficialRefRecord } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';
import { buildIssueShareUrl } from '@/lib/shareLink';

export interface OfficialPortalOption {
  id: OfficialPortalKey;
  nameEn: string;
  nameTa: string;
  url: string;
  helpline?: string;
  hintEn: string;
  hintTa: string;
  categories: CategoryKey[];
}

export const ALL_OFFICIAL_PORTALS: OfficialPortalOption[] = [
  {
    id: 'gcc_pgr',
    nameEn: 'GCC PGR Portal',
    nameTa: 'GCC புகார் தளம்',
    url: 'https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints',
    helpline: '1913',
    hintEn: 'Roads, potholes, garbage, streetlights, stormwater drains, footpath',
    hintTa: 'சாலை, குழி, குப்பை, தெருவிளக்கு, வடிகால், நடைபாதை',
    categories: ['pothole', 'garbage', 'streetlight', 'drainage', 'footpath', 'hazard']
  },
  {
    id: 'namma_chennai',
    nameEn: 'Namma Chennai',
    nameTa: 'நம்ம சென்னை',
    url: 'https://chennaicorporation.gov.in/gcc/online-services/',
    helpline: '1913',
    hintEn: 'Official GCC civic app & online services for Ward 190 & 191',
    hintTa: 'வார்டு 190 & 191-க்கான GCC அதிகாரப்பூர்வ சேவைகள்',
    categories: ['pothole', 'garbage', 'streetlight', 'drainage', 'footpath']
  },
  {
    id: 'gcc_whatsapp',
    nameEn: 'GCC WhatsApp',
    nameTa: 'GCC வாட்ஸ்அப்',
    url: 'https://wa.me/919445061913',
    helpline: '94450 61913',
    hintEn: 'Send pre-filled text & photo straight on WhatsApp',
    hintTa: 'புகார் விவரம் மற்றும் படத்தை வாட்ஸ்அப்பில் நேரடியாக அனுப்பவும்',
    categories: ['pothole', 'garbage', 'streetlight', 'drainage', 'footpath', 'hazard']
  },
  {
    id: 'cmwssb',
    nameEn: 'CMWSSB (Water / Sewage)',
    nameTa: 'குடிநீர் வாரியம் (CMWSSB)',
    url: 'https://cms-cmwssb.tn.gov.in/',
    helpline: '1916',
    hintEn: 'Drinking water supply, low pressure, pipe leaks, sewage',
    hintTa: 'குடிநீர் விநியோகம், குழாய் கசிவு, கழிவுநீர்',
    categories: ['water', 'drainage']
  },
  {
    id: 'tnpdcl',
    nameEn: 'TNPDCL / Minnagam',
    nameTa: 'மின்சார வாரியம் (TNPDCL)',
    url: 'https://www.tnpdcl.org/en/tnpdcl/forms/grievence/',
    helpline: '94987 94987',
    hintEn: 'Power outages, damaged poles, dangling wires',
    hintTa: 'மின்வெட்டு, பழுதடைந்த மின்கம்பம், தாழ்வான மின்கம்பி',
    categories: ['power', 'hazard']
  },
  {
    id: 'cm_helpline',
    nameEn: 'CM Helpline (1100)',
    nameTa: 'முதல்வர் உதவி (1100)',
    url: 'https://cmhelpline.tnega.org/portal/en/home',
    helpline: '1100',
    hintEn: 'Escalations and unresolved civic grievances (ERSS 112 for emergencies)',
    hintTa: 'தீர்க்கப்படாத புகார்களை மேல்முறையீடு செய்ய (அவசரத்திற்கு 112)',
    categories: ['hazard']
  }
];

export function getPortalMeta(id: OfficialPortalKey): OfficialPortalOption {
  return ALL_OFFICIAL_PORTALS.find((p) => p.id === id) || ALL_OFFICIAL_PORTALS[0];
}

export function getRecommendedPortals(category: CategoryKey): {
  recommended: OfficialPortalOption[];
  others: OfficialPortalOption[];
} {
  const recommended = ALL_OFFICIAL_PORTALS.filter((p) => p.categories.includes(category));
  const recIds = new Set(recommended.map((r) => r.id));
  const others = ALL_OFFICIAL_PORTALS.filter((p) => !recIds.has(p.id));
  return {
    recommended: recommended.length > 0 ? recommended : [ALL_OFFICIAL_PORTALS[0], ALL_OFFICIAL_PORTALS[2]],
    others
  };
}

export function normalizeOfficialRef(ref?: OfficialRefRecord | string): OfficialRefRecord | null {
  if (!ref) return null;
  if (typeof ref === 'string') {
    const trimmed = ref.trim();
    if (!trimmed) return null;
    return {
      portal: 'gcc_pgr',
      referenceId: trimmed,
      filedAt: ''
    };
  }
  if (!ref.referenceId?.trim()) return null;
  return ref;
}

export function formatOfficialPortalLabel(portal: OfficialPortalKey, locale: Locale): string {
  const meta = getPortalMeta(portal);
  return locale === 'ta' ? meta.nameTa : meta.nameEn;
}

export function buildComplaintPacket(
  pin: Pick<Complaint, 'id' | 'title' | 'category' | 'ward' | 'zone' | 'area' | 'lat' | 'lng' | 'description' | 'date'>,
  opts: { reporterName?: string; street?: string; shareUrl?: string } = {}
): string {
  const mapsUrl = `https://maps.google.com/?q=${pin.lat.toFixed(5)},${pin.lng.toFixed(5)}`;
  const lines = [
    `Civic Issue Report — ${pin.ward}, ${pin.zone || 'Zone 14 (Perungudi)'}, Chennai`,
    `Issue: ${pin.title}`,
    `Category: ${CATEGORIES[pin.category].en}`,
    `Location: ${opts.street ? `${opts.street}, ` : ''}${pin.area}, Pallikaranai`,
    `GPS: ${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)}`,
    `Google Maps: ${mapsUrl}`,
    pin.description && pin.description !== pin.title ? `Details: ${pin.description}` : '',
    opts.reporterName ? `Reported by: ${opts.reporterName}` : '',
    `PinOor ID: ${pin.id} (${pin.date})`,
    opts.shareUrl ? `View pin: ${opts.shareUrl}` : ''
  ].filter(Boolean);
  return lines.join('\n');
}

export function buildGccWhatsAppDeepLink(packet: string): string {
  return `https://wa.me/919445061913?text=${encodeURIComponent(packet)}`;
}

export function getPortalUrlForLocale(portal: OfficialPortalOption, locale: Locale): string {
  if (portal.id === 'cm_helpline' && locale === 'ta') {
    return 'https://cmhelpline.tnega.org/portal/ta/home';
  }
  return portal.url;
}

export function buildSafePinShareUrl(pin: Complaint): string {
  return buildIssueShareUrl(pin);
}

export async function shareComplaintWithPhoto(
  pin: Complaint,
  packet: string
): Promise<'shared_with_photo' | 'shared_text' | 'copied' | 'cancelled'> {
  if (typeof navigator === 'undefined') return 'copied';

  const photoUrl = pin.evidence?.[0]?.url;
  if (typeof navigator.share === 'function' && photoUrl) {
    try {
      const res = await fetch(photoUrl);
      if (res.ok) {
        const blob = await res.blob();
        const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
        const file = new File([blob], `pinoor-${pin.id}.${ext}`, { type: blob.type || 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `PinOor — ${pin.title}`,
            text: packet,
            files: [file]
          });
          return 'shared_with_photo';
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
      // Fall through to text share
    }
  }

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `PinOor — ${pin.title}`,
        text: packet
      });
      return 'shared_text';
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return 'cancelled';
    }
  }

  try {
    await navigator.clipboard.writeText(packet);
  } catch {
    // ignore
  }
  return 'copied';
}

export async function downloadPhotoForUpload(photoUrl: string, pinId: string): Promise<boolean> {
  try {
    const res = await fetch(photoUrl);
    if (!res.ok) return false;
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = `pinoor-${pinId}.jpg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
    return true;
  } catch {
    return false;
  }
}
