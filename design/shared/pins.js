/**
 * PinOor Stage 1 — Hand-built inline SVG map pins, distinct clusters,
 * and offline-ready SVG/CSS sample photo placeholder frames.
 */
(function (global) {
  'use strict';

  function formatVoteBadge(count) {
    if (count >= 100) return '99+';
    return String(count);
  }

  /**
   * Pin size steps per spec:
   *  - base (< 10 votes): 44px tap target, 32px disc
   *  - step 1 (10–24 votes): 50px tap target, 38px disc
   *  - step 2 (>= 25 votes): 56px tap target, 44px disc
   */
  function getPinDimensions(votes) {
    if (votes >= 25) return { hit: 56, disc: 44, r: 19, icon: 18 };
    if (votes >= 10) return { hit: 50, disc: 38, r: 16, icon: 16 };
    return { hit: 44, disc: 32, r: 13.5, icon: 14 };
  }

  function createPinSvg(issue, opts) {
    const o = opts || {};
    const status = global.PinOorData.STATUS_META[issue.status] || global.PinOorData.STATUS_META.open;
    const cat = global.PinOorData.CATEGORIES[issue.category] || global.PinOorData.CATEGORIES.pothole;
    const isDark = Boolean(o.dark);
    const isSelected = Boolean(o.selected);
    const dims = getPinDimensions(issue.votes);

    const cx = dims.hit / 2;
    const cy = dims.hit / 2;
    const r = dims.r;
    const ringColor = isDark ? status.colorDark : status.color;
    const discBg = isDark ? '#111827' : '#FFFFFF';
    const iconColor = isDark ? '#F8FAFC' : '#0F172A';
    const badgeBg = isDark ? '#F8FAFC' : '#0F172A';
    const badgeText = isDark ? '#0F172A' : '#FFFFFF';
    const badgeStroke = isDark ? '#0F172A' : '#FFFFFF';

    let ringSvg = '';
    if (status.ring === 'solid') {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>`;
    } else if (status.ring === 'half') {
      const circ = 2 * Math.PI * r;
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${isDark ? '#334155' : '#CBD5E1'}" stroke-width="3.2"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${isDark ? '#FACC15' : '#CA8A04'}" stroke-width="3.4" stroke-dasharray="${(circ / 2).toFixed(2)} ${(circ / 2).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`;
    } else if (status.ring === 'dashed') {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2" stroke-dasharray="4.5 3.2"/>`;
    } else if (status.ring === 'tick') {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>
        <g transform="translate(${cx - 1}, ${cy + r - 3})">
          <circle cx="0" cy="0" r="6.5" fill="${status.color}" stroke="${badgeStroke}" stroke-width="1.5"/>
          <path d="M-2.8 0l1.9 2 3.8-4" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        </g>`;
    } else if (status.ring === 'exclamation') {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="3.2"/>
        <g transform="translate(${cx - 1}, ${cy + r - 3})">
          <circle cx="0" cy="0" r="6.5" fill="#DC2626" stroke="${badgeStroke}" stroke-width="1.5"/>
          <path d="M0-3v3.5" fill="none" stroke="#FFFFFF" stroke-width="1.9" stroke-linecap="round"/>
          <circle cx="0" cy="2.9" r="0.9" fill="#FFFFFF"/>
        </g>`;
    } else if (status.ring === 'double') {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="none" stroke="${ringColor}" stroke-width="2"/>
        <circle cx="${cx}" cy="${cy}" r="${r - 0.8}" fill="${discBg}" stroke="${ringColor}" stroke-width="2.4"/>`;
    } else {
      ringSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${discBg}" stroke="${ringColor}" stroke-width="2.4" stroke-dasharray="3 3" opacity="0.82"/>`;
    }

    const selRing = isSelected
      ? `<circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="none" stroke="${isDark ? '#FFFFFF' : '#0F172A'}" stroke-width="2" stroke-dasharray="2 2"/>`
      : '';

    const iconSize = dims.icon;
    const ix = cx - iconSize / 2;
    const iy = cy - iconSize / 2;
    const iconMarkup = `<svg x="${ix}" y="${iy}" width="${iconSize}" height="${iconSize}" viewBox="0 0 24 24" fill="none" stroke="${iconColor}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${global.PinOorIcons.inner(cat.icon)}</svg>`;

    const label = formatVoteBadge(issue.votes);
    const badgeW = label.length >= 3 ? 25 : label.length === 2 ? 21 : 17;
    const badgeH = 15;
    const bx = dims.hit - badgeW + 2;
    const by = 1;

    const badgeSvg = `
      <g>
        <rect x="${bx}" y="${by}" width="${badgeW}" height="${badgeH}" rx="4" fill="${badgeBg}" stroke="${badgeStroke}" stroke-width="1.4"/>
        <text x="${bx + badgeW / 2}" y="${by + 10.8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${badgeText}" style="font-variant-numeric:tabular-nums;">${label}</text>
      </g>`;

    return `<svg class="pinor-pin-svg" width="${dims.hit}" height="${dims.hit}" viewBox="0 0 ${dims.hit} ${dims.hit}" role="img" aria-label="${cat.en}, ${status.en}, ${issue.votes} votes">
      ${selRing}
      ${ringSvg}
      ${iconMarkup}
      ${badgeSvg}
    </svg>`;
  }

  /**
   * Clusters use a stacked octagonal/diamond geometry so "4 issues here"
   * is never confused with a circular pin or rectangular vote badge.
   */
  function createClusterSvg(count, opts) {
    const o = opts || {};
    const isDark = Boolean(o.dark);
    const accent = o.accent || (isDark ? '#F8FAFC' : '#0F172A');
    const bg = isDark ? '#1E293B' : '#0F172A';
    const fg = '#FFFFFF';
    const stroke = isDark ? '#94A3B8' : '#FFFFFF';
    const size = 48;
    const c = size / 2;

    return `<svg class="pinor-cluster-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${count} issues clustered here">
      <polygon points="15,4 33,4 44,15 44,33 33,44 15,44 4,33 4,15" fill="${bg}" stroke="${stroke}" stroke-width="2.2"/>
      <polygon points="17,8 31,8 40,17 40,31 31,40 17,40 8,31 8,17" fill="none" stroke="${accent}" stroke-width="1.2" opacity="0.55"/>
      <text x="${c}" y="${c + 1}" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="700" fill="${fg}" style="font-variant-numeric:tabular-nums;">${count}</text>
      <text x="${c}" y="${size - 9}" text-anchor="middle" font-size="6.5" font-weight="600" letter-spacing="0.06em" fill="#CBD5E1">GRP</text>
    </svg>`;
  }

  /**
   * Hand-coded inline SVG sample photo frame.
   * Supports: "before", "after", "none" (service issue optional photo).
   */
  function renderPhotoFrame(mode, issue, lang) {
    const t = global.PinOorData.I18N[lang] || global.PinOorData.I18N.en;
    const cat = global.PinOorData.CATEGORIES[issue.category] || global.PinOorData.CATEGORIES.pothole;
    const catLabel = lang === 'ta' ? cat.ta : cat.en;

    if (mode === 'none') {
      return `<div class="photo-frame photo-frame--none" role="img" aria-label="${t.noPhotoLabel}">
        <div class="photo-frame__empty">
          ${global.PinOorIcons.svg('cameraOff', { size: 24 })}
          <span>${t.noPhotoLabel}</span>
          <span class="photo-frame__meta">${issue.captureMeta}</span>
        </div>
      </div>`;
    }

    const isAfter = mode === 'after';
    const label = isAfter ? t.afterLabel : t.beforeLabel;
    const bg = isAfter ? '#E2ECE6' : '#ECE6DE';
    const road = isAfter ? '#64748B' : '#78716C';
    const mark = isAfter ? '#15803D' : '#B91C1C';

    const scene = isAfter
      ? `<rect x="0" y="96" width="320" height="84" fill="${road}"/>
         <line x1="0" y1="138" x2="320" y2="138" stroke="#E2E8F0" stroke-width="3" stroke-dasharray="18 14"/>
         <rect x="86" y="106" width="148" height="46" rx="6" fill="#475569" stroke="#CBD5E1" stroke-width="1.5"/>
         <path d="M148 129l8 8 16-18" fill="none" stroke="#86EFAC" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<rect x="0" y="96" width="320" height="84" fill="${road}"/>
         <line x1="0" y1="138" x2="320" y2="138" stroke="#E2E8F0" stroke-width="3" stroke-dasharray="18 14"/>
         <ellipse cx="160" cy="134" rx="58" ry="20" fill="#292524" stroke="${mark}" stroke-width="2.2" stroke-dasharray="6 4"/>
         <ellipse cx="160" cy="137" rx="38" ry="11" fill="#1C1917"/>`;

    return `<figure class="photo-frame photo-frame--${mode}">
      <div class="photo-frame__art">
        <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="320" height="180" fill="${bg}"/>
          <rect x="20" y="28" width="66" height="68" fill="#CBD5E1"/>
          <rect x="102" y="42" width="52" height="54" fill="#94A3B8" opacity="0.55"/>
          <rect x="182" y="34" width="76" height="62" fill="#CBD5E1" opacity="0.75"/>
          <rect x="272" y="50" width="34" height="46" fill="#94A3B8" opacity="0.45"/>
          ${scene}
        </svg>
        <span class="photo-frame__tag">${label} · ${catLabel}</span>
      </div>
      <figcaption class="photo-frame__meta">${issue.captureMeta}</figcaption>
    </figure>`;
  }

  /**
   * Status legend SVG swatch (shows exact ring cue without a pin icon).
   */
  function createLegendRingSvg(statusKey, isDark) {
    const s = global.PinOorData.STATUS_META[statusKey];
    const color = isDark ? s.colorDark : s.color;
    if (s.ring === 'half') {
      const c = 2 * Math.PI * 8;
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${isDark ? '#334155' : '#CBD5E1'}" stroke-width="2.6"/>
        <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="${(c / 2).toFixed(2)} ${(c / 2).toFixed(2)}" transform="rotate(-90 11 11)"/>
      </svg>`;
    }
    if (s.ring === 'dashed') {
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="3.5 2.5"/>
      </svg>`;
    }
    if (s.ring === 'double') {
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="9" fill="none" stroke="${color}" stroke-width="1.8"/>
        <circle cx="11" cy="11" r="5.5" fill="none" stroke="${color}" stroke-width="1.8"/>
      </svg>`;
    }
    if (s.ring === 'tick') {
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.5"/>
        <path d="M7.5 11.2l2.3 2.3 4.8-5" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }
    if (s.ring === 'exclamation') {
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.5"/>
        <path d="M11 7v5" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="11" cy="14.8" r="1.1" fill="${color}"/>
      </svg>`;
    }
    if (s.ring === 'hidden') {
      return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="2.5 2.5"/>
      </svg>`;
    }
    return `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <circle cx="11" cy="11" r="8" fill="none" stroke="${color}" stroke-width="2.6"/>
    </svg>`;
  }

  global.PinOorPins = {
    formatVoteBadge,
    getPinDimensions,
    createPinSvg,
    createClusterSvg,
    renderPhotoFrame,
    createLegendRingSvg
  };
})(window);
