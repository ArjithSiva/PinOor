/**
 * PinOor Stage 1 — Shared interactive state & Leaflet clustering controller.
 * Each concept supplies its own layout, CSS, and render hooks.
 */
(function (global) {
  'use strict';

  function getParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (_) {
      return null;
    }
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function createApp(config) {
    const {
      mapElementId,
      clusterAccent,
      onRender,
      onSelectIssue
    } = config;

    const initialTheme = getParam('theme') === 'dark' ? 'dark' : (getParam('theme') === 'light' ? 'light' : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    const initialLang = getParam('lang') === 'ta' ? 'ta' : 'en';
    const initialState = ['normal', 'empty', 'loading', 'offline', 'error'].includes(getParam('state')) ? getParam('state') : 'normal';
    const initialDetail = getParam('detail') || null;

    const state = {
      theme: initialTheme,
      lang: initialLang,
      viewState: initialState, // normal | empty | loading | offline | error
      complaints: global.PinOorData.createInitialComplaints(),
      upvotedIds: new Set(),
      search: '',
      statusFilter: 'all',
      categoryFilter: 'all',
      showRejected: false,
      overdueOnly: false,
      hazardsOnly: false,
      selectedId: initialDetail,
      appealDraftOpenId: null,
      appealDraftReason: '',
      lastBumpedId: null,
      reportToast: false
    };

    document.documentElement.setAttribute('data-theme', state.theme);
    document.documentElement.setAttribute('lang', state.lang === 'ta' ? 'ta' : 'en');

    // Initialize Leaflet map centered on Chennai (showing T. Nagar cluster + surrounding wards)
    const map = global.L.map(mapElementId, {
      center: [13.042, 80.238],
      zoom: 12,
      minZoom: 11,
      maxZoom: 18,
      zoomControl: true
    });

    global.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
    }).addTo(map);

    const markerLayer = global.L.layerGroup().addTo(map);

    function t(key) {
      const dict = global.PinOorData.I18N[state.lang] || global.PinOorData.I18N.en;
      return dict[key] || global.PinOorData.I18N.en[key] || key;
    }

    function getTitle(issue) {
      if (state.lang === 'ta' && issue.titleTa) return issue.titleTa;
      return issue.title;
    }

    function getFilteredComplaints() {
      if (state.viewState === 'empty') return [];
      const q = state.search.trim().toLowerCase();
      return state.complaints.filter((item) => {
        if (!state.showRejected && item.status === 'rejected') return false;
        if (state.statusFilter !== 'all' && item.status !== state.statusFilter) return false;
        if (state.categoryFilter !== 'all' && item.category !== state.categoryFilter) return false;
        if (state.overdueOnly && !item.overdue) return false;
        if (state.hazardsOnly && !item.safetyHazard) return false;
        if (q) {
          const hay = `${item.id} ${item.title} ${item.titleTa || ''} ${item.area} ${item.ward} ${item.zone} ${item.department}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
    }

    /**
     * Deterministic pixel-grid clustering so the 4 Pondy Bazaar issues cluster cleanly
     * at default city zoom (12) and uncluster cleanly as the user zooms in.
     */
    function computeClusters(items) {
      const zoom = map.getZoom();
      if (zoom >= 15) {
        return items.map((item) => ({ type: 'single', item }));
      }
      const radiusPx = zoom <= 12 ? 46 : 36;
      const visited = new Set();
      const clusters = [];

      const projected = items.map((item) => ({
        item,
        pt: map.latLngToContainerPoint([item.lat, item.lng])
      }));

      for (let i = 0; i < projected.length; i++) {
        const seed = projected[i];
        if (visited.has(seed.item.id)) continue;
        visited.add(seed.item.id);
        const group = [seed.item];
        let sumLat = seed.item.lat;
        let sumLng = seed.item.lng;

        for (let j = i + 1; j < projected.length; j++) {
          const cand = projected[j];
          if (visited.has(cand.item.id)) continue;
          const dx = seed.pt.x - cand.pt.x;
          const dy = seed.pt.y - cand.pt.y;
          if (Math.hypot(dx, dy) <= radiusPx) {
            visited.add(cand.item.id);
            group.push(cand.item);
            sumLat += cand.item.lat;
            sumLng += cand.item.lng;
          }
        }

        if (group.length === 1) {
          clusters.push({ type: 'single', item: group[0] });
        } else {
          clusters.push({
            type: 'cluster',
            count: group.length,
            items: group,
            lat: sumLat / group.length,
            lng: sumLng / group.length
          });
        }
      }
      return clusters;
    }

    function renderMarkers() {
      markerLayer.clearLayers();
      if (state.viewState === 'loading' || state.viewState === 'error') return;

      const items = getFilteredComplaints();
      const clusters = computeClusters(items);
      const isDark = state.theme === 'dark';

      clusters.forEach((node) => {
        if (node.type === 'cluster') {
          const svg = global.PinOorPins.createClusterSvg(node.count, {
            dark: isDark,
            accent: clusterAccent
          });
          const icon = global.L.divIcon({
            className: 'pinor-marker-icon',
            html: `<button type="button" class="pinor-marker-btn" aria-label="${node.count} ${t('issuesCount')} in this area. Zoom in." title="${node.count} ${t('issuesCount')} — click to zoom">${svg}</button>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          });
          const marker = global.L.marker([node.lat, node.lng], { icon });
          marker.on('click', () => {
            const bounds = global.L.latLngBounds(node.items.map((it) => [it.lat, it.lng]));
            map.fitBounds(bounds.pad(0.45), { maxZoom: 16, animate: !prefersReducedMotion() });
          });
          marker.addTo(markerLayer);
        } else {
          const item = node.item;
          const dims = global.PinOorPins.getPinDimensions(item.votes);
          let svg = global.PinOorPins.createPinSvg(item, {
            dark: isDark,
            selected: state.selectedId === item.id
          });
          if (state.lastBumpedId === item.id) {
            svg = svg.replace('class="pinor-pin-svg"', 'class="pinor-pin-svg is-bumped"');
          }
          const icon = global.L.divIcon({
            className: 'pinor-marker-icon',
            html: `<button type="button" class="pinor-marker-btn" data-issue-id="${item.id}" aria-label="${escapeHtml(getTitle(item))} (${item.votes} ${t('votes')})" style="width:${dims.hit}px;height:${dims.hit}px;">${svg}</button>`,
            iconSize: [0, 0],
            iconAnchor: [0, 0]
          });
          const marker = global.L.marker([item.lat, item.lng], { icon, zIndexOffset: state.selectedId === item.id ? 600 : item.safetyHazard ? 200 : 0 });
          marker.on('click', () => selectIssue(item.id, false));
          marker.addTo(markerLayer);
        }
      });

      state.lastBumpedId = null;
    }

    function prefersReducedMotion() {
      return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function invalidateMap() {
      setTimeout(() => {
        try { map.invalidateSize({ animate: false }); } catch (_) {}
      }, 60);
    }

    function renderAll() {
      renderMarkers();
      if (typeof onRender === 'function') onRender(api);
    }

    function selectIssue(id, panTo) {
      state.selectedId = id;
      state.appealDraftOpenId = null;
      state.appealDraftReason = '';
      if (panTo && id) {
        const found = state.complaints.find((c) => c.id === id);
        if (found) {
          map.setView([found.lat, found.lng], Math.max(map.getZoom(), 15), { animate: !prefersReducedMotion() });
        }
      }
      renderAll();
      if (typeof onSelectIssue === 'function') onSelectIssue(id, api);
    }

    function setTheme(theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
      renderAll();
      invalidateMap();
    }

    function toggleTheme() {
      setTheme(state.theme === 'dark' ? 'light' : 'dark');
    }

    function setLang(lang) {
      state.lang = lang === 'ta' ? 'ta' : 'en';
      document.documentElement.setAttribute('lang', state.lang);
      renderAll();
    }

    function toggleLang() {
      setLang(state.lang === 'en' ? 'ta' : 'en');
    }

    function setViewState(viewState) {
      state.viewState = viewState;
      renderAll();
      invalidateMap();
    }

    function setSearch(value) {
      state.search = value;
      renderAll();
    }

    function setStatusFilter(value) {
      state.statusFilter = value;
      renderAll();
    }

    function setCategoryFilter(value) {
      state.categoryFilter = value;
      renderAll();
    }

    function toggleRejected() {
      state.showRejected = !state.showRejected;
      renderAll();
    }

    function toggleOverdue() {
      state.overdueOnly = !state.overdueOnly;
      renderAll();
    }

    function toggleHazards() {
      state.hazardsOnly = !state.hazardsOnly;
      renderAll();
    }

    function clearFilters() {
      state.search = '';
      state.statusFilter = 'all';
      state.categoryFilter = 'all';
      state.overdueOnly = false;
      state.hazardsOnly = false;
      state.showRejected = false;
      if (state.viewState === 'empty') state.viewState = 'normal';
      renderAll();
    }

    function upvote(id) {
      const item = state.complaints.find((c) => c.id === id);
      if (!item) return;
      if (state.upvotedIds.has(id)) {
        state.upvotedIds.delete(id);
        item.votes = Math.max(0, item.votes - 1);
      } else {
        state.upvotedIds.add(id);
        item.votes += 1;
      }
      state.lastBumpedId = id;
      renderAll();
    }

    function confirmFixed(id) {
      const item = state.complaints.find((c) => c.id === id);
      if (!item || item.status !== 'awaiting_confirmation') return;
      item.status = 'confirmed';
      item.overdue = false;
      item.events.push({
        date: '2026-12-25',
        status: 'confirmed',
        note: 'Confirmed fixed by citizen (demo action).'
      });
      state.lastBumpedId = id;
      renderAll();
    }

    function openAppealForm(id) {
      state.appealDraftOpenId = id;
      state.appealDraftReason = '';
      renderAll();
    }

    function cancelAppealForm() {
      state.appealDraftOpenId = null;
      state.appealDraftReason = '';
      renderAll();
    }

    function submitAppeal(id, reason) {
      const item = state.complaints.find((c) => c.id === id);
      if (!item) return;
      const trimmed = (reason || '').trim();
      if (!trimmed) return false;
      item.status = 'under_appeal';
      item.events.push({
        date: '2026-12-25',
        status: 'under_appeal',
        note: `Not fixed (sample appeal): ${trimmed}`
      });
      state.appealDraftOpenId = null;
      state.appealDraftReason = '';
      state.lastBumpedId = id;
      renderAll();
      return true;
    }

    function resetDemo() {
      state.complaints = global.PinOorData.createInitialComplaints();
      state.upvotedIds.clear();
      state.appealDraftOpenId = null;
      state.appealDraftReason = '';
      state.viewState = 'normal';
      state.reportToast = false;
      renderAll();
      invalidateMap();
    }

    function triggerReportPreview() {
      state.reportToast = true;
      renderAll();
      setTimeout(() => {
        state.reportToast = false;
        if (typeof onRender === 'function') onRender(api);
      }, 3200);
    }

    function renderDetailHtml(issue) {
      if (!issue) {
        return `<div class="detail-empty">
          ${global.PinOorIcons.svg('pin', { size: 28 })}
          <p>${escapeHtml(t('selectHint'))}</p>
        </div>`;
      }
      const status = global.PinOorData.STATUS_META[issue.status];
      const cat = global.PinOorData.CATEGORIES[issue.category];
      const statusLabel = state.lang === 'ta' ? status.ta : status.en;
      const catLabel = state.lang === 'ta' ? cat.ta : cat.en;
      const isUpvoted = state.upvotedIds.has(issue.id);
      const canVerify = issue.status === 'awaiting_confirmation';
      const showAppealForm = state.appealDraftOpenId === issue.id;

      let photosHtml = '';
      if (issue.photoMode === 'before_after') {
        photosHtml = `<div class="photo-grid">
          ${global.PinOorPins.renderPhotoFrame('before', issue, state.lang)}
          ${global.PinOorPins.renderPhotoFrame('after', issue, state.lang)}
        </div>`;
      } else if (issue.photoMode === 'before') {
        photosHtml = global.PinOorPins.renderPhotoFrame('before', issue, state.lang);
      } else {
        photosHtml = global.PinOorPins.renderPhotoFrame('none', issue, state.lang);
      }

      const ageText = issue.ageDays === 0 ? t('today') : `${issue.ageDays}${t('daysAgo')}`;
      const translationBadge = (state.lang === 'ta' && issue.titleTa && issue.translationSample)
        ? `<span class="meta-flag">${escapeHtml(t('sampleTranslation'))}</span>`
        : '';

      const eventsHtml = issue.events.map((ev) => {
        const es = global.PinOorData.STATUS_META[ev.status] || status;
        const esLabel = state.lang === 'ta' ? es.ta : es.en;
        return `<li class="timeline-item">
          <span class="timeline-ring">${global.PinOorPins.createLegendRingSvg(ev.status, state.theme === 'dark')}</span>
          <div class="timeline-body">
            <div class="timeline-top">
              <strong>${escapeHtml(esLabel)}</strong>
              <span class="tabular timeline-date">${escapeHtml(ev.date)}</span>
            </div>
            <p>${escapeHtml(ev.note)}</p>
          </div>
        </li>`;
      }).join('');

      const appealFormHtml = showAppealForm ? `
        <form class="appeal-form" data-appeal-form="${issue.id}">
          <label for="appeal-reason-${issue.id}">${escapeHtml(t('appealReasonLabel'))}</label>
          <textarea id="appeal-reason-${issue.id}" rows="3" required placeholder="${escapeHtml(t('appealReasonPlaceholder'))}">${escapeHtml(state.appealDraftReason)}</textarea>
          <div class="appeal-form__actions">
            <button type="submit" class="btn btn--danger">${escapeHtml(t('submitAppeal'))}</button>
            <button type="button" class="btn btn--ghost" data-action="cancel-appeal">${escapeHtml(t('cancel'))}</button>
          </div>
        </form>` : '';

      return `
        <article class="detail-view" data-detail-id="${issue.id}">
          <div class="detail-head">
            <div class="detail-head__top">
              <span class="status-pill status-pill--${issue.status}">
                ${global.PinOorPins.createLegendRingSvg(issue.status, state.theme === 'dark')}
                <span>${escapeHtml(statusLabel)}</span>
              </span>
              <span class="detail-id tabular">${escapeHtml(issue.id)}</span>
            </div>
            <h2 class="detail-title">${escapeHtml(getTitle(issue))}</h2>
            ${translationBadge}
            <div class="detail-flags">
              <span class="meta-flag">${global.PinOorIcons.svg(cat.icon, { size: 15 })} ${escapeHtml(catLabel)}</span>
              ${issue.safetyHazard ? `<span class="meta-flag meta-flag--hazard">${global.PinOorIcons.svg('hazard', { size: 15 })} ${escapeHtml(t('hazardBadge'))}</span>` : ''}
              ${issue.overdue ? `<span class="meta-flag meta-flag--overdue">${global.PinOorIcons.svg('clock', { size: 15 })} ${escapeHtml(t('overdueBadge'))}</span>` : ''}
              ${issue.locationUnverified ? `<span class="meta-flag meta-flag--unverified">${global.PinOorIcons.svg('pin', { size: 15 })} ${escapeHtml(t('locationUnverified'))}</span>` : ''}
            </div>
          </div>

          <dl class="detail-meta">
            <div><dt>${escapeHtml(t('wardLabel'))}</dt><dd>${escapeHtml(issue.ward)} · ${escapeHtml(issue.area)}</dd></div>
            <div><dt>${escapeHtml(t('zoneLabel'))}</dt><dd>${escapeHtml(issue.zone)}</dd></div>
            <div><dt>${escapeHtml(t('departmentLabel'))}</dt><dd>${escapeHtml(issue.department)}</dd></div>
            <div><dt>${escapeHtml(t('reportedLabel'))}</dt><dd class="tabular">${escapeHtml(issue.date)} (${escapeHtml(ageText)})</dd></div>
          </dl>

          <p class="detail-desc">${escapeHtml(issue.description)}</p>

          <div class="detail-actions">
            <button type="button" class="btn btn--vote ${isUpvoted ? 'is-active' : ''}" data-action="upvote" data-id="${issue.id}" aria-pressed="${isUpvoted}">
              ${global.PinOorIcons.svg('upvote', { size: 18 })}
              <span>${escapeHtml(isUpvoted ? t('upvoted') : t('vote'))}</span>
              <span class="tabular vote-count">${issue.votes >= 100 ? '99+' : issue.votes}</span>
            </button>
            ${canVerify ? `
              <button type="button" class="btn btn--confirm" data-action="confirm" data-id="${issue.id}">
                ${global.PinOorIcons.svg('check', { size: 18 })}
                <span>${escapeHtml(t('confirmFixed'))}</span>
              </button>
              <button type="button" class="btn btn--danger-outline" data-action="open-appeal" data-id="${issue.id}">
                ${global.PinOorIcons.svg('alert', { size: 18 })}
                <span>${escapeHtml(t('notFixed'))}</span>
              </button>
            ` : ''}
          </div>
          ${appealFormHtml}

          <section class="detail-section">
            <h3>${escapeHtml(t('photosTitle'))}</h3>
            ${photosHtml}
          </section>

          <section class="detail-section">
            <h3>${escapeHtml(t('timelineTitle'))}</h3>
            <ol class="timeline">${eventsHtml}</ol>
            <p class="sample-rule-note">${escapeHtml(t('sampleRuleNote'))}</p>
          </section>
        </article>`;
    }

    function renderLegendHtml() {
      const keys = ['open', 'in_progress', 'awaiting_confirmation', 'confirmed', 'under_appeal', 'reopened', 'rejected'];
      return `<div class="legend-grid">
        ${keys.map((k) => {
          const s = global.PinOorData.STATUS_META[k];
          const label = state.lang === 'ta' ? s.ta : s.en;
          return `<div class="legend-item">
            ${global.PinOorPins.createLegendRingSvg(k, state.theme === 'dark')}
            <span>${escapeHtml(label)}</span>
          </div>`;
        }).join('')}
        <div class="legend-item legend-item--cluster">
          ${global.PinOorPins.createClusterSvg(4, { dark: state.theme === 'dark', accent: clusterAccent }).replace('width="48" height="48"', 'width="24" height="24"')}
          <span>${escapeHtml(t('clusterHint'))}</span>
        </div>
      </div>`;
    }

    function renderStateBannerHtml() {
      if (state.viewState === 'normal') return '';
      if (state.viewState === 'offline') {
        return `<div class="state-banner state-banner--offline" role="status">
          ${global.PinOorIcons.svg('wifiOff', { size: 18 })}
          <div><strong>${escapeHtml(t('offlineTitle'))}:</strong> ${escapeHtml(t('offlineBody'))}</div>
        </div>`;
      }
      if (state.viewState === 'loading') {
        return `<div class="state-overlay" role="status" aria-live="polite">
          ${global.PinOorIcons.svg('refresh', { size: 26 })}
          <h3>${escapeHtml(t('loadingTitle'))}</h3>
          <p>${escapeHtml(t('loadingBody'))}</p>
        </div>`;
      }
      if (state.viewState === 'error') {
        return `<div class="state-overlay state-overlay--error" role="alert">
          ${global.PinOorIcons.svg('alert', { size: 26 })}
          <h3>${escapeHtml(t('errorTitle'))}</h3>
          <p>${escapeHtml(t('errorBody'))}</p>
          <button type="button" class="btn btn--primary" data-action="retry-state">${escapeHtml(t('retry'))}</button>
        </div>`;
      }
      if (state.viewState === 'empty') {
        return `<div class="state-overlay">
          ${global.PinOorIcons.svg('search', { size: 26 })}
          <h3>${escapeHtml(t('emptyTitle'))}</h3>
          <p>${escapeHtml(t('emptyBody'))}</p>
          <button type="button" class="btn btn--primary" data-action="clear-filters">${escapeHtml(t('clearFilters'))}</button>
        </div>`;
      }
      return '';
    }

    function renderMockupBarHtml() {
      const states = [
        ['normal', t('stateNormal')],
        ['empty', t('stateEmpty')],
        ['loading', t('stateLoading')],
        ['offline', t('stateOffline')],
        ['error', t('stateError')]
      ];
      return `<div class="mockup-bar" role="region" aria-label="Mockup controls">
        <span class="mockup-bar__label">${escapeHtml(t('sampleBanner'))}</span>
        <div class="mockup-bar__states" role="group" aria-label="${escapeHtml(t('stateLabel'))}">
          ${states.map(([k, lbl]) => `<button type="button" class="mockup-chip ${state.viewState === k ? 'is-active' : ''}" data-action="set-state" data-state="${k}" aria-pressed="${state.viewState === k}">${escapeHtml(lbl)}</button>`).join('')}
        </div>
        <button type="button" class="mockup-reset" data-action="reset-demo">${escapeHtml(t('resetDemo'))}</button>
      </div>`;
    }

    // Event bindings for dynamic controls inside document
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      if (action === 'upvote') upvote(id);
      else if (action === 'confirm') confirmFixed(id);
      else if (action === 'open-appeal') openAppealForm(id);
      else if (action === 'cancel-appeal') cancelAppealForm();
      else if (action === 'reset-demo') resetDemo();
      else if (action === 'toggle-theme') toggleTheme();
      else if (action === 'toggle-lang') toggleLang();
      else if (action === 'set-state') setViewState(btn.getAttribute('data-state'));
      else if (action === 'retry-state') setViewState('normal');
      else if (action === 'clear-filters') clearFilters();
      else if (action === 'toggle-rejected') toggleRejected();
      else if (action === 'toggle-overdue') toggleOverdue();
      else if (action === 'toggle-hazards') toggleHazards();
      else if (action === 'report-issue') triggerReportPreview();
      else if (action === 'select-issue') selectIssue(id, true);
      else if (action === 'close-detail') selectIssue(null, false);
    });

    document.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-appeal-form]');
      if (!form) return;
      e.preventDefault();
      const id = form.getAttribute('data-appeal-form');
      const textarea = form.querySelector('textarea');
      if (textarea) {
        submitAppeal(id, textarea.value);
      }
    });

    map.on('zoomend moveend', renderMarkers);
    window.addEventListener('resize', invalidateMap);

    const api = {
      state,
      map,
      t,
      getTitle,
      escapeHtml,
      getFilteredComplaints,
      selectIssue,
      setTheme,
      toggleTheme,
      setLang,
      toggleLang,
      setViewState,
      setSearch,
      setStatusFilter,
      setCategoryFilter,
      toggleRejected,
      toggleOverdue,
      toggleHazards,
      clearFilters,
      upvote,
      confirmFixed,
      resetDemo,
      invalidateMap,
      renderDetailHtml,
      renderLegendHtml,
      renderStateBannerHtml,
      renderMockupBarHtml,
      renderAll
    };

    renderAll();
    invalidateMap();
    return api;
  }

  global.PinOorEngine = { createApp, escapeHtml };
})(window);
