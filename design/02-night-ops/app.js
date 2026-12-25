(function () {
  'use strict';

  const workspace = document.querySelector('.no-workspace');
  const countsEl = document.getElementById('no-counts');
  const searchEl = document.getElementById('no-search');
  const legendBar = document.getElementById('no-legend-bar');
  const filtersRow = document.getElementById('no-filters-row');
  const feedBody = document.getElementById('no-feed-body');
  const detailBody = document.getElementById('no-detail-body');
  const stateBanner = document.getElementById('no-state-banner');
  const mapOverlay = document.getElementById('no-map-overlay');
  const mockupBar = document.getElementById('no-mockup-bar');
  const reportBtn = document.getElementById('no-report-btn');
  const themeBtn = document.getElementById('no-theme-btn');
  const langBtn = document.getElementById('no-lang-btn');
  const tabFeed = document.getElementById('no-tab-feed');
  const tabDetail = document.getElementById('no-tab-detail');
  const mobMap = document.getElementById('no-mob-map');
  const mobFeed = document.getElementById('no-mob-feed');
  const mobDetail = document.getElementById('no-mob-detail');
  const toastEl = document.getElementById('no-toast');
  const sampleLabel = document.getElementById('no-sample-label');

  let activePane = 'feed'; // feed | detail
  let mobView = 'map'; // map | feed | detail

  function syncTabs() {
    tabFeed.classList.toggle('is-active', activePane === 'feed');
    tabDetail.classList.toggle('is-active', activePane === 'detail');
    feedBody.hidden = activePane !== 'feed';
    detailBody.hidden = activePane !== 'detail';
    filtersRow.hidden = activePane !== 'feed';

    workspace.setAttribute('data-mob-view', mobView);
    mobMap.classList.toggle('is-active', mobView === 'map');
    mobFeed.classList.toggle('is-active', mobView === 'feed');
    mobDetail.classList.toggle('is-active', mobView === 'detail');
  }

  function render(app) {
    const s = app.state;
    const isDark = s.theme === 'dark';
    const esc = app.escapeHtml;
    const items = app.getFilteredComplaints();

    themeBtn.innerHTML = PinOorIcons.svg(isDark ? 'sun' : 'moon', { size: 18 });
    langBtn.textContent = s.lang === 'en' ? 'தமிழ்' : 'EN';
    searchEl.placeholder = app.t('searchPlaceholder');
    reportBtn.innerHTML = `${PinOorIcons.svg('plus', { size: 18 })}<span>${esc(app.t('reportIssue'))}</span>`;
    sampleLabel.textContent = s.lang === 'ta' ? 'மாதிரி நிகழ்வுகள் · சென்னை' : 'Sample feed · Chennai';

    tabFeed.textContent = app.t('tabFeed');
    tabDetail.textContent = app.t('tabDetail');
    mobMap.textContent = app.t('tabMap');
    mobFeed.textContent = app.t('tabFeed');
    mobDetail.textContent = app.t('tabDetail');

    const openCnt = items.filter((i) => ['open', 'reopened', 'under_appeal'].includes(i.status)).length;
    const overdueCnt = items.filter((i) => i.overdue).length;
    const hazCnt = items.filter((i) => i.safetyHazard).length;
    countsEl.innerHTML = `
      <span class="no-count-item"><strong>${items.length}</strong> ${esc(app.t('issuesCount'))}</span>
      <span class="no-count-item"><strong>${openCnt}</strong> ${esc(s.lang === 'ta' ? 'திறப்பு' : 'Active')}</span>
      <span class="no-count-item"><strong>${overdueCnt}</strong> ${esc(app.t('overdueBadge'))}</span>
      <span class="no-count-item"><strong>${hazCnt}</strong> ${esc(app.t('hazardBadge'))}</span>
    `;

    legendBar.innerHTML = ['open', 'in_progress', 'awaiting_confirmation', 'confirmed', 'under_appeal', 'reopened'].map((k) => {
      const m = PinOorData.STATUS_META[k];
      return `<span class="no-legend-item">${PinOorPins.createLegendRingSvg(k, isDark)}<span>${esc(s.lang === 'ta' ? m.ta : m.en)}</span></span>`;
    }).join('');

    filtersRow.innerHTML = `
      <button type="button" class="no-chip ${s.overdueOnly ? 'is-active' : ''}" data-action="toggle-overdue" aria-pressed="${s.overdueOnly}">${esc(app.t('overdueOnly'))}</button>
      <button type="button" class="no-chip ${s.hazardsOnly ? 'is-active' : ''}" data-action="toggle-hazards" aria-pressed="${s.hazardsOnly}">${esc(app.t('hazardsOnly'))}</button>
      <button type="button" class="no-chip ${s.showRejected ? 'is-active' : ''}" data-action="toggle-rejected" aria-pressed="${s.showRejected}">${esc(app.t('showRejected'))}</button>
    `;

    stateBanner.innerHTML = s.viewState === 'offline' ? app.renderStateBannerHtml() : '';
    mapOverlay.innerHTML = (s.viewState === 'loading' || s.viewState === 'error' || s.viewState === 'empty')
      ? app.renderStateBannerHtml()
      : '';

    const sorted = items.slice().sort((a, b) => (b.safetyHazard - a.safetyHazard) || (b.overdue - a.overdue) || (a.ageDays - b.ageDays));
    feedBody.innerHTML = `
      <div class="no-feed-head">${esc(app.t('feedSubtitle'))}</div>
      <ul class="no-feed-list">
        ${sorted.length ? sorted.map((item) => {
          const st = PinOorData.STATUS_META[item.status];
          const ageTxt = item.ageDays === 0 ? app.t('today') : `${item.ageDays}${app.t('daysAgo')}`;
          return `<li class="no-feed-item">
            <button type="button" class="no-feed-btn ${s.selectedId === item.id ? 'is-selected' : ''}" data-action="select-issue" data-id="${item.id}">
              <span>
                <span class="no-feed-id tabular">${esc(item.id)}</span>
                <span class="no-feed-age tabular">${esc(ageTxt)}</span>
              </span>
              <span>
                <span class="no-feed-title">${esc(app.getTitle(item))}</span>
                <span class="no-feed-sub">
                  <span>${esc(item.ward)}</span>
                  <span>·</span>
                  <span>${esc(s.lang === 'ta' ? st.ta : st.en)}</span>
                </span>
              </span>
              <span class="no-feed-votes tabular">${item.votes >= 100 ? '99+' : item.votes}</span>
            </button>
          </li>`;
        }).join('') : `<li class="no-feed-head">${esc(app.t('emptyTitle'))}</li>`}
      </ul>
    `;

    const selected = s.selectedId ? s.complaints.find((c) => c.id === s.selectedId) : null;
    detailBody.innerHTML = app.renderDetailHtml(selected);

    mockupBar.innerHTML = app.renderMockupBarHtml();
    syncTabs();

    if (s.reportToast) {
      toastEl.hidden = false;
      toastEl.textContent = 'Stage 1 mockup: report form will be designed in Stage 2.';
    } else {
      toastEl.hidden = true;
    }
  }

  const app = PinOorEngine.createApp({
    mapElementId: 'map',
    clusterAccent: '#4CC9F0',
    onRender: render,
    onSelectIssue: (id) => {
      if (id) {
        activePane = 'detail';
        if (window.innerWidth <= 860) mobView = 'detail';
        syncTabs();
      }
      render(app);
      app.invalidateMap();
    }
  });

  if (app.state.selectedId) {
    activePane = 'detail';
    syncTabs();
  }

  searchEl.addEventListener('input', (e) => app.setSearch(e.target.value));
  tabFeed.addEventListener('click', () => { activePane = 'feed'; syncTabs(); });
  tabDetail.addEventListener('click', () => { activePane = 'detail'; syncTabs(); });
  mobMap.addEventListener('click', () => { mobView = 'map'; syncTabs(); app.invalidateMap(); });
  mobFeed.addEventListener('click', () => { mobView = 'feed'; activePane = 'feed'; syncTabs(); });
  mobDetail.addEventListener('click', () => { mobView = 'detail'; activePane = 'detail'; syncTabs(); });
})();
