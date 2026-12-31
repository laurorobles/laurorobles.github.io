import L from 'leaflet';
import { CATALOG_DATABASE, WORLD_TOUR_CITIES } from './data.js';

// =========================================================================
// LAURO ROBLES // LAO — CYBERNETIC BRUTALIST ARCHIVE ENGINE (V2.0)
// =========================================================================

const ALBUM_IDS = ['la_culebra_raum010', 'chapultepec', 'clasicos_vol1', 'singularity'];
const EP_IDS = ['lo_que_queda', 'coastal_acid', 'protective_core', 'untitled_extasis027', 'perfil', 'catedral', 'amen_ep'];
const SINGLE_IDS = ['sendero', 'guacamaya', 'fake_doi'];

const allEntries = Object.values(CATALOG_DATABASE);

const albumsList = ALBUM_IDS.map(id => CATALOG_DATABASE[id]).filter(Boolean);
const epsList = EP_IDS.map(id => CATALOG_DATABASE[id]).filter(Boolean);
const singlesList = SINGLE_IDS.map(id => CATALOG_DATABASE[id]).filter(Boolean);
const officialReleases = [...albumsList, ...epsList, ...singlesList];

const soundcloudEdits = allEntries.filter(it => it.id.startsWith('sc-'));
const artProjects = allEntries.filter(it => it.id.startsWith('art-'));
const dspPlugins = allEntries.filter(it => it.id.startsWith('plugin-'));
const mixesArchive = allEntries.filter(it => it.id.startsWith('mix-'));
const gumroadPacks = allEntries.filter(it => it.id.startsWith('gumroad-'));
const pressArchive = allEntries.filter(it => it.id.startsWith('press-'));
const videoArchive = allEntries.filter(
  it => it.id.startsWith('video-') || it.id.startsWith('venice-2024') || it.streamType === 'youtube'
);

// Deduplicate videos by id
const uniqueVideos = Array.from(new Map(videoArchive.map(v => [v.id, v])).values());

// =========================================================================
// DOM HELPERS
// =========================================================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getYouTubeId(payload = '') {
  if (!payload) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(payload)) return payload;
  const m = payload.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : payload;
}

// =========================================================================
// COUNTS & LIVE CLOCK
// =========================================================================
function updateCounts() {
  $('#count-discography').textContent = officialReleases.length + soundcloudEdits.length;
  $('#count-art').textContent = artProjects.length;
  $('#count-dsp').textContent = dspPlugins.length;
  $('#count-mixes').textContent = mixesArchive.length;
  $('#count-videos').textContent = uniqueVideos.length;
  $('#count-pedagogy').textContent = gumroadPacks.length + 2;
  $('#count-cv').textContent = WORLD_TOUR_CITIES.length;
  $('#count-press').textContent = pressArchive.length;

  $('#kpi-releases').textContent = officialReleases.length + soundcloudEdits.length;
  $('#kpi-cities').textContent = WORLD_TOUR_CITIES.length;
  const kpiDsp = $('#kpi-dsp');
  if (kpiDsp) kpiDsp.textContent = dspPlugins.length;
}

const NEWS_HIGHLIGHTS = [
  {
    date: '27 NOV 2026 // LP VINYL 12" & DIGITAL',
    tag: 'NEW RELEASE',
    title: '[RAUM010] La Culebra — Live from the 60th Biennale di Venezia with TONO',
    desc: 'Grabación oficial de la presentación en la 60ª Bienal de Arte de Venecia (2024) junto a TONO. Editado por Kuboraum Editions en vinilo 12" y formato digital.',
    itemId: 'la_culebra_raum010',
    links: [
      { label: 'KUBORAUM EDITIONS ↗', url: 'https://www.kuboraum.com/editions/' }
    ]
  },
  {
    date: '2026 // WEB AUDIO & DSP',
    tag: 'WEB APPS',
    title: 'Omnifon, Sonido 13 Piano & Extasis Rhythm (Web)',
    desc: 'Nuevos instrumentos experimentales y herramientas de síntesis DSP ejecutables directamente desde el navegador: síntesis algorítmica, microtonalidad inspirada en Julián Carrillo y caja de ritmos polirrítmica de 12-bit.',
    itemId: 'plugin-omnifon',
    links: [
      { label: 'OMNIFON ↗', url: 'https://laurorobles.github.io/Omnifon/' },
      { label: 'SONIDO 13 ↗', url: 'https://laurorobles.github.io/sonido13-piano/' },
      { label: 'EXTASIS RHYTHM ↗', url: 'https://laurorobles.github.io/ExtasisRhythm/' }
    ]
  },
  {
    date: '2026 // LIVE CLUB SET',
    tag: 'AUDIO',
    title: 'Lao — Live at Drama (2026)',
    desc: 'Sesión grabada en vivo explorando clubbing periférico, percusión territorial y ediciones exclusivas de Extasis Records.',
    itemId: 'mix-drama-2026',
    playId: 'mix-drama-2026'
  },
  {
    date: '2025 // EP OFICIAL',
    tag: 'RELEASE',
    title: 'Lo Que Queda, Vuelve — Terminal Records',
    desc: 'Lanzamiento colaborativo editado por Terminal Records. Disponible para escucha directa y descarga en Bandcamp.',
    itemId: 'lo_que_queda',
    playId: 'lo_que_queda'
  }
];

function renderNews() {
  const grid = $('#grid-news');
  if (!grid) return;
  const countEl = $('#count-news');
  if (countEl) countEl.textContent = NEWS_HIGHLIGHTS.length;

  grid.innerHTML = NEWS_HIGHLIGHTS.map(n => `
    <article class="news-card" data-item-id="${esc(n.itemId)}">
      <div class="news-meta-row">
        <span>${esc(n.date)}</span>
        <span class="sys-badge">${esc(n.tag)}</span>
      </div>
      <h3 class="news-title">${esc(n.title)}</h3>
      <p class="news-desc">${esc(n.desc)}</p>
      <div class="news-footer">
        ${n.playId ? `<button class="card-btn play-btn" data-play-id="${esc(n.playId)}">▶ PLAY</button>` : ''}
        ${(n.links || []).map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener" class="card-btn" onclick="event.stopPropagation()">${esc(l.label)}</a>`).join('')}
        <button class="card-btn" data-open-id="${esc(n.itemId)}">DOSSIER →</button>
      </div>
    </article>
  `).join('');
}

function startClock() {
  const el = $('#live-clock');
  if (!el) return;
  const tick = () => {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('es-MX', {
      timeZone: 'America/Mexico_City',
      hour12: false
    });
  };
  tick();
  setInterval(tick, 1000);
}

// =========================================================================
// CARD RENDERERS
// =========================================================================
function renderCatalogCard(item) {
  const canPlay = item.streamType && item.streamType !== 'none' && item.streamType !== 'youtube';
  const primaryLink = item.links?.bc || item.links?.sc || item.links?.web || item.links?.github || item.links?.gumroad || '';
  const primaryLabel = item.links?.bc ? 'BC ↗'
    : item.links?.sc ? 'SC ↗'
    : item.links?.web ? 'WEB APP ↗'
    : item.links?.github ? 'GITHUB ↗'
    : item.links?.gumroad ? 'GUMROAD ↗'
    : 'LINK ↗';

  return `
    <article class="item-card" data-item-id="${esc(item.id)}">
      <div class="item-thumb-wrap">
        <img src="${esc(item.cover || '/images/lao_portrait.jpg')}" alt="${esc(item.title)}" class="item-thumb" loading="lazy" decoding="async" />
        ${item.year ? `<span class="item-year-tag">${esc(item.year)}</span>` : ''}
      </div>
      <div class="item-body">
        <div class="item-type">${esc(item.type || 'ARCHIVE')}</div>
        <div class="item-title">${esc(item.title)}</div>
        <div class="item-sub">${esc(item.subtitle || '')}</div>
        <div class="item-actions">
          ${canPlay ? `<button class="card-btn play-btn" data-play-id="${esc(item.id)}">▶ PLAY</button>` : ''}
          ${primaryLink ? `<a href="${esc(primaryLink)}" target="_blank" rel="noopener" class="card-btn" onclick="event.stopPropagation()">${primaryLabel}</a>` : ''}
          <button class="card-btn" data-open-id="${esc(item.id)}">INFO</button>
        </div>
      </div>
    </article>
  `;
}

function renderDiscography(filter = 'all') {
  const grid = $('#grid-discography');
  let items = [];
  if (filter === 'albums') items = albumsList;
  else if (filter === 'eps') items = epsList;
  else if (filter === 'singles') items = singlesList;
  else if (filter === 'soundcloud') items = soundcloudEdits;
  else items = [...albumsList, ...epsList, ...singlesList, ...soundcloudEdits];

  grid.innerHTML = items.map(renderCatalogCard).join('');
}

function renderArt() {
  const list = $('#grid-art');
  list.innerHTML = artProjects.map(item => `
    <article class="portfolio-row" data-item-id="${esc(item.id)}">
      <img src="${esc(item.cover || '/images/lao_portrait.jpg')}" alt="${esc(item.title)}" class="portfolio-thumb" loading="lazy" />
      <div class="portfolio-info">
        <div class="item-type">${esc(item.type)}</div>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.desc || item.subtitle || '')}</p>
      </div>
      <div class="portfolio-meta">
        <span>${esc(item.year || '')}</span>
        <span class="sys-badge">DOSSIER →</span>
      </div>
    </article>
  `).join('');
}

function renderDSP() {
  $('#grid-dsp').innerHTML = dspPlugins.map(renderCatalogCard).join('');
}

function renderMixes() {
  $('#grid-mixes').innerHTML = mixesArchive.map(renderCatalogCard).join('');
}

function renderGumroad() {
  $('#grid-gumroad').innerHTML = gumroadPacks.map(renderCatalogCard).join('');
}

function renderPress() {
  const list = $('#grid-press');
  list.innerHTML = pressArchive.map(item => {
    const ext = item.links?.web || item.links?.yt || item.links?.sc || '';
    return `
      <article class="press-row" data-item-id="${esc(item.id)}">
        <div class="press-year">${esc(item.year || '----')}</div>
        <div>
          <div class="press-title">${esc(item.title)}</div>
          <div class="press-sub">${esc(item.subtitle || item.type || '')}</div>
        </div>
        <div>
          ${ext ? `<a href="${esc(ext)}" target="_blank" rel="noopener" class="sys-btn" onclick="event.stopPropagation()">READ ↗</a>` : `<span class="sys-badge">DOSSIER</span>`}
        </div>
      </article>
    `;
  }).join('');
}

function renderVideos() {
  const grid = $('#grid-videos');
  grid.innerHTML = uniqueVideos.map((item, idx) => {
    const ytId = getYouTubeId(item.streamPayload);
    const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/mqdefault.jpg` : (item.cover || '/images/lao_portrait.jpg');
    return `
      <article class="video-item ${idx === 0 ? 'active' : ''}" data-yt-id="${esc(ytId)}" data-video-title="${esc(item.title)}" data-video-type="${esc(item.type || 'VIDEO')}">
        <img src="${esc(thumb)}" alt="${esc(item.title)}" class="video-item-thumb" loading="lazy" />
        <div class="video-item-info">
          <div class="item-type">${esc(item.year || '')} // ${esc(item.type || 'VIDEO')}</div>
          <div class="item-title">${esc(item.title)}</div>
        </div>
      </article>
    `;
  }).join('');

  grid.addEventListener('click', (e) => {
    const card = e.target.closest('.video-item');
    if (!card) return;
    const ytId = card.dataset.ytId;
    if (!ytId) return;
    $$('.video-item').forEach(el => el.classList.remove('active'));
    card.classList.add('active');
    $('#video-stage-title').textContent = card.dataset.videoTitle;
    $('#video-stage-badge').textContent = card.dataset.videoType;
    $('#video-stage-iframe').src = `https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`;
  });
}

// =========================================================================
// DOSSIER SLIDE-OVER DRAWER
// =========================================================================
const drawer = $('#dossier-drawer');
const backdrop = $('#drawer-backdrop');

function openDossier(itemId) {
  const item = CATALOG_DATABASE[itemId];
  if (!item) return;

  $('#drawer-id').textContent = `FILE // ${item.id.toUpperCase()}`;

  const detailsHtml = (item.details && item.details.length)
    ? `<div class="drawer-details">${item.details.map(d => `<div>— ${esc(d)}</div>`).join('')}</div>`
    : '';

  const linkMap = [
    ['bc', 'BANDCAMP ↗'],
    ['sc', 'SOUNDCLOUD ↗'],
    ['github', 'GITHUB ↗'],
    ['gumroad', 'GUMROAD ↗'],
    ['yt', 'YOUTUBE ↗'],
    ['web', 'WEBSITE ↗']
  ];

  const linksHtml = linkMap
    .filter(([k]) => item.links && item.links[k])
    .map(([k, label]) => `<a href="${esc(item.links[k])}" target="_blank" rel="noopener" class="brutal-btn">${label}</a>`)
    .join('');

  const canPlay = item.streamType && item.streamType !== 'none' && item.streamType !== 'youtube';

  $('#drawer-body').innerHTML = `
    <img src="${esc(item.cover || '/images/lao_portrait.jpg')}" alt="${esc(item.title)}" class="drawer-cover" />
    <div class="sys-badge">${esc(item.type || 'ARCHIVE')} ${item.year ? `// ${esc(item.year)}` : ''}</div>
    <h3 class="drawer-title">${esc(item.title)}</h3>
    <div class="drawer-subtitle">${esc(item.subtitle || '')}</div>
    <p class="body-copy">${esc(item.desc || '')}</p>
    ${detailsHtml}
    <div class="drawer-links">
      ${canPlay ? `<button class="brutal-btn primary" data-play-id="${esc(item.id)}">▶ REPRODUCIR AUDIO</button>` : ''}
      ${linksHtml}
    </div>
  `;

  backdrop.hidden = false;
  drawer.classList.add('open');
  drawer.setAttribute('aria-hidden', 'false');
}

function closeDossier() {
  drawer.classList.remove('open');
  drawer.setAttribute('aria-hidden', 'true');
  backdrop.hidden = true;
}

$('#drawer-close').addEventListener('click', closeDossier);
backdrop.addEventListener('click', closeDossier);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDossier();
});

// =========================================================================
// MINIMAL AUDIO DOCK
// =========================================================================
const audioDock = $('#audio-dock');
const dockWrap = $('#dock-player-wrap');
const dockTitle = $('#dock-title');
const dockSource = $('#dock-source');
const dockMinBtn = $('#dock-minimize');
const navPlayerBtn = $('#btn-toggle-player-nav');

function playItem(itemId) {
  const item = CATALOG_DATABASE[itemId];
  if (!item) return;

  let embedHtml = '';
  if (item.streamType === 'bandcamp' && item.streamPayload) {
    const isTrack = String(item.streamPayload).startsWith('track=');
    const param = isTrack ? item.streamPayload : `album=${item.streamPayload}`;
    embedHtml = `<iframe style="border:0;width:100%;height:120px;" src="https://bandcamp.com/EmbeddedPlayer/${param}/size=large/bgcol=111111/linkcol=00ff66/tracklist=false/artwork=small/transparent=true/" seamless></iframe>`;
    dockSource.textContent = 'BANDCAMP';
  } else if (item.streamType === 'soundcloud' && item.streamPayload) {
    const encoded = encodeURIComponent(item.streamPayload);
    embedHtml = `<iframe width="100%" height="120" scrolling="no" frameborder="no" allow="autoplay" src="https://w.soundcloud.com/player/?url=${encoded}&color=%2300ff66&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false"></iframe>`;
    dockSource.textContent = 'SOUNDCLOUD';
  } else if (item.streamType === 'direct_audio' && item.streamPayload) {
    embedHtml = `<audio controls autoplay style="width:100%;height:48px;background:#111;"><source src="${esc(item.streamPayload)}" /></audio>`;
    dockSource.textContent = 'AUDIO';
  } else {
    openDossier(itemId);
    return;
  }

  dockTitle.textContent = item.title;
  dockWrap.innerHTML = embedHtml;
  dockWrap.classList.remove('minimized');
  dockMinBtn.textContent = '–';
  audioDock.hidden = false;
  if (navPlayerBtn) navPlayerBtn.textContent = '[ PLAYING ]';
}

dockMinBtn.addEventListener('click', () => {
  const isMin = dockWrap.classList.toggle('minimized');
  dockMinBtn.textContent = isMin ? '+' : '–';
});

$('#dock-close').addEventListener('click', () => {
  dockWrap.innerHTML = '';
  audioDock.hidden = true;
  if (navPlayerBtn) navPlayerBtn.textContent = '[ STANDBY ]';
});

if (navPlayerBtn) {
  navPlayerBtn.addEventListener('click', () => {
    if (audioDock.hidden) {
      playItem('chapultepec');
    } else {
      dockMinBtn.click();
    }
  });
}

// Global click delegation for cards & play buttons
document.addEventListener('click', (e) => {
  const playBtn = e.target.closest('[data-play-id]');
  if (playBtn) {
    e.stopPropagation();
    playItem(playBtn.dataset.playId);
    return;
  }
  const openBtn = e.target.closest('[data-open-id]');
  if (openBtn) {
    e.stopPropagation();
    openDossier(openBtn.dataset.openId);
    return;
  }
  const card = e.target.closest('[data-item-id]');
  if (card) {
    openDossier(card.dataset.itemId);
  }
});

// =========================================================================
// WORLD TOUR CYBERNETIC MAP & TABLE
// =========================================================================
let tourMap = null;
let tourMarkersLayer = null;
let currentRegion = 'all';

function initTourMap() {
  const mapEl = $('#cyber-map');
  if (!mapEl) return;

  tourMap = L.map(mapEl, {
    center: [24, -20],
    zoom: 2,
    minZoom: 2,
    scrollWheelZoom: false
  });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18
  }).addTo(tourMap);

  tourMarkersLayer = L.layerGroup().addTo(tourMap);
  renderTourView();
}

function renderTourView() {
  const query = ($('#tour-search')?.value || '').toLowerCase().trim();
  const filtered = WORLD_TOUR_CITIES.filter(c => {
    const matchRegion = currentRegion === 'all' || c.region === currentRegion;
    const matchQuery = !query || [c.name, c.country, c.venue, c.years, c.dossier]
      .some(f => String(f || '').toLowerCase().includes(query));
    return matchRegion && matchQuery;
  });

  $('#tour-result-count').textContent = `${filtered.length} REGISTROS`;

  $('#tour-table-body').innerHTML = filtered.map(c => `
    <tr>
      <td class="font-mono">${esc(c.years || '')}</td>
      <td><strong>${esc(c.name)}</strong></td>
      <td class="font-mono">${esc(c.country || '')}</td>
      <td>${esc(c.venue || '')}</td>
      <td class="text-muted">${esc(c.dossier || '')}</td>
    </tr>
  `).join('');

  if (tourMarkersLayer) {
    tourMarkersLayer.clearLayers();
    filtered.forEach(c => {
      if (typeof c.lat !== 'number' || typeof c.lon !== 'number') return;
      const marker = L.circleMarker([c.lat, c.lon], {
        radius: c.isHQ ? 7 : 5,
        color: '#00ff66',
        fillColor: '#00ff66',
        fillOpacity: 0.65,
        weight: 1
      });
      marker.bindPopup(`
        <div style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #111;">
          <strong>${esc(c.name)} (${esc(c.country)})</strong><br/>
          ${esc(c.years)} — ${esc(c.venue)}<br/>
          <span style="opacity:0.8">${esc(c.dossier || '')}</span>
        </div>
      `);
      marker.addTo(tourMarkersLayer);
    });
  }
}

// =========================================================================
// THEME, NAVIGATION & FILTERS
// =========================================================================
function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('lao-theme', next);
}

const savedTheme = localStorage.getItem('lao-theme');
if (savedTheme) document.documentElement.setAttribute('data-theme', savedTheme);

$('#btn-theme-desktop')?.addEventListener('click', toggleTheme);
$('#btn-theme-mobile')?.addEventListener('click', toggleTheme);

// Mobile sidebar toggle
const sidebar = $('#sidebar');
const menuBtn = $('#btn-menu-toggle');
menuBtn?.addEventListener('click', () => {
  const open = sidebar.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.textContent = open ? 'INDEX [✕]' : 'INDEX [+]';
});

$$('.nav-item').forEach(link => {
  link.addEventListener('click', () => {
    sidebar.classList.remove('open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = 'INDEX [+]';
    }
  });
});

// Active section spy
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      $$('.nav-item').forEach(a => {
        a.classList.toggle('active', a.dataset.section === id);
      });
    }
  });
}, { rootMargin: '-20% 0px -65% 0px' });

$$('.archive-section').forEach(sec => observer.observe(sec));

// Discography filters
$('#discography-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  $$('#discography-filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderDiscography(btn.dataset.filter);
});

// Tour filters & search
$('#tour-filters')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.filter-btn');
  if (!btn) return;
  $$('#tour-filters .filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentRegion = btn.dataset.region;
  renderTourView();
});

$('#tour-search')?.addEventListener('input', renderTourView);

// =========================================================================
// BOOT
// =========================================================================
updateCounts();
startClock();
renderNews();
renderDiscography('all');
renderArt();
renderDSP();
renderMixes();
renderVideos();
renderGumroad();
renderPress();
initTourMap();
