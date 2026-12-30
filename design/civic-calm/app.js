/* Interactive Phase 3 Civic Calm mockup renderer — all 12 pages + 3 icon proposals */

const PAGES = [
  { id: 'home', en: '1. Home', ta: '1. முகப்பு' },
  { id: 'report', en: '2. Report (4 steps)', ta: '2. புகார் (4 படிகள்)' },
  { id: 'map', en: '3. Map', ta: '3. வரைபடம்' },
  { id: 'list', en: '4. List', ta: '4. பட்டியல்' },
  { id: 'detail', en: '5. Pin details', ta: '5. பின் விவரம்' },
  { id: 'my-reports', en: '6. My reports', ta: '6. என் புகார்கள்' },
  { id: 'pins-explained', en: '7. Pins explained', ta: '7. பின்கள் விளக்கம்' },
  { id: 'help', en: '8. Help & guide', ta: '8. உதவி & வழிகாட்டி' },
  { id: 'contacts', en: '9. Contacts', ta: '9. தொடர்புகள்' },
  { id: 'summary', en: '10. Ward summary', ta: '10. வார்டு சுருக்கம்' },
  { id: 'about', en: '11. About & privacy', ta: '11. தகவல் & தனியுரிமை' },
  { id: 'moderator', en: '12. Moderator', ta: '12. மதிப்பாய்வாளர்' },
  { id: 'icons', en: 'PWA Icon Proposals (3)', ta: 'ஆப் ஐகான் வடிவங்கள் (3)' }
];

const state = {
  page: 'home',
  viewport: 'phone',
  lang: 'en',
  ward: 'Ward 190',
  reportStep: 1,
  reportCat: 'pothole',
  showDupWarning: true,
  showArchive: false,
  helpMode: 'walkthrough',
  walkStep: 1,
  modMode: 'login',
  showUndo: false
};

const t = (en, ta) => (state.lang === 'ta' ? ta : en);

function go(page) {
  state.page = page;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function triggerUndo(msgEn, msgTa) {
  state.showUndo = t(msgEn, msgTa);
  render();
}

function topBar() {
  const navItems = [
    { id: 'home', en: 'Home', ta: 'முகப்பு', icon: 'home' },
    { id: 'map', en: 'Map', ta: 'வரைபடம்', icon: 'map' },
    { id: 'list', en: 'List', ta: 'பட்டியல்', icon: 'list' },
    { id: 'report', en: 'Report', ta: 'புகார்', icon: 'plus' },
    { id: 'my-reports', en: 'My reports', ta: 'என் புகார்கள்', icon: 'inbox' },
    { id: 'help', en: 'Help', ta: 'உதவி', icon: 'help' }
  ];
  return `
    <div class="app-topbar">
      <button class="brand-plain" type="button" onclick="go('home')">PinOor</button>
      <nav class="desktop-nav" aria-label="Primary">
        ${navItems
          .map(
            (n) => `<button class="nav-link ${state.page === n.id ? 'active' : ''}" type="button" onclick="go('${n.id}')">
              ${ico(n.icon, 18)}<span>${t(n.en, n.ta)}</span>
            </button>`
          )
          .join('')}
      </nav>
      <div class="lang-switch" role="group" aria-label="Language switch">
        <button class="lang-btn ${state.lang === 'en' ? 'active' : ''}" type="button" onclick="setLang('en')">EN</button>
        <button class="lang-btn ${state.lang === 'ta' ? 'active' : ''}" type="button" onclick="setLang('ta')">தமிழ்</button>
      </div>
    </div>
  `;
}

function bottomBar() {
  const items = [
    { id: 'home', en: 'Home', ta: 'முகப்பு', icon: 'home' },
    { id: 'map', en: 'Map', ta: 'வரைபடம்', icon: 'map' },
    { id: 'report', en: 'Report', ta: 'புகார்', icon: 'plus' },
    { id: 'my-reports', en: 'My reports', ta: 'என்வை', icon: 'inbox' },
    { id: 'help', en: 'Help', ta: 'உதவி', icon: 'help' }
  ];
  return `
    <nav class="bottom-bar" aria-label="Bottom navigation">
      ${items
        .map(
          (i) => `<button class="bottom-item ${state.page === i.id ? 'active' : ''}" type="button" onclick="go('${i.id}')">
            ${ico(i.icon, 22)}<span>${t(i.en, i.ta)}</span>
          </button>`
        )
        .join('')}
    </nav>
  `;
}

function backButton(to = 'home') {
  return `<button class="back-btn" type="button" onclick="go('${to}')">${ico('back', 20)}<span>${t('Back', 'பின்செல்க')}</span></button>`;
}

function footer() {
  return `
    <footer class="app-footer">
      <span><strong>PinOor</strong> — ${t('Independent community tracker for Pallikaranai (Wards 190 & 191)', 'பள்ளிக்கரணை (வார்டு 190 & 191) சமூகப் புகார் தளம்')}</span>
      <span style="display:inline-flex;gap:12px;flex-wrap:wrap;">
        <button class="btn-quiet" style="font-size:15px;font-weight:700;border:0;cursor:pointer;padding:0;" type="button" onclick="go('pins-explained')">${t('Pins explained', 'பின்கள் விளக்கம்')}</button>
        <button class="btn-quiet" style="font-size:15px;font-weight:700;border:0;cursor:pointer;padding:0;" type="button" onclick="go('contacts')">${t('Contacts', 'தொடர்புகள்')}</button>
        <button class="btn-quiet" style="font-size:15px;font-weight:700;border:0;cursor:pointer;padding:0;" type="button" onclick="go('summary')">${t('Ward summary', 'வார்டு சுருக்கம்')}</button>
        <button class="btn-quiet" style="font-size:15px;font-weight:700;border:0;cursor:pointer;padding:0;" type="button" onclick="go('about')">${t('About & privacy', 'தகவல் & தனியுரிமை')}</button>
        <button class="btn-quiet" style="font-size:15px;font-weight:700;border:0;cursor:pointer;padding:0;" type="button" onclick="go('moderator')">${t('Moderator', 'மதிப்பாய்வாளர்')}</button>
      </span>
    </footer>
  `;
}

function undoToast() {
  if (!state.showUndo) return '';
  return `
    <div class="undo-toast" role="status" aria-live="polite">
      <span>${state.showUndo}</span>
      <button type="button" onclick="state.showUndo=false;render();">${t('Undo', 'செயல்தவிர்')}</button>
    </div>
  `;
}

/* ---------------- PAGE RENDERERS ---------------- */

function renderHome() {
  return `
    <div class="card">
      <div class="sub-row">
        <div>
          <h1>${t('Report a street problem in Pallikaranai', 'பள்ளிக்கரணையில் தெருப் பிரச்சினையை புகாரளிக்கவும்')}</h1>
          <p class="muted">${t('No login needed. Free for everyone in Wards 190 & 191.', 'உள்நுழைவு தேவையில்லை. வார்டு 190 & 191 மக்களுக்கு இலவசம்.')}</p>
        </div>
        <div style="min-width:210px;">
          <label class="field-label" for="ward-pick">${t('Your ward', 'உங்கள் வார்டு')}</label>
          <select id="ward-pick" class="select" onchange="state.ward=this.value;render();">
            <option value="Ward 190" ${state.ward === 'Ward 190' ? 'selected' : ''}>${t('Ward 190 · Pallikaranai', 'வார்டு 190 · பள்ளிக்கரணை')}</option>
            <option value="Ward 191" ${state.ward === 'Ward 191' ? 'selected' : ''}>${t('Ward 191 · Jalladianpet', 'வார்டு 191 · ஜல்லடியன்பேட்டை')}</option>
          </select>
        </div>
      </div>

      <div class="grid-3">
        <button class="btn btn-primary" type="button" onclick="go('report')">${ico('plus', 20)}<span>${t('Report a problem', 'புகார் அளிக்கவும்')}</span></button>
        <button class="btn" type="button" onclick="go('map')">${ico('map', 20)}<span>${t('View map', 'வரைபடம் பார்க்க')}</span></button>
        <button class="btn" type="button" onclick="go('list')">${ico('list', 20)}<span>${t('Read list', 'பட்டியல் படிக்க')}</span></button>
      </div>
    </div>

    <div class="grid-4">
      <div class="card"><span class="muted">${t('Open now', 'திறந்தவை')}</span><strong class="tabular" style="font-size:28px;">12</strong><span class="muted" style="font-size:15px;">${t('Sample data', 'மாதிரி தரவு')}</span></div>
      <div class="card"><span class="muted">${t('In progress', 'நடைபெறுபவை')}</span><strong class="tabular" style="font-size:28px;">5</strong><span class="muted" style="font-size:15px;">${t('Sample data', 'மாதிரி தரவு')}</span></div>
      <div class="card"><span class="muted">${t('Needs check', 'உறுதிப்படுத்தல்')}</span><strong class="tabular" style="font-size:28px;">3</strong><span class="muted" style="font-size:15px;">${t('Sample data', 'மாதிரி தரவு')}</span></div>
      <div class="card"><span class="muted">${t('Fixed (30d)', 'தீர்க்கப்பட்டது')}</span><strong class="tabular" style="font-size:28px;">8</strong><span class="muted" style="font-size:15px;">${t('Sample data', 'மாதிரி தரவு')}</span></div>
    </div>

    <div class="grid-2">
      <div class="card-amber">
        <h2>${ico('help', 22)} ${t('First time using PinOor?', 'முதல் முறை பயன்படுத்துகிறீர்களா?')}</h2>
        <p>${t('Follow a short picture guide that shows how to report a problem in 4 easy steps.', '4 எளிய படிகளில் புகார் அளிப்பதை படங்களுடன் அறிந்து கொள்ளுங்கள்.')}</p>
        <button class="btn btn-amber" type="button" onclick="state.helpMode='walkthrough';go('help');">${ico('help', 20)}<span>${t('Start walkthrough', 'வழிகாட்டியைத் தொடங்கு')}</span></button>
      </div>

      <div class="card">
        <h2>${ico('phone', 22)} ${t('Official helplines', 'அதிகாரப்பூர்வ உதவி எண்கள்')}</h2>
        <p><strong>GCC Civic:</strong> 1913 · <strong>GCC WhatsApp:</strong> 94450 61913</p>
        <p><strong>${t('Water', 'குடிநீர்')}:</strong> 1916 · <strong>${t('Power', 'மின்சாரம்')}:</strong> 94987 94987 · <strong>${t('Emergency', 'அவசரம்')}:</strong> 112</p>
        <button class="btn" type="button" onclick="go('contacts')">${ico('phone', 20)}<span>${t('View all contacts', 'அனைத்து தொடர்புகளும்')}</span></button>
      </div>
    </div>
  `;
}

function renderReport() {
  const stepNames = [
    t('1. What', '1. என்ன'),
    t('2. Where', '2. எங்கே'),
    t('3. Photo', '3. புகைப்படம்'),
    t('4. Confirm', '4. உறுதிப்படுத்து')
  ];
  const stepBar = `
    <div class="step-bar" role="tablist">
      ${stepNames
        .map(
          (lbl, idx) => `<button class="step-item ${state.reportStep === idx + 1 ? 'active' : state.reportStep > idx + 1 ? 'done' : ''}" type="button" onclick="state.reportStep=${idx + 1};render();">${lbl}</button>`
        )
        .join('')}
    </div>
  `;

  let body = '';
  if (state.reportStep === 1) {
    body = `
      <div class="card">
        <h2>${t('What is the problem?', 'பிரச்சினை என்ன?')}</h2>
        <p class="muted">${t('Tap the picture that matches best.', 'பொருந்தும் படத்தைத் தட்டவும்.')}</p>
        <div class="grid-2">
          ${CATEGORIES.map(
            (c) => `<button class="cat-card ${state.reportCat === c.key ? 'selected' : ''}" type="button" onclick="state.reportCat='${c.key}';render();">
              ${ico(c.key, 26)}
              <span>${t(c.en, c.ta)}</span>
              <span class="muted" style="font-size:15px;font-weight:500;">${t(c.meaningEn, c.meaningTa)}</span>
            </button>`
          ).join('')}
        </div>
        <button class="btn btn-primary btn-block" type="button" onclick="state.reportStep=2;render();">${t('Next: Choose location', 'அடுத்து: இடம் தேர்வு')}</button>
      </div>
    `;
  } else if (state.reportStep === 2) {
    body = `
      <div class="card">
        <h2>${t('Where is this problem?', 'இந்தப் பிரச்சினை எங்கே உள்ளது?')}</h2>
        <div class="sub-row">
          <button class="btn btn-primary" type="button">${ico('locate', 20)}<span>${t('Use my location', 'என் இடத்தைப் பயன்படுத்து')}</span></button>
          <button class="btn" type="button" onclick="state.showDupWarning=!state.showDupWarning;render();">${t('Toggle 50m duplicate demo', '50மீ நகல் எச்சரிக்கை')}</button>
        </div>
        <div class="map-box" style="min-height:260px;">
          <div class="map-road" style="top:46%;left:0;right:0;height:18px;"></div>
          <div class="map-road" style="top:0;bottom:0;left:48%;width:16px;"></div>
          <div class="map-ward-outline"></div>
          <div class="map-ward-tag">${state.ward} · ${t('Approximate boundary', 'தோராய எல்லை')}</div>
          <div class="map-pin-slot" style="top:38%;left:45%;">${statusPinSvg('open', state.reportCat, 46)}<span class="map-pin-caption">${t('Selected spot', 'தேர்ந்தெடுத்த இடம்')}</span></div>
        </div>
        ${
          state.showDupWarning
            ? `<div class="card-amber">
                <h3>${ico('alert', 20)} ${t('Similar report already exists 28 m away', '28 மீ தொலைவில் இதே புகார் உள்ளது')}</h3>
                <p>${t('To avoid duplicates, please support the existing pin instead of creating a new one.', 'நகலைத் தவிர்க்க, ஏற்கனவே உள்ள புகாருக்கு ஆதரவு அளிக்கவும்.')}</p>
                <div class="sub-row">
                  <button class="btn btn-primary" type="button" onclick="go('detail')">${ico('thumb', 20)}<span>${t('Support existing pin (14)', 'ஏற்கனவே உள்ள புகாருக்கு ஆதரவு (14)')}</span></button>
                </div>
              </div>`
            : ''
        }
        <div class="sub-row">
          <button class="btn" type="button" onclick="state.reportStep=1;render();">${ico('back', 20)}<span>${t('Previous', 'முந்தைய')}</span></button>
          <button class="btn btn-primary" type="button" onclick="state.reportStep=3;render();">${t('Next: Add photo', 'அடுத்து: புகைப்படம்')}</button>
        </div>
      </div>
    `;
  } else if (state.reportStep === 3) {
    body = `
      <div class="card">
        <h2>${t('Add a clear photo', 'தெளிவான புகைப்படம் சேர்க்கவும்')}</h2>
        <div class="dropzone">
          ${ico('camera', 36)}
          <strong>${t('Take a photo or choose from phone', 'புகைப்படம் எடுக்கவும் அல்லது தேர்வு செய்யவும்')}</strong>
          <span class="muted" style="font-size:16px;">${t('Maximum 2 MB · JPEG, PNG, or WebP', 'அதிகபட்சம் 2 MB · JPEG, PNG, WebP')}</span>
          <button class="btn btn-primary" type="button">${ico('upload', 20)}<span>${t('Choose photo', 'புகைப்படம் தேர்வு')}</span></button>
        </div>
        <div class="card-teal">
          <strong>${ico('shield', 18)} ${t('Your privacy is protected', 'உங்கள் தனியுரிமை பாதுகாக்கப்படுகிறது')}</strong>
          <p style="font-size:16px;">${t('Location metadata (EXIF/GPS) inside your photo is removed automatically before saving.', 'புகைப்படத்தில் உள்ள இடம் சார்ந்த மெட்டாடேட்டா தானாக நீக்கப்படும்.')}</p>
        </div>
        <p class="muted" style="font-size:16px;">${t('Photo is optional for Water supply and Power cut reports.', 'குடிநீர் மற்றும் மின்வெட்டு புகார்களுக்கு புகைப்படம் கட்டாயமில்லை.')}</p>
        <div>
          <label class="field-label" for="rep-desc">${t('Short landmark or note (optional)', 'குறிப்பு / அடையாளம் (விருப்பம்)')}</label>
          <textarea id="rep-desc" class="textarea" placeholder="${t('Example: Opposite bus stop, blocking left lane.', 'உதாரணம்: பேருந்து நிறுத்தம் எதிரே, இடது பக்கம்.')}"></textarea>
        </div>
        <div class="sub-row">
          <button class="btn" type="button" onclick="state.reportStep=2;render();">${ico('back', 20)}<span>${t('Previous', 'முந்தைய')}</span></button>
          <button class="btn btn-primary" type="button" onclick="state.reportStep=4;render();">${t('Next: Review & send', 'அடுத்து: சரிபார் & அனுப்பு')}</button>
        </div>
      </div>
    `;
  } else {
    const cat = CATEGORIES.find((c) => c.key === state.reportCat) || CATEGORIES[0];
    body = `
      <div class="card">
        <h2>${t('Check your report before sending', 'அனுப்பும் முன் சரிபார்க்கவும்')}</h2>
        <div class="card-soft">
          <p><strong>${t('Problem:', 'பிரச்சினை:')}</strong> ${t(cat.en, cat.ta)}</p>
          <p><strong>${t('Ward:', 'வார்டு:')}</strong> ${state.ward} · Pallikaranai</p>
          <p><strong>${t('Photo:', 'புகைப்படம்:')}</strong> ${t('1 photo ready (compressed, EXIF stripped)', '1 புகைப்படம் தயார் (சுருக்கப்பட்டது, EXIF நீக்கப்பட்டது)')}</p>
          <p><strong>${t('Personal details:', 'தனிப்பட்ட விவரம்:')}</strong> ${t('None required', 'தேவையில்லை')}</p>
        </div>
        <div class="card-amber">
          <p style="font-size:16px;">${t('No internet right now? Your report is saved safely on this phone as “Waiting to send” and sent automatically when online.', 'இணையம் இல்லையா? உங்கள் புகார் “அனுப்ப காத்திருக்கிறது” என தொலைபேசியில் சேமிக்கப்பட்டு பின்னர் தானாக அனுப்பப்படும்.')}</p>
        </div>
        <div class="sub-row">
          <button class="btn" type="button" onclick="state.reportStep=3;render();">${ico('back', 20)}<span>${t('Edit', 'திருத்து')}</span></button>
          <button class="btn btn-primary" type="button" onclick="triggerUndo('Report saved to send (preview).','புகார் சேமிக்கப்பட்டது (மாதிரி).');">${ico('check', 20)}<span>${t('Send report', 'புகார் அனுப்பு')}</span></button>
        </div>
      </div>
    `;
  }

  return `${backButton('home')}<h1>${t('Report a problem', 'புகார் அளிக்கவும்')}</h1>${stepBar}${body}`;
}

function renderMap() {
  return `
    <div class="sub-row">
      <h1>${t('Pallikaranai map', 'பள்ளிக்கரணை வரைபடம்')} · ${state.ward}</h1>
      <span class="status-badge status-confirmed">${ico('refresh', 16)}<span>${t('Updated just now', 'இப்போது புதுப்பிக்கப்பட்டது')}</span></span>
    </div>
    <div class="sub-row">
      <button class="btn btn-amber" type="button" onclick="go('pins-explained')">${ico('help', 20)}<span>${t('What do pins mean?', 'பின்கள் என்றால் என்ன?')}</span></button>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn" type="button" onclick="go('list')">${ico('list', 20)}<span>${t('Open list instead', 'பட்டியல் பார்க்க')}</span></button>
        <button class="btn btn-primary" type="button" onclick="go('report')">${ico('plus', 20)}<span>${t('Report', 'புகார்')}</span></button>
      </div>
    </div>
    <div class="map-box">
      <div class="map-road" style="top:34%;left:0;right:0;height:20px;"></div>
      <div class="map-road" style="top:72%;left:0;right:0;height:14px;"></div>
      <div class="map-road" style="top:0;bottom:0;left:42%;width:18px;"></div>
      <div class="map-ward-outline"></div>
      <div class="map-ward-tag">${state.ward} · ${t('OpenStreetMap (bounded cache)', 'OSM (வரம்புக்குட்பட்ட சேமிப்பு)')}</div>

      <button class="map-pin-slot" style="top:24%;left:26%;" type="button" onclick="go('detail')">${statusPinSvg('open', 'pothole', 46)}<span class="map-pin-caption">${t('Open · 14', 'திறப்பு · 14')}</span></button>
      <button class="map-pin-slot" style="top:54%;left:56%;" type="button" onclick="go('detail')">${statusPinSvg('in_progress', 'drainage', 46)}<span class="map-pin-caption">${t('Progress · 9', 'நடைபெறுகிறது · 9')}</span></button>
      <button class="map-pin-slot" style="top:30%;left:68%;" type="button" onclick="go('list')">${clusterSvg(4)}<span class="map-pin-caption">${t('4 grouped', '4 புகார்கள்')}</span></button>
      <button class="map-pin-slot" style="top:64%;left:24%;" type="button" onclick="go('detail')">${statusPinSvg('awaiting_confirmation', 'streetlight', 46)}<span class="map-pin-caption">${t('Check · 6', 'சரிபார் · 6')}</span></button>
    </div>
    <p class="muted" style="font-size:16px;">${t('Sample pins shown for layout review. Only already-viewed map tiles are cached; no bulk downloading.', 'வடிவமைப்பு மதிப்பாய்வுக்கான மாதிரி பின்கள். பார்த்த வரைபடப் பகுதிகள் மட்டுமே சேமிக்கப்படும்.')}</p>
  `;
}

function renderList() {
  const shown = SAMPLE_ITEMS.filter((i) => (state.showArchive ? i.archived : !i.archived));
  return `
    ${backButton('home')}
    <div class="sub-row">
      <h1>${t('Issues list', 'புகார்கள் பட்டியல்')}</h1>
      <button class="btn" type="button" onclick="go('map')">${ico('map', 20)}<span>${t('View map', 'வரைபடம்')}</span></button>
    </div>
    <div class="card">
      <div class="grid-3">
        <div>
          <label class="field-label" for="list-q">${t('Search', 'தேடு')}</label>
          <input id="list-q" class="input" type="search" placeholder="${t('Street or landmark', 'தெரு அல்லது அடையாளம்')}" />
        </div>
        <div>
          <label class="field-label" for="list-cat">${t('Category', 'வகை')}</label>
          <select id="list-cat" class="select">
            <option>${t('All categories', 'அனைத்து வகைகளும்')}</option>
            ${CATEGORIES.map((c) => `<option>${t(c.en, c.ta)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="field-label" for="list-status">${t('Status', 'நிலை')}</label>
          <select id="list-status" class="select">
            <option>${t('All active', 'அனைத்தும்')}</option>
            ${STATUSES.map((s) => `<option>${t(s.en, s.ta)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="sub-row">
        <button class="btn ${state.showArchive ? 'btn-primary' : ''}" type="button" onclick="state.showArchive=!state.showArchive;render();">
          ${ico('clock', 20)}<span>${state.showArchive ? t('Showing resolved archive (> 30 days)', 'காப்பகம் காட்டப்படுகிறது (> 30 நாள்)') : t('Show resolved archive (> 30 days)', 'காப்பகம் காட்டு (> 30 நாள்)')}</span>
        </button>
      </div>
    </div>

    ${shown
      .map(
        (item) => `<div class="card">
          <div class="sub-row">
            <div style="display:flex;gap:12px;align-items:center;">
              ${statusPinSvg(item.status, item.cat, 48)}
              <div>
                <h3>${t(item.titleEn, item.titleTa)}</h3>
                <span class="muted" style="font-size:16px;">${item.ward} · ${item.area} · ${item.ageDays} ${t('days ago', 'நாள் முன்')}</span>
              </div>
            </div>
            ${statusBadge(item.status, state.lang)}
          </div>
          <div class="sub-row">
            <span class="tabular"><strong>${item.votes}</strong> ${t('residents support', 'பேர் ஆதரவு')}</span>
            <button class="btn" type="button" onclick="go('detail')">${ico('info', 18)}<span>${t('Open details', 'விவரம் பார்க்க')}</span></button>
          </div>
        </div>`
      )
      .join('')}
  `;
}

function renderDetail() {
  return `
    ${backButton('list')}
    <div class="card">
      <div class="sub-row">
        ${statusBadge('open', state.lang)}
        <span class="muted tabular">PIN-DEMO-1 · Ward 190</span>
      </div>
      <div style="display:flex;gap:14px;align-items:center;">
        ${statusPinSvg('open', 'pothole', 52)}
        <h1>${t('Deep pothole near Oil Mill junction', 'ஆயில் மில் சந்திப்பு அருகே ஆழமான குழி')}</h1>
      </div>
      <div class="card-soft" style="min-height:140px;justify-content:center;align-items:center;text-align:center;">
        ${ico('camera', 30)}
        <span class="muted">${t('Photo preview area (metadata stripped)', 'புகைப்படப் பகுதி (மெட்டாடேட்டா நீக்கப்பட்டது)')}</span>
      </div>
      <p>${t('Large water-filled pothole on the left lane slowing down buses and two-wheelers.', 'பேருந்து மற்றும் இருசக்கர வாகனங்களைப் பாதிக்கும் பெரிய சாலை குழி.')}</p>
      <div class="grid-2">
        <button class="btn btn-primary" type="button" onclick="triggerUndo('Supported this pin (+1).','புகாருக்கு ஆதரவு அளிக்கப்பட்டது (+1).');">${ico('thumb', 20)}<span>${t('Support this pin (14)', 'ஆதரவு அளிக்கவும் (14)')}</span></button>
        <span class="status-badge status-rejected" style="justify-content:center;">${t('Your report state: muted non-clickable badge', 'உங்கள் புகார் நிலை')}</span>
      </div>
      <div class="grid-3">
        <button class="btn" type="button">${ico('check', 18)}<span>${t('Confirm fixed', 'சரிசெய்யப்பட்டது')}</span></button>
        <button class="btn" type="button">${ico('alert', 18)}<span>${t('Still not fixed', 'இன்னும் சரியாகவில்லை')}</span></button>
        <button class="btn btn-danger" type="button" onclick="triggerUndo('Flagged for moderator review.','மதிப்பாய்விற்கு அனுப்பப்பட்டது.');">${ico('flag', 18)}<span>${t('Report abuse', 'தவறான புகார்')}</span></button>
      </div>
    </div>

    <div class="card">
      <h2>${ico('external', 22)} ${t('File officially', 'அதிகாரப்பூர்வமாக புகார் அளி')}</h2>
      <p class="muted">${t('Enter your agency ticket number once filed so neighbours can track it.', 'அரசு இணையத்தில் பதிவு செய்த பின் எண்னை சேமிக்கவும்.')}</p>
      <div class="sub-row">
        <input class="input" style="flex:1;min-width:200px;" placeholder="${t('Official Ref # (e.g. GCC-12345)', 'அதிகாரப்பூர்வ எண்')}" />
        <button class="btn btn-primary" type="button">${t('Save Ref #', 'எண்ணைச் சேமி')}</button>
      </div>
      <div class="grid-2">
        <a class="btn btn-primary" href="https://gccservices.chennaicorporation.gov.in/pgr/registercomplaints" target="_blank" rel="noreferrer">${ico('external', 18)}<span>GCC PGR Portal</span></a>
        <a class="btn" href="https://wa.me/919445061913" target="_blank" rel="noreferrer">${ico('phone', 18)}<span>GCC WhatsApp (94450 61913)</span></a>
      </div>
      <div class="sub-row">
        <button class="btn" type="button">${ico('copy', 18)}<span>${t('Copy street + GPS', 'தெரு + GPS நகல்')}</span></button>
        <button class="btn" type="button">${ico('copy', 18)}<span>${t('Copy full details', 'முழு விவரம் நகல்')}</span></button>
      </div>
      <p class="muted" style="font-size:16px;">${t('3-step hint: 1) Tap GCC PGR  2) Paste copied details  3) Save your complaint number here.', '3 படிகள்: 1) GCC PGR திறக்கவும்  2) விவரத்தை ஒட்டவும்  3) புகார் எண்ணை இங்கு சேமிக்கவும்.')}</p>
    </div>
  `;
}

function renderMyReports() {
  return `
    ${backButton('home')}
    <h1>${t('My reports', 'என் புகார்கள்')}</h1>

    <div class="card-amber">
      <div class="sub-row">
        <h2>${ico('clock', 22)} ${t('Waiting to send (1)', 'அனுப்ப காத்திருக்கிறது (1)')}</h2>
        <button class="btn btn-amber" type="button" onclick="triggerUndo('Retrying upload...','மீண்டும் அனுப்பப்படுகிறது...');">${ico('refresh', 18)}<span>${t('Send now', 'இப்போது அனுப்பு')}</span></button>
      </div>
      <p>${t('Stored safely in IndexedDB with 1 compressed photo Blob. Never deleted until the server confirms an ID.', '1 புகைப்படத்துடன் தொலைபேசியில் பாதுகாப்பாக சேமிக்கப்பட்டுள்ளது. சேவையகம் உறுதிப்படுத்தும் வரை அழிக்கப்படாது.')}</p>
      <div class="card" style="background:#FFFFFF;">
        <strong>${t('Blocked drain near school gate', 'பள்ளி வாயில் அருகே வடிகால் அடைப்பு')}</strong>
        <span class="muted" style="font-size:16px;">${t('Status: Waiting to send (offline) · 1 photo Blob (410 KB)', 'நிலை: அனுப்ப காத்திருக்கிறது · 1 புகைப்படம்')}</span>
      </div>
    </div>

    <div class="card-teal">
      <h2>${ico('upload', 22)} ${t('Upload my saved pins (older browser storage)', 'சேமித்த பழைய பின்களை பதிவேற்று')}</h2>
      <p>${t('Review each saved pin before uploading. Nothing is dropped silently.', 'பதிவேற்றும் முன் ஒவ்வொரு பின்னையும் சரிபார்க்கவும்.')}</p>
      <div class="card" style="background:#FFFFFF;">
        <div class="sub-row">
          <div>
            <strong>PIN-3001 · Phase 1 Test Pothole</strong>
            <div class="muted" style="font-size:16px;">Ward 190 · ${t('Photo attached · Ready', 'புகைப்படம் உள்ளது · தயார்')}</div>
          </div>
          <span class="status-badge status-confirmed">${ico('check', 16)}<span>${t('Ready', 'தயார்')}</span></span>
        </div>
        <div class="sub-row" style="border-top:1px solid var(--border);padding-top:10px;">
          <div>
            <strong>PIN-3002 · Streetlight fault</strong>
            <div class="muted" style="font-size:16px;">${t('No photo · Just outside Ward 190 boundary', 'புகைப்படம் இல்லை · எல்லைக்கு சற்று வெளியே')}</div>
          </div>
          <span class="status-badge status-in_progress">${ico('alert', 16)}<span>${t('Check pin', 'சரிபார்')}</span></span>
        </div>
      </div>
      <button class="btn btn-primary" type="button" onclick="triggerUndo('Queued 2 saved pins for upload.','2 பின்கள் பதிவேற்றம் செய்ய வரிசையில் சேர்க்கப்பட்டன.');">${ico('upload', 20)}<span>${t('Upload my saved pins', 'என் சேமித்த பின்களைப் பதிவேற்று')}</span></button>
    </div>

    <div class="card">
      <h2>${ico('check', 22)} ${t('Sent reports (confirmed)', 'அனுப்பப்பட்ட புகார்கள்')}</h2>
      <p class="muted">${t('Saved in the shared database. Visible on all phones.', 'பொது தரவுத்தளத்தில் சேமிக்கப்பட்டது. அனைத்து தொலைபேசிகளிலும் தெரியும்.')}</p>
      <div class="card-soft">
        <div class="sub-row">
          <strong>${t('Deep pothole near Oil Mill junction', 'ஆயில் மில் சந்திப்பு குழி')}</strong>
          ${statusBadge('open', state.lang)}
        </div>
        <span class="muted tabular" style="font-size:16px;">PIN-DEMO-1 · Ward 190 · ${t('Confirmed on server', 'சேவையகத்தில் உறுதிசெய்யப்பட்டது')}</span>
      </div>
    </div>
  `;
}

function renderPinsExplained() {
  return `
    ${backButton('map')}
    <h1>${t('Pins explained', 'பின்கள் விளக்கம்')}</h1>
    <p class="muted">${t('Every pin shows a shape, an icon, and words — never colour alone.', 'ஒவ்வொரு பின்னும் வடிவம், படம் மற்றும் எழுத்துடன் காட்டப்படுகிறது.')}</p>

    <div class="card">
      <h2>${t('All 8 issue types', 'அனைத்து 8 புகார் வகைகள்')}</h2>
      <div class="table-wrap">
        <table class="plain-table">
          <thead>
            <tr>
              <th>${t('Pin', 'பின்')}</th>
              <th>${t('Meaning (EN / தமிழ்)', 'விளக்கம்')}</th>
              <th>${t('Who fixes it', 'யார் சரிசெய்வார்')}</th>
              <th>${t('Grievance link', 'புகார் இணைப்பு')}</th>
            </tr>
          </thead>
          <tbody>
            ${CATEGORIES.map(
              (c) => `<tr>
                <td>${statusPinSvg('open', c.key, 44)}<div><strong>${t(c.en, c.ta)}</strong></div></td>
                <td><strong>${c.en}</strong> — ${c.meaningEn}<br/><strong>${c.ta}</strong> — ${c.meaningTa}</td>
                <td>${t(c.agencyEn, c.agencyTa)}</td>
                <td><a class="btn" style="min-height:42px;font-size:15px;" href="${c.url}" target="_blank" rel="noreferrer">${ico('external', 16)}<span>${t('Open', 'திற')}</span></a></td>
              </tr>`
            ).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h2>${t('All 7 statuses', 'அனைத்து 7 நிலைகள்')}</h2>
      <div class="grid-2">
        ${STATUSES.map(
          (s) => `<div class="card-soft" style="flex-direction:row;align-items:center;gap:14px;">
            ${statusPinSvg(s.key, 'pothole', 48)}
            <div>
              <div>${statusBadge(s.key, state.lang)}</div>
              <div style="font-size:16px;font-weight:700;margin-top:4px;">${t(s.shapeEn, s.shapeTa)}</div>
              <div class="muted" style="font-size:16px;">${t(s.meaningEn, s.meaningTa)}</div>
            </div>
          </div>`
        ).join('')}
      </div>
    </div>
  `;
}

function renderHelp() {
  const walkSteps = [
    { n: 1, icon: 'plus', titleEn: 'Pick the problem', titleTa: 'பிரச்சினையைத் தேர்ந்தெடு', bodyEn: 'Tap a large picture like Pothole, Drainage, or Streetlight.', bodyTa: 'சாலை குழி, வடிகால் அல்லது தெருவிளக்கு போன்ற படத்தைத் தட்டவும்.' },
    { n: 2, icon: 'locate', titleEn: 'Mark the spot', titleTa: 'இடத்தைக் குறிக்கவும்', bodyEn: 'Tap “Use my location” or move the pin inside Ward 190 / 191.', bodyTa: '“என் இடத்தைப் பயன்படுத்து” என்பதைத் தட்டவும்.' },
    { n: 3, icon: 'camera', titleEn: 'Take a photo', titleTa: 'புகைப்படம் எடுக்கவும்', bodyEn: 'Your photo location metadata is automatically removed for privacy.', bodyTa: 'தனியுரிமைக்காக புகைப்பட மெட்டாடேட்டா தானாக நீக்கப்படும்.' },
    { n: 4, icon: 'check', titleEn: 'Send & share', titleTa: 'அனுப்பிப் பகிரவும்', bodyEn: 'Works offline too! Use “File officially” to lodge with GCC 1913.', bodyTa: 'இணையம் இல்லாமலும் சேமிக்கப்படும். GCC 1913-லும் பதிவு செய்யலாம்.' }
  ];
  const cur = walkSteps[state.walkStep - 1];

  return `
    ${backButton('home')}
    <div class="sub-row">
      <h1>${t('Help and guide', 'உதவி & வழிகாட்டி')}</h1>
      <div class="lang-switch">
        <button class="lang-btn ${state.helpMode === 'walkthrough' ? 'active' : ''}" type="button" onclick="state.helpMode='walkthrough';render();">${t('Walkthrough', 'வழிகாட்டி')}</button>
        <button class="lang-btn ${state.helpMode === 'print' ? 'active' : ''}" type="button" onclick="state.helpMode='print';render();">${t('Printable A4', 'அச்சிடும் படிவம்')}</button>
      </div>
    </div>

    ${
      state.helpMode === 'walkthrough'
        ? `<div class="card">
            <div class="sub-row">
              <strong>${t(`Step ${cur.n} of 4`, `படி ${cur.n} / 4`)}</strong>
              <button class="btn" type="button" onclick="go('home')">${t('Skip guide', 'தவிர்க்கவும்')}</button>
            </div>
            <div class="card-teal" style="align-items:center;text-align:center;padding:28px;">
              ${ico(cur.icon, 44)}
              <h2>${t(cur.titleEn, cur.titleTa)}</h2>
              <p>${t(cur.bodyEn, cur.bodyTa)}</p>
            </div>
            <div class="sub-row">
              <button class="btn" type="button" ${state.walkStep === 1 ? 'disabled' : ''} onclick="state.walkStep=Math.max(1,state.walkStep-1);render();">${ico('back', 18)}<span>${t('Back', 'முந்தைய')}</span></button>
              <button class="btn btn-primary" type="button" onclick="state.walkStep=state.walkStep===4?1:state.walkStep+1;render();"><span>${state.walkStep === 4 ? t('Replay guide', 'மீண்டும் பார்') : t('Next', 'அடுத்து')}</span></button>
            </div>
          </div>`
        : `<div class="print-sheet">
            <div class="sub-row">
              <h2>PinOor — ${t('Printable Ward Guide (EN / தமிழ்)', 'அச்சிடும் வார்டு வழிகாட்டி')}</h2>
              <button class="btn btn-primary" type="button" onclick="window.print()">${ico('printer', 18)}<span>${t('Print A4', 'A4 அச்சிடு')}</span></button>
            </div>
            <p><strong>1. ${walkSteps[0].titleEn} / ${walkSteps[0].titleTa}</strong> — ${walkSteps[0].bodyEn}</p>
            <p><strong>2. ${walkSteps[1].titleEn} / ${walkSteps[1].titleTa}</strong> — ${walkSteps[1].bodyEn}</p>
            <p><strong>3. ${walkSteps[2].titleEn} / ${walkSteps[2].titleTa}</strong> — ${walkSteps[2].bodyEn}</p>
            <p><strong>4. ${walkSteps[3].titleEn} / ${walkSteps[3].titleTa}</strong> — ${walkSteps[3].bodyEn}</p>
            <div style="border-top:1px solid #1A1F24;padding-top:10px;">
              <strong>${t('Helplines:', 'உதவி எண்கள்:')}</strong> GCC 1913 · WhatsApp 94450 61913 · Water 1916 · Power 94987 94987 · CM Helpline 1100 · Emergency 112
            </div>
          </div>`
    }
  `;
}

function renderContacts() {
  return `
    ${backButton('home')}
    <h1>${t('Official contacts', 'அதிகாரப்பூர்வ தொடர்புகள்')}</h1>
    <p class="muted">${t('Live-verified government portals and helplines for Pallikaranai Wards 190 & 191.', 'பள்ளிக்கரணை வார்டு 190 & 191-க்கான சரிபார்க்கப்பட்ட அரசு தொடர்புகள்.')}</p>
    <div class="card">
      <label class="field-label" for="contact-search">${t('Search portals or services', 'சேவைகளைத் தேடு')}</label>
      <input id="contact-search" class="input" type="search" placeholder="${t('Property Tax, Water Tanker, EB Quick Pay, 1913...', 'சொத்து வரி, குடிநீர் டேங்கர், மின் கட்டணம்...')}" />
    </div>
    ${VERIFIED_CONTACTS.map(
      (p) => `<div class="card">
        <div class="sub-row">
          <div>
            <h2>${t(p.nameEn, p.nameTa)}</h2>
            <p class="muted" style="font-size:16px;">${t(p.coversEn, p.coversTa)}</p>
          </div>
          <a class="btn btn-primary" href="tel:${p.helpline.replace(/\s+/g, '')}">${ico('phone', 18)}<span>${t('Call', 'அழை')} ${p.helpline}</span></a>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${p.links.map((l) => `<a class="btn" style="min-height:44px;font-size:16px;" href="${l.url}" target="_blank" rel="noreferrer">${ico('external', 16)}<span>${t(l.labelEn, l.labelTa)}</span></a>`).join('')}
        </div>
      </div>`
    ).join('')}
  `;
}

function renderSummary() {
  const bars = [
    { labelEn: 'Pothole', labelTa: 'சாலை குழி', pct: 68, count: 11 },
    { labelEn: 'Drainage', labelTa: 'வடிகால்', pct: 48, count: 8 },
    { labelEn: 'Streetlight', labelTa: 'தெருவிளக்கு', pct: 32, count: 5 },
    { labelEn: 'Garbage', labelTa: 'குப்பை', pct: 24, count: 4 }
  ];
  return `
    ${backButton('home')}
    <div class="sub-row">
      <h1>${t('Ward summary', 'வார்டு சுருக்கம்')} · ${state.ward}</h1>
      <button class="btn btn-primary" type="button" onclick="triggerUndo('Ward summary copied.','வார்டு சுருக்கம் நகலெடுக்கப்பட்டது.');">${ico('copy', 18)}<span>${t('Copy summary', 'சுருக்கத்தை நகலெடு')}</span></button>
    </div>
    <p class="muted">${t('Sample data — not official records. Resolved pins remain on the map for 30 days, then move to the List archive.', 'மாதிரி தரவு — அதிகாரப்பூர்வ பதிவு அல்ல. தீர்க்கப்பட்டவை 30 நாட்களுக்குப் பின் காப்பகத்திற்கு செல்லும்.')}</p>
    <div class="card">
      <h2>${ico('chart', 22)} ${t('Top categories', 'முக்கிய வகைகள்')}</h2>
      ${bars
        .map(
          (b) => `<div>
            <div class="sub-row" style="font-size:17px;"><strong>${t(b.labelEn, b.labelTa)}</strong><span class="tabular">${b.count}</span></div>
            <div class="bar-track"><div class="bar-fill ${b.pct > 55 ? 'amber' : ''}" style="width:${b.pct}%;"></div></div>
          </div>`
        )
        .join('')}
    </div>
    <div class="card">
      <h2>${t('Oldest unresolved issues', 'நீண்ட நாட்களாகத் தீராதவை')}</h2>
      <p><strong>PIN-DEMO-1</strong> — ${t('Deep pothole near Oil Mill junction (14 votes · 4 days)', 'ஆயில் மில் சந்திப்பு குழி (14 ஆதரவு · 4 நாள்)')}</p>
    </div>
  `;
}

function renderAbout() {
  return `
    ${backButton('home')}
    <h1>${t('About and privacy', 'தகவல் மற்றும் தனியுரிமை')}</h1>
    <div class="card">
      <h2>${ico('shield', 22)} ${t('Privacy promise', 'தனியுரிமை உறுதிமொழி')}</h2>
      <p>${t('• No login required to view or report civic issues.', '• புகார்களைப் பார்க்கவும் பதிவு செய்யவும் உள்நுழைவு தேவையில்லை.')}</p>
      <p>${t('• No personal data (name, phone, or email) is collected.', '• பெயர், தொலைபேசி எண், மின்னஞ்சல் சேகரிக்கப்படுவதில்லை.')}</p>
      <p>${t('• Photo location metadata (EXIF/GPS) is stripped automatically on upload.', '• புகைப்படத்தில் உள்ள இடம் சார்ந்த மெட்டாடேட்டா தானாக நீக்கப்படும்.')}</p>
    </div>
    <div class="card-amber">
      <h2>${t('Independent community tracker', 'சுயாதீன சமூக தளம்')}</h2>
      <p>${t('PinOor is not a government portal. Always file official complaints with GCC (1913), CMWSSB (1916), TNPDCL (94987 94987), CM Helpline (1100), or ERSS (112). Ward 190 & 191 borders shown are approximate.', 'PinOor ஒரு அரசு இணையதளம் அல்ல. அதிகாரப்பூர்வ புகார்களுக்கு GCC 1913, CMWSSB 1916, TNPDCL 94987 94987 அல்லது 112-ஐப் பயன்படுத்தவும்.')}</p>
    </div>
  `;
}

function renderModerator() {
  return `
    ${backButton('home')}
    <div class="sub-row">
      <h1>${ico('lock', 24)} ${t('Moderator page (protected)', 'மதிப்பாய்வாளர் பக்கம் (பாதுகாக்கப்பட்டது)')}</h1>
      <div class="lang-switch">
        <button class="lang-btn ${state.modMode === 'login' ? 'active' : ''}" type="button" onclick="state.modMode='login';render();">${t('Login view', 'உள்நுழைவு')}</button>
        <button class="lang-btn ${state.modMode === 'queue' ? 'active' : ''}" type="button" onclick="state.modMode='queue';render();">${t('Queue view', 'வரிசை')}</button>
      </div>
    </div>

    ${
      state.modMode === 'login'
        ? `<div class="card" style="max-width:460px;">
            <h2>${t('Moderator sign in', 'மதிப்பாய்வாளர் உள்நுழைவு')}</h2>
            <p class="muted" style="font-size:16px;">${t('Email + password only (bcryptjs hash in server env, HttpOnly same-origin cookie). No public signup, no email magic links.', 'சேவையகத்தில் பாதுகாக்கப்பட்ட மின்னஞ்சல் + கடவுச்சொல் மட்டுமே.')}</p>
            <div>
              <label class="field-label" for="mod-email">${t('Email', 'மின்னஞ்சல்')}</label>
              <input id="mod-email" class="input" type="email" placeholder="mod@example.com" />
            </div>
            <div>
              <label class="field-label" for="mod-pass">${t('Password', 'கடவுச்சொல்')}</label>
              <input id="mod-pass" class="input" type="password" placeholder="••••••••" />
            </div>
            <button class="btn btn-primary" type="button" onclick="state.modMode='queue';render();">${ico('lock', 18)}<span>${t('Sign in (preview)', 'உள்நுழை (மாதிரி)')}</span></button>
          </div>`
        : `<div class="card">
            <div class="sub-row">
              <h2>${t('Moderation queue (2 items)', 'மதிப்பாய்வு வரிசை (2)')}</h2>
              <button class="btn" type="button" onclick="state.modMode='login';render();">${t('Sign out', 'வெளியேறு')}</button>
            </div>
            <div class="card-soft">
              <div class="sub-row">
                <strong>PIN-DEMO-1 · Flagged as duplicate (2 flags)</strong>
                ${statusBadge('under_appeal', state.lang)}
              </div>
              <p class="muted" style="font-size:16px;">${t('Audit log: Flagged twice · Ward 190', 'மதிப்பாய்வு பதிவு: 2 புகார்கள் · வார்டு 190')}</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="btn btn-primary" type="button">${ico('check', 18)}<span>${t('Approve / keep', 'அனுமதி')}</span></button>
                <button class="btn" type="button">${t('Mark resolved', 'தீர்க்கப்பட்டது')}</button>
                <button class="btn btn-danger" type="button">${t('Hide / reject', 'நிராகரி')}</button>
              </div>
            </div>
          </div>`
    }
  `;
}

function renderIcons() {
  return `
    <h1>${t('Non-neon PWA icon & favicon proposals', 'நியான் இல்லாத PWA ஐகான் வடிவங்கள்')}</h1>
    <p class="muted">${t('Used ONLY for the installed home-screen app icon and browser favicon — never shown inside web pages. Palette strictly #0F5257, #FAF8F4, and #F2A93B.', 'ஆப் ஐகான் மற்றும் ஃபேவிகானுக்கு மட்டுமே — இணையப் பக்கங்களில் காட்டப்படாது.')}</p>
    ${ICON_PROPOSALS.map(
      (p) => `<div class="card">
        <h2>${p.id}. ${t(p.nameEn, p.nameTa)}</h2>
        <p class="muted" style="font-size:16px;">${t(p.descEn, p.descTa)}</p>
        <div class="icon-sizes">
          ${[16, 32, 64, 192]
            .map(
              (sz) => `<div class="icon-size-cell">
                <div class="icon-preview-frame" style="width:${sz}px;height:${sz}px;">${p.svg.replace('<svg ', `<svg width="${sz}" height="${sz}" `)}</div>
                <span>${sz}px</span>
              </div>`
            )
            .join('')}
          <div class="icon-size-cell">
            <div class="icon-preview-frame circle-mask" style="width:64px;height:64px;">${p.svg.replace('<svg ', '<svg width="64" height="64" ')}</div>
            <span>${t('Circle mask', 'வட்ட வடிவம்')}</span>
          </div>
        </div>
      </div>`
    ).join('')}
  `;
}

function renderPage() {
  switch (state.page) {
    case 'home': return renderHome();
    case 'report': return renderReport();
    case 'map': return renderMap();
    case 'list': return renderList();
    case 'detail': return renderDetail();
    case 'my-reports': return renderMyReports();
    case 'pins-explained': return renderPinsExplained();
    case 'help': return renderHelp();
    case 'contacts': return renderContacts();
    case 'summary': return renderSummary();
    case 'about': return renderAbout();
    case 'moderator': return renderModerator();
    case 'icons': return renderIcons();
    default: return renderHome();
  }
}

function setLang(l) {
  state.lang = l;
  document.getElementById('lang-en').classList.toggle('active', l === 'en');
  document.getElementById('lang-ta').classList.toggle('active', l === 'ta');
  render();
}

function setViewport(vp) {
  state.viewport = vp;
  const frame = document.getElementById('device-frame');
  frame.classList.toggle('phone', vp === 'phone');
  frame.classList.toggle('desktop', vp === 'desktop');
  document.getElementById('vp-phone').classList.toggle('active', vp === 'phone');
  document.getElementById('vp-desktop').classList.toggle('active', vp === 'desktop');
}

function renderPageStrip() {
  const strip = document.getElementById('page-strip');
  strip.innerHTML = PAGES.map(
    (p) => `<button class="page-chip ${state.page === p.id ? 'active' : ''}" type="button" onclick="go('${p.id}')">${t(p.en, p.ta)}</button>`
  ).join('');
}

function render() {
  renderPageStrip();
  const root = document.getElementById('app-root');
  root.innerHTML = `${topBar()}<div class="app-main">${renderPage()}</div>${undoToast()}${footer()}${bottomBar()}`;
}

document.getElementById('vp-phone').addEventListener('click', () => setViewport('phone'));
document.getElementById('vp-desktop').addEventListener('click', () => setViewport('desktop'));
document.getElementById('lang-en').addEventListener('click', () => setLang('en'));
document.getElementById('lang-ta').addEventListener('click', () => setLang('ta'));

render();
