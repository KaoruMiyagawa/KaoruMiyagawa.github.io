import { SITE_CONFIG } from '../site.config.js';
import { EXHIBITIONS } from './data/games.js';

const LANG_KEY = 'kaoru_gallery_lang';

const STRINGS = {
  zh: {
    pageTitle: '宫川手作游戏馆 · Kaoru Miyagawa',
    xLabel: '关注 X',
    afdianLabel: '爱发电支持',
    kofiLabel: 'Ko-fi',
    githubLabel: 'GitHub',
    catalogueIndex: (no, year) => `展品 ${no} · ${year}`,
    liveBadge: '网页即玩',
    studioBadge: '打磨中',
    enterToyDirect: '直接体验此件',
    enterGameDirect: '点开即玩',
    playFilm: '播放宣传片',
    archiveHeading: '工作室档案',
    archiveNote: '仅在画质与交互手感达到标准后，才陆续开放网页即玩。',
    playAction: '进入游玩',
    supportPrompt: '支持作者',
  },
  en: {
    pageTitle: 'Kaoru Miyagawa · Playable Objects & Indie Games',
    xLabel: 'Follow on X',
    afdianLabel: 'Afdian',
    kofiLabel: 'Ko-fi',
    githubLabel: 'GitHub',
    catalogueIndex: (no, year) => `Work ${no} · ${year}`,
    liveBadge: 'Playable',
    studioBadge: 'In Craft',
    enterToyDirect: 'Open this object',
    enterGameDirect: 'Play now',
    playFilm: 'Watch promo film',
    archiveHeading: 'In the Studio',
    archiveNote: 'New pieces open for instant browser play only once visual fidelity and feel hold up.',
    playAction: 'Play',
    supportPrompt: 'Support',
  },
};

function resolveInitialLang() {
  try {
    const qp = (new URLSearchParams(window.location.search).get('lang') || '').toLowerCase();
    if (qp === 'zh' || qp === 'en') {
      localStorage.setItem(LANG_KEY, qp);
      return qp;
    }
  } catch {}
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {}
  const nav = (navigator.language || 'en').toLowerCase();
  return nav.startsWith('zh') ? 'zh' : 'en';
}

let lang = resolveInitialLang();
// Persist active tab index independently for each live exhibition
const activePlateById = {};

const brandNameEl = document.getElementById('brandName');
const headerXLink = document.getElementById('headerXLink');
const headerXLabel = document.getElementById('headerXLabel');
const langBtns = Array.from(document.querySelectorAll('.lang-btn'));
const liveExhibitionsEl = document.getElementById('liveExhibitions');
const archiveHeading = document.getElementById('archiveHeading');
const archiveNote = document.getElementById('archiveNote');
const archiveLedger = document.getElementById('archiveLedger');
const colophonStatement = document.getElementById('colophonStatement');
const colophonCopy = document.getElementById('colophonCopy');
const colophonLinks = document.getElementById('colophonLinks');

function withLangParam(href, extraParams = {}) {
  const params = new URLSearchParams({ ...extraParams, lang });
  const sep = href.includes('?') ? '&' : '?';
  return `${href}${sep}${params.toString()}`;
}

function pauseAllVideosExcept(exceptVideo) {
  const videos = liveExhibitionsEl.querySelectorAll('video.plate-video');
  videos.forEach((v) => {
    if (v !== exceptVideo && !v.paused) {
      v.pause();
    }
  });
}

function renderMastheadAndFooter() {
  const t = STRINGS[lang];
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  document.title = t.pageTitle;
  brandNameEl.textContent = SITE_CONFIG.brand[lang];

  langBtns.forEach((btn) => {
    const isActive = btn.dataset.lang === lang;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  const xUrl = (SITE_CONFIG.links.x || '').trim();
  if (xUrl) {
    headerXLink.hidden = false;
    headerXLink.href = xUrl;
    headerXLabel.textContent = t.xLabel;
  } else {
    headerXLink.hidden = true;
  }

  colophonStatement.textContent = SITE_CONFIG.colophon[lang];
  colophonCopy.textContent = `${SITE_CONFIG.brand.en} · 2026`;

  const footerItems = [];
  if (xUrl) footerItems.push({ label: 'X / Twitter', href: xUrl });
  const afdian = (SITE_CONFIG.links.afdian || '').trim();
  const kofi = (SITE_CONFIG.links.kofi || '').trim();
  const github = (SITE_CONFIG.links.github || '').trim();
  if (lang === 'zh') {
    if (afdian) footerItems.push({ label: t.afdianLabel, href: afdian });
    if (kofi) footerItems.push({ label: t.kofiLabel, href: kofi });
  } else {
    if (kofi) footerItems.push({ label: t.kofiLabel, href: kofi });
    if (afdian) footerItems.push({ label: t.afdianLabel, href: afdian });
  }
  if (github) footerItems.push({ label: t.githubLabel, href: github });

  colophonLinks.innerHTML = footerItems
    .map(
      (item) =>
        `<a class="colophon-link" href="${item.href}" target="_blank" rel="noopener noreferrer">${item.label}</a>`
    )
    .join('');
}

function renderPlateSurface(work, plate) {
  const t = STRINGS[lang];
  const playHref = withLangParam(work.href);
  const directHref = plate.toyId ? withLangParam(work.href, { toy: plate.toyId }) : playHref;
  const openHint = plate.toyId ? t.enterToyDirect : t.enterGameDirect;

  if (plate.type === 'video') {
    const badgeText = plate.badge ? plate.badge[lang] : plate.duration || '';
    return `
      <div class="plate-frame is-video-frame">
        <div class="plate-mat plate-mat-video">
          <video
            class="plate-video"
            src="${plate.src}"
            poster="${plate.poster}"
            playsinline
            preload="metadata"
            controls
          ></video>
          <button
            type="button"
            class="video-play-overlay"
            aria-label="${work.title[lang]} — ${t.playFilm}"
          >
            <span class="video-play-pill">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="7 4 20 12 7 20 7 4"></polygon>
              </svg>
              <span>${t.playFilm}</span>
            </span>
          </button>
          ${badgeText ? `<span class="video-badge">${badgeText}</span>` : ''}
        </div>
        <div class="plate-footer">
          <span class="plate-caption">${plate.caption[lang]}</span>
          <a class="plate-open-hint plate-open-link" href="${playHref}">${openHint} ↗</a>
        </div>
      </div>
    `;
  }

  return `
    <a class="plate-frame" href="${directHref}" aria-label="${work.title[lang]} — ${openHint}">
      <div class="plate-mat">
        <img
          class="plate-image"
          src="${plate.src}"
          alt="${work.title[lang]} — ${plate.label[lang]}"
          width="1280"
          height="720"
          decoding="async"
        />
      </div>
      <div class="plate-footer">
        <span class="plate-caption">${plate.caption[lang]}</span>
        <span class="plate-open-hint">${openHint} ↗</span>
      </div>
    </a>
  `;
}

function bindVideoOverlay(stageSlot) {
  const video = stageSlot.querySelector('video.plate-video');
  const overlay = stageSlot.querySelector('.video-play-overlay');
  const badge = stageSlot.querySelector('.video-badge');
  if (!video || !overlay) return;

  const syncUi = () => {
    const playing = !video.paused && !video.ended;
    const atRestStartOrEnd = video.currentTime === 0 || video.ended;
    // Keep overlay crisp before first play / after end; once paused mid-video, leave native controls unobstructed
    overlay.classList.toggle('is-hidden', playing || !atRestStartOrEnd);
    if (badge) badge.classList.toggle('is-hidden', playing);
  };

  overlay.addEventListener('click', () => {
    pauseAllVideosExcept(video);
    video.play().catch(() => {});
  });

  video.addEventListener('play', () => {
    pauseAllVideosExcept(video);
    syncUi();
  });
  video.addEventListener('pause', syncUi);
  video.addEventListener('ended', syncUi);
  syncUi();
}

function renderLiveExhibitions() {
  const t = STRINGS[lang];
  const liveWorks = EXHIBITIONS.filter((g) => g.status === 'live');
  if (!liveWorks.length) return;

  liveExhibitionsEl.innerHTML = liveWorks
    .map((work, idx) => {
      const plates = work.plates || [];
      let activeIdx = activePlateById[work.id] ?? 0;
      if (activeIdx >= plates.length) activeIdx = 0;
      activePlateById[work.id] = activeIdx;
      const activePlate = plates[activeIdx];
      const playHref = withLangParam(work.href);
      const headingTag = idx === 0 ? 'h1' : 'h2';

      return `
        <section
          class="exhibition-hero${idx > 0 ? ' is-secondary' : ''}"
          data-work-id="${work.id}"
          aria-labelledby="exhibition-title-${work.id}"
        >
          <div class="hero-copy">
            <${headingTag} class="hero-title" id="exhibition-title-${work.id}">${work.title[lang]}</${headingTag}>
            <p class="hero-subtitle">${work.subtitle[lang]}</p>

            <div class="hero-meta-row">
              <span class="meta-catalogue">${t.catalogueIndex(work.no, work.year)}</span>
              <span class="meta-dot" aria-hidden="true"></span>
              <span class="meta-live"><span class="live-pulse" aria-hidden="true"></span>${t.liveBadge}</span>
            </div>

            <p class="hero-desc">${work.description[lang]}</p>

            <div class="hero-actions">
              <a class="play-cta" href="${playHref}">
                <span>${work.cta[lang]}</span>
                <svg class="cta-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </a>
            </div>

            <dl class="spec-ledger">
              ${work.specs
                .map(
                  (s) => `
                <div class="spec-cell">
                  <dt>${s.label[lang]}</dt>
                  <dd>${s.value[lang]}</dd>
                </div>
              `
                )
                .join('')}
            </dl>
          </div>

          <div class="hero-stage">
            <div class="stage-slot">
              ${renderPlateSurface(work, activePlate)}
            </div>

            <div class="plate-switcher" role="tablist" aria-label="${work.title[lang]} plates">
              ${plates
                .map(
                  (plate, pIdx) => `
                <button
                  type="button"
                  class="plate-tab${pIdx === activeIdx ? ' is-active' : ''}${plate.type === 'video' ? ' is-video-tab' : ''}"
                  role="tab"
                  aria-selected="${pIdx === activeIdx}"
                  data-plate-idx="${pIdx}"
                >${plate.label[lang]}</button>
              `
                )
                .join('')}
            </div>
          </div>
        </section>
      `;
    })
    .join('');

  // Bind video overlays and tab switching for each live exhibition independently
  liveWorks.forEach((work) => {
    const section = liveExhibitionsEl.querySelector(`[data-work-id="${work.id}"]`);
    if (!section) return;
    const stageSlot = section.querySelector('.stage-slot');
    const tabs = Array.from(section.querySelectorAll('.plate-tab'));
    bindVideoOverlay(stageSlot);

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextIdx = Number(btn.dataset.plateIdx);
        if (Number.isNaN(nextIdx) || nextIdx === activePlateById[work.id]) return;

        // Pause any active video in this exhibition before swapping
        const prevVideo = stageSlot.querySelector('video.plate-video');
        if (prevVideo && !prevVideo.paused) prevVideo.pause();

        activePlateById[work.id] = nextIdx;
        const nextPlate = work.plates[nextIdx];

        tabs.forEach((b, i) => {
          const active = i === nextIdx;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });

        stageSlot.classList.add('is-swapping');
        window.setTimeout(() => {
          stageSlot.innerHTML = renderPlateSurface(work, nextPlate);
          bindVideoOverlay(stageSlot);
          stageSlot.classList.remove('is-swapping');
        }, 110);
      });
    });
  });
}

function renderArchive() {
  const t = STRINGS[lang];
  archiveHeading.textContent = t.archiveHeading;
  archiveNote.textContent = t.archiveNote;

  archiveLedger.innerHTML = EXHIBITIONS.map((item) => {
    const isLive = item.status === 'live';
    const summary = isLive ? item.subtitle[lang] : item.summary[lang];
    const actionHtml = isLive
      ? `<a class="ledger-action" href="${withLangParam(item.href)}">${t.playAction} <span aria-hidden="true">→</span></a>`
      : `<span class="ledger-status">${t.studioBadge}</span>`;

    return `
      <li class="ledger-row${isLive ? ' is-live' : ''}">
        <span class="ledger-no">${item.no}</span>
        <div class="ledger-main">
          <div class="ledger-title-line">
            <span class="ledger-title">${item.title[lang]}</span>
            <span class="ledger-medium">${item.medium[lang]}</span>
          </div>
          <p class="ledger-summary">${summary}</p>
        </div>
        <div class="ledger-end">${actionHtml}</div>
      </li>
    `;
  }).join('');
}

function renderAll() {
  renderMastheadAndFooter();
  renderLiveExhibitions();
  renderArchive();
}

langBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const next = btn.dataset.lang;
    if (next === lang) return;
    lang = next;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
    renderAll();
  });
});

renderAll();
