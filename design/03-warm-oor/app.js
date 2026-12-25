(function () {
  'use strict';

  const board = document.getElementById('wo-board');
  const boardScroll = document.getElementById('wo-board-scroll');
  const catsEl = document.getElementById('wo-cats');
  const searchEl = document.getElementById('wo-search');
  const legendEl = document.getElementById('wo-legend');
  const stateBanner = document.getElementById('wo-state-banner');
  const mapOverlay = document.getElementById('wo-map-overlay');
  const mockupBar = document.getElementById('wo-mockup-bar');
  const reportBtn = document.getElementById('wo-report-btn');
  const themeBtn = document.getElementById('wo-theme-btn');
  const langBtn = document.getElementById('wo-lang-btn');
  const sheetToggle = document.getElementById('wo-sheet-toggle');
  const subtitleEl = document.getElementById('wo-subtitle');
  const toastEl = document.getElementById('wo-toast');

  let sheetOpen = window.innerWidth > 860;
  if (!sheetOpen) board.classList.add('is-collapsed');

  function render(app) {
    const s = app.state;
    const isDark = s.theme === 'dark';
    const esc = app.escapeHtml;

    themeBtn.innerHTML = PinOorIcons.svg(isDark ? 'sun' : 'moon', { size: 18 });
    langBtn.textContent = s.lang === 'en' ? 'தமிழ்' : 'EN';
    searchEl.placeholder = app.t('searchPlaceholder');
    reportBtn.innerHTML = `${PinOorIcons.svg('plus', { size: 18 })}<span>${esc(app.t('reportIssue'))}</span>`;
    subtitleEl.textContent = s.lang === 'ta' ? 'பகுதி தகவல் பலகை · சென்னை' : 'Neighbourhood board · Chennai';
    sheetToggle.textContent = sheetOpen ? app.t('tabMap') : app.t('tabFeed');

    const catKeys = ['all', 'pothole', 'drainage', 'streetlight', 'garbage', 'water', 'hazard'];
    catsEl.innerHTML = catKeys.map((k) => {
      const label = k === 'all' ? app.t('allCategories') : (s.lang === 'ta' ? PinOorData.CATEGORIES[k].ta : PinOorData.CATEGORIES[k].en);
      const icon = k === 'all' ? '' : PinOorIcons.svg(PinOorData.CATEGORIES[k].icon, { size: 16 });
      return `<button type="button" class="wo-cat-btn ${s.categoryFilter === k ? 'is-active' : ''}" data-cat="${k}" aria-pressed="${s.categoryFilter === k}">${icon}<span>${esc(label)}</span></button>`;
    }).join('');

    legendEl.innerHTML = ['open', 'in_progress', 'awaiting_confirmation', 'confirmed', 'under_appeal', 'reopened'].map((k) => {
      const m = PinOorData.STATUS_META[k];
      return `<span class="wo-legend-chip">${PinOorPins.createLegendRingSvg(k, isDark)}<span>${esc(s.lang === 'ta' ? m.ta : m.en)}</span></span>`;
    }).join('');

    stateBanner.innerHTML = s.viewState === 'offline' ? app.renderStateBannerHtml() : '';
    mapOverlay.innerHTML = (s.viewState === 'loading' || s.viewState === 'error' || s.viewState === 'empty')
      ? app.renderStateBannerHtml()
      : '';

    const selected = s.selectedId ? s.complaints.find((c) => c.id === s.selectedId) : null;
    if (selected) {
      boardScroll.innerHTML = `
        <button type="button" class="btn btn--ghost" style="margin-bottom:12px;" data-action="close-detail">
          ${PinOorIcons.svg('back', { size: 18 })}
          <span>${esc(app.t('backToMap'))}</span>
        </button>
        ${app.renderDetailHtml(selected)}
      `;
    } else {
      const items = app.getFilteredComplaints();
      boardScroll.innerHTML = `
        <div class="wo-board-head">
          <h2>${esc(s.lang === 'ta' ? 'வார்டு அறிவிப்புகள்' : 'Ward notices')}</h2>
          <span class="tabular" style="font-size:14px;color:var(--text-muted);">${items.length} ${esc(app.t('issuesCount'))}</span>
        </div>
        <div class="wo-filter-toggles">
          <button type="button" class="wo-cat-btn ${s.overdueOnly ? 'is-active' : ''}" data-action="toggle-overdue" aria-pressed="${s.overdueOnly}">${esc(app.t('overdueOnly'))}</button>
          <button type="button" class="wo-cat-btn ${s.hazardsOnly ? 'is-active' : ''}" data-action="toggle-hazards" aria-pressed="${s.hazardsOnly}">${esc(app.t('hazardsOnly'))}</button>
          <button type="button" class="wo-cat-btn ${s.showRejected ? 'is-active' : ''}" data-action="toggle-rejected" aria-pressed="${s.showRejected}">${esc(app.t('showRejected'))}</button>
        </div>
        <ul class="wo-notice-stack">
          ${items.length ? items.map((item) => {
            const st = PinOorData.STATUS_META[item.status];
            return `<li>
              <button type="button" class="wo-notice-btn" data-action="select-issue" data-id="${item.id}">
                <div class="wo-notice-top">
                  <span class="status-pill status-pill--${item.status}">
                    ${PinOorPins.createLegendRingSvg(item.status, isDark)}
                    <span>${esc(s.lang === 'ta' ? st.ta : st.en)}</span>
                  </span>
                  <span class="wo-notice-votes tabular">${item.votes >= 100 ? '99+' : item.votes} ${esc(app.t('votes'))}</span>
                </div>
                <span class="wo-notice-title">${esc(app.getTitle(item))}</span>
                <span class="wo-notice-meta">${esc(item.ward)} · ${esc(item.area)} · ${esc(item.department)}</span>
              </button>
            </li>`;
          }).join('') : `<li class="wo-notice-meta">${esc(app.t('emptyTitle'))}</li>`}
        </ul>
      `;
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
    clusterAccent: '#2F5D50',
    onRender: render,
    onSelectIssue: (id) => {
      if (id && window.innerWidth <= 860) {
        sheetOpen = true;
        board.classList.remove('is-collapsed');
      }
      render(app);
      app.invalidateMap();
    }
  });

  catsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn) return;
    app.setCategoryFilter(btn.getAttribute('data-cat'));
  });

  searchEl.addEventListener('input', (e) => app.setSearch(e.target.value));
  sheetToggle.addEventListener('click', () => {
    sheetOpen = !sheetOpen;
    board.classList.toggle('is-collapsed', !sheetOpen);
    render(app);
    app.invalidateMap();
  });
})();
