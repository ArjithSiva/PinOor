/**
 * PinOor Stage 1 — Shared single-stroke icon set.
 * Uniform stroke width (1.75), rounded caps/joins, no fills, no emojis.
 * Used for both map pin category icons and UI chrome icons.
 */
(function (global) {
  'use strict';

  const STROKE = 1.75;

  const PATHS = {
    // Category icons
    pothole: '<path d="M3 16c2.5-1.5 5.5-2 9-2s6.5.5 9 2"/><path d="M6.5 14.3L8.5 18.5h7l2-4.2"/><path d="M12 6v4"/><path d="M9.5 8.5L12 11l2.5-2.5"/>',
    drainage: '<path d="M4 6h16"/><path d="M4 10h16"/><path d="M6 10v8"/><path d="M10 10v8"/><path d="M14 10v8"/><path d="M18 10v8"/><path d="M4 18h16"/>',
    streetlight: '<path d="M8 21V6a3 3 0 0 1 3-3h3"/><path d="M14 3l4 3h-5l1-3Z"/><path d="M14 9v1.5"/><path d="M11.5 10.5l-.8 1.2"/><path d="M16.5 10.5l.8 1.2"/><path d="M5 21h6"/>',
    garbage: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    water: '<path d="M12 3.5C9.5 7.5 6 11.2 6 14.5a6 6 0 0 0 12 0c0-3.3-3.5-7-6-11Z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
    power: '<path d="M13 2.5L5.5 13h5.5l-1 8.5L18.5 11H13V2.5Z"/>',
    hazard: '<path d="M12 3.5L21 19H3L12 3.5Z"/><path d="M12 9.5v4.5"/><path d="M12 16.5h.01"/>',
    footpath: '<path d="M4 17h16"/><path d="M6 17l2.5-10h7L18 17"/><path d="M12 7v10"/><path d="M8.5 12h7"/>',

    // UI chrome icons
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
    filter: '<path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/>',
    close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    upvote: '<path d="M12 5l-6.5 7h4v7h5v-7h4L12 5Z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.2h.01"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5.2-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.2"/>',
    wifiOff: '<path d="M3 3l18 18"/><path d="M16.7 11.1a9.5 9.5 0 0 1 2.8 1.9"/><path d="M4.5 13a9.5 9.5 0 0 1 5.6-2.9"/><path d="M8.5 16.5a5 5 0 0 1 5.2-1.1"/><path d="M12 20h.01"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4.5h-4.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2"/><path d="M12 19v2"/><path d="M3 12h2"/><path d="M19 12h2"/><path d="M5.6 5.6l1.4 1.4"/><path d="M17 17l1.4 1.4"/><path d="M18.4 5.6L17 7"/><path d="M7 17l-1.4 1.4"/>',
    moon: '<path d="M19 14.8A7.5 7.5 0 1 1 9.2 5a6 6 0 0 0 9.8 9.8Z"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.4 3.8 5.4 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.4-3.8-8.5s1.3-6.1 3.8-8.5Z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2.5 4.5L16 13H5"/>',
    layers: '<path d="M12 3.5L3.5 8l8.5 4.5L20.5 8 12 3.5Z"/><path d="M3.5 12.5L12 17l8.5-4.5"/><path d="M3.5 16.5L12 21l8.5-4.5"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    cameraOff: '<path d="M3 3l18 18"/><path d="M10.2 6h5.3l1.5 2H20a1 1 0 0 1 1 1v7.5"/><path d="M17.5 17.5H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h2.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M20.5 16l-5-4.5-6.5 6"/>',
    shield: '<path d="M12 3l7.5 3v6c0 4.5-3.2 8-7.5 9-4.3-1-7.5-4.5-7.5-9V6L12 3Z"/>',
    external: '<path d="M14 5h5v5"/><path d="M19 5l-8 8"/><path d="M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>',
    list: '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><path d="M4 6h.01"/><path d="M4 12h.01"/><path d="M4 18h.01"/>'
  };

  function iconSvg(name, opts) {
    const o = opts || {};
    const size = o.size || 20;
    const stroke = o.stroke || STROKE;
    const cls = o.className ? ` class="${o.className}"` : '';
    const color = o.color ? ` style="color:${o.color}"` : '';
    const body = PATHS[name] || PATHS.pin;
    return `<svg${cls}${color} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  }

  function iconInner(name) {
    return PATHS[name] || PATHS.pin;
  }

  global.PinOorIcons = {
    STROKE,
    PATHS,
    svg: iconSvg,
    inner: iconInner
  };
})(window);
