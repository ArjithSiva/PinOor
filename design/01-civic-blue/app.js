(function () {
  'use strict';

  const rail = document.getElementById('cb-rail');
  const legendStrip = document.getElementById('cb-legend-strip');
  const controlsView = document.getElementById('cb-controls-view');
  const detailView = document.getElementById('cb-detail-view');
  const stateBanner = document.getElementById('cb-state-banner');
  const mapOverlay = document.getElementById('cb-map-overlay');
  const mockupBar = document.getElementById('cb-mockup-bar');
  const reportBtn = document.getElementById('cb-report-btn');
  const themeBtn = document.getElementById('cb-theme-btn');
  const langBtn = document.getElementById('cb-lang-btn');
  const sheetToggle = document.getElementById('cb-sheet-toggle');
  const toastEl = document.getElementById('cb-toast');

  let sheetCollapsed = window.innerWidth <= 820;
  if (sheetCollapsed) rail.classList.add('is-collapsed');

  function render(app) {
    const s = app.state;
    const isDark = s.theme === 'dark';
    const esc = app.escapeHtml;

    themeBtn.innerHTML = PinOorIcons.svg(isDark ? 'sun' : 'moon', { size: 18 });
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    langBtn.textContent = s.lang === 'en' ? 'தமிழ்' : 'EN';
    reportBtn.innerHTML = `${PinOorIcons.svg('plus', { size: 18 })}<span>${esc(app.t('reportIssue'))}</span>`;
    sheetToggle.textContent = sheetCollapsed ? app.t('tabFeed') : app.t('tabMap');
    sheetToggle.setAttribute('aria-expanded', String(!sheetCollapsed));

    const legendKeys = ['open', 'in_progress', 'awaiting_confirmation', 'confirmed', 'under_appeal', 'reopened'];
    legendStrip.innerHTML = legendKeys.map((k) => {
      const m = PinOorData.STATUS_META[k];
      const lbl = s.lang === 'ta' ? m.ta : m.en;
      return `<span class="cb-legend-chip">${PinOorPins.createLegendRingSvg(k, isDark)}<span>${esc(lbl)}</span></span>`;
    }).join('');

    stateBanner.innerHTML = s.viewState === 'offline' ? app.renderStateBannerHtml() : '';
    mapOverlay.innerHTML = (s.viewState === 'loading' || s.viewState === 'error' || s.viewState === 'empty')
      ? app.renderStateBannerHtml()
      : '';

    const selected = s.selectedId ? s.complaints.find((c) => c.id === s.selectedId) : null;

    if (selected) {
      controlsView.hidden = true;
      detailView.hidden = false;
      detailView.innerHTML = `
        <button type="button" class="btn btn--ghost cb-back-btn" data-action="close-detail">
          ${PinOorIcons.svg('back', { size: 18 })}
          <span>${esc(app.t('backToMap'))}</span>
        </button>
        ${app.renderDetailHtml(selected)}
      `;
    } else {
      detailView.hidden = true;
      controlsView.hidden = false;
      const items = app.getFilteredComplaints();
      const statusOpts = Object.keys(PinOorData.STATUS_META).map((k) => {
        const m = PinOorData.STATUS_META[k];
        const lbl = s.lang === 'ta' ? m.ta : m.en;
        return `<option value="${k}" ${s.statusFilter === k ? 'selected' : ''}>${esc(lbl)}</option>`;
      }).join('');
      const catOpts = Object.keys(PinOorData.CATEGORIES).map((k) => {
        const c = PinOorData.CATEGORIES[k];
        const lbl = s.lang === 'ta' ? c.ta : c.en;
        return `<option value="${k}" ${s.categoryFilter === k ? 'selected' : ''}>${esc(lbl)}</option>`;
      }).join('');

      const listHtml = items.length ? items.map((item) => `
        <li class="cb-issue-item">
          <button type="button" class="cb-issue-btn" data-action="select-issue" data-id="${item.id}">
            <span>${PinOorPins.createLegendRingSvg(item.status, isDark)}</span>
            <span>
              <span class="cb-issue-title">${esc(app.getTitle(item))}</span>
              <span class="cb-issue-meta">${esc(item.ward)} · ${esc(item.area)} · ${esc(item.department)}</span>
            </span>
            <span class="cb-issue-votes tabular">${item.votes >= 100 ? '99+' : item.votes}</span>
          </button>
        </li>`).join('') : `<li class="cb-issue-meta" style="padding:16px 0;">${esc(app.t('emptyTitle'))}</li>`;

      controlsView.innerHTML = `
        <div class="cb-search-wrap">
          ${PinOorIcons.svg('search', { size: 18 })}
          <input type="search" id="cb-search" class="cb-search" value="${esc(s.search)}" placeholder="${esc(app.t('searchPlaceholder'))}" aria-label="${esc(app.t('searchPlaceholder'))}">
        </div>
        <div class="cb-filter-row">
          <select id="cb-status" class="cb-select" aria-label="Filter by status">
            <option value="all">${esc(app.t('allStatuses'))}</option>
            ${statusOpts}
          </select>
          <select id="cb-category" class="cb-select" aria-label="Filter by category">
            <option value="all">${esc(app.t('allCategories'))}</option>
            ${catOpts}
          </select>
        </div>
        <div class="cb-toggles">
          <button type="button" class="cb-toggle-chip ${s.overdueOnly ? 'is-active' : ''}" data-action="toggle-overdue" aria-pressed="${s.overdueOnly}">${esc(app.t('overdueOnly'))}</button>
          <button type="button" class="cb-toggle-chip ${s.hazardsOnly ? 'is-active' : ''}" data-action="toggle-hazards" aria-pressed="${s.hazardsOnly}">${esc(app.t('hazardsOnly'))}</button>
          <button type="button" class="cb-toggle-chip ${s.showRejected ? 'is-active' : ''}" data-action="toggle-rejected" aria-pressed="${s.showRejected}">${esc(app.t('showRejected'))}</button>
        </div>
        <div class="cb-list-head">
          <strong class="tabular">${items.length} ${esc(app.t('issuesCount'))}</strong>
          <span>${esc(app.t('clusterHint'))}</span>
        </div>
        <ul class="cb-issue-list">${listHtml}</ul>
      `;

      const searchInput = document.getElementById('cb-search');
      if (searchInput) {
        searchInput.addEventListener('input', (e) => {
          const pos = e.target.selectionStart;
          app.setSearch(e.target.value);
          const next = document.getElementById('cb-search');
          if (next) {
            next.focus();
            try { next.setSelectionRange(pos, pos); } catch (_) {}
          }
        });
      }
      const statusSel = document.getElementById('cb-status');
      if (statusSel) statusSel.addEventListener('change', (e) => app.setStatusFilter(e.target.value));
      const catSel = document.getElementById('cb-category');
      if (catSel) catSel.addEventListener('change', (e) => app.setCategoryFilter(e.target.value));
    }

    mockupBar.innerHTML = app.renderMockupBarHtml();

    if (s.reportToast) {
      toastEl.hidden = false;
      toastEl.textContent = 'Stage 1 mockup: report form will be designed in Stage 2.';
    } else {
      toastEl.hidden = true;
    }
  }

  const app = PinOorEngine.createApp({
    mapElementId: 'map',
    clusterAccent: '#0E7490',
    onRender: render,
    onSelectIssue: (id) => {
      if (id && window.innerWidth <= 820) {
        sheetCollapsed = false;
        rail.classList.remove('is-collapsed');
      }
      render(app);
      app.invalidateMap();
    }
  });

  sheetToggle.addEventListener('click', () => {
    sheetCollapsed = !sheetCollapsed;
    rail.classList.toggle('is-collapsed', sheetCollapsed);
    render(app);
    app.invalidateMap();
  });
})();
