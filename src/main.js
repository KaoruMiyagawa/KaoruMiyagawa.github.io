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
    moreLiveHeading: '更多可玩作品',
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
    moreLiveHeading: 'More Playable Works',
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
let activePlateIdx = 0;

const brandNameEl = document.getElementById('brandName');
const headerXLink = document.getElementById('headerXLink');
const headerXLabel = document.getElementById('headerXLabel');
const langBtns = Array.from(document.querySelectorAll('.lang-btn'));
const featuredEl = document.getElementById('featuredExhibition');
const moreLiveSection = document.getElementById('moreLiveSection');
const moreLiveHeading = document.getElementById('moreLiveHeading');
const moreLiveGrid = document.getElementById('moreLiveGrid');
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

function renderFeatured() {
  const t = STRINGS[lang];
  const liveWorks = EXHIBITIONS.filter((g) => g.status === 'live');
  const hero = liveWorks[0];
  if (!hero) return;

  const plates = hero.plates || [];
  if (activePlateIdx >= plates.length) activePlateIdx = 0;
  const activePlate = plates[activePlateIdx];
  const playHref = withLangParam(hero.href);
  const directToyHref = activePlate?.toyId ? withLangParam(hero.href, { toy: activePlate.toyId }) : playHref;

  featuredEl.innerHTML = `
    <div class="hero-copy">
      <h1 class="hero-title" id="heroTitle">${hero.title[lang]}</h1>
      <p class="hero-subtitle">${hero.subtitle[lang]}</p>

      <div class="hero-meta-row">
        <span class="meta-catalogue">${t.catalogueIndex(hero.no, hero.year)}</span>
        <span class="meta-dot" aria-hidden="true"></span>
        <span class="meta-live"><span class="live-pulse" aria-hidden="true"></span>${t.liveBadge}</span>
      </div>

      <p class="hero-desc">${hero.description[lang]}</p>

      <div class="hero-actions">
        <a class="play-cta" href="${playHref}" id="primaryPlayBtn">
          <span>${hero.cta[lang]}</span>
          <svg class="cta-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </a>
      </div>

      <dl class="spec-ledger">
        ${hero.specs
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
      <a class="plate-frame" href="${directToyHref}" aria-label="${hero.title[lang]} — ${t.enterToyDirect}">
        <div class="plate-mat">
          <img
            class="plate-image"
            id="heroPlateImg"
            src="${activePlate.src}"
            alt="${hero.title[lang]} — ${activePlate.label[lang]}"
            width="1200"
            height="900"
            decoding="async"
          />
        </div>
        <div class="plate-footer">
          <span class="plate-caption" id="heroPlateCaption">${activePlate.caption[lang]}</span>
          <span class="plate-open-hint">${t.enterToyDirect} ↗</span>
        </div>
      </a>

      <div class="plate-switcher" role="tablist" aria-label="Exhibition plates">
        ${plates
          .map(
            (plate, idx) => `
          <button
            type="button"
            class="plate-tab${idx === activePlateIdx ? ' is-active' : ''}"
            role="tab"
            aria-selected="${idx === activePlateIdx}"
            data-plate-idx="${idx}"
          >${plate.label[lang]}</button>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  const plateImg = featuredEl.querySelector('#heroPlateImg');
  const plateCaption = featuredEl.querySelector('#heroPlateCaption');
  const plateFrame = featuredEl.querySelector('.plate-frame');
  const tabs = Array.from(featuredEl.querySelectorAll('.plate-tab'));

  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextIdx = Number(btn.dataset.plateIdx);
      if (Number.isNaN(nextIdx) || nextIdx === activePlateIdx) return;
      activePlateIdx = nextIdx;
      const nextPlate = plates[activePlateIdx];

      tabs.forEach((b, i) => {
        const active = i === activePlateIdx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (plateImg) {
        plateImg.classList.add('is-swapping');
        window.setTimeout(() => {
          plateImg.src = nextPlate.src;
          plateImg.alt = `${hero.title[lang]} — ${nextPlate.label[lang]}`;
          if (plateCaption) plateCaption.textContent = nextPlate.caption[lang];
          if (plateFrame) {
            plateFrame.href = nextPlate.toyId ? withLangParam(hero.href, { toy: nextPlate.toyId }) : playHref;
          }
          plateImg.classList.remove('is-swapping');
        }, 120);
      }
    });
  });

  // Render any additional live works automatically when 2+ live games exist
  const extraLive = liveWorks.slice(1);
  if (extraLive.length > 0) {
    moreLiveSection.hidden = false;
    moreLiveHeading.textContent = t.moreLiveHeading;
    moreLiveGrid.innerHTML = extraLive
      .map(
        (g) => `
      <a class="live-work-item" href="${withLangParam(g.href)}">
        <div class="live-work-head">
          <span class="ledger-no">${g.no}</span>
          <span class="ledger-status is-live">${t.liveBadge}</span>
        </div>
        <h3 class="live-work-title">${g.title[lang]}</h3>
        <p class="live-work-desc">${g.subtitle?.[lang] || g.description?.[lang] || ''}</p>
        <span class="live-work-cta">${t.playAction} →</span>
      </a>
    `
      )
      .join('');
  } else {
    moreLiveSection.hidden = true;
  }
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
  renderFeatured();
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
