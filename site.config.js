/**
 * Centralized Site Configuration
 * Fill in your X, Afdian, or Ko-fi URLs anytime — blank links stay cleanly hidden (zero dead links).
 */
export const SITE_CONFIG = {
  siteUrl: 'https://kaorumiyagawa.github.io',
  brand: {
    zh: '宫川手作游戏馆',
    en: 'Kaoru Miyagawa',
  },
  tagline: {
    zh: '独立交互与小游戏作品集 · 点开即玩',
    en: 'Playable Objects & Indie Games · Instant in Browser',
  },
  colophon: {
    zh: '每一件作品都从材质、物理与声学细节手工打磨。仅上架画质无损、点开即玩的网页体验。',
    en: 'Each piece is crafted around tactile physics, material light, and procedural sound. Only lossless, instant-play web editions are exhibited here.',
  },
  links: {
    // Paste your X profile URL, e.g. 'https://x.com/yourhandle'
    x: '',
    // Paste your Afdian page URL for Chinese supporter codes, e.g. 'https://afdian.com/a/yourid'
    afdian: '',
    // Paste your Ko-fi page URL for global supporter codes, e.g. 'https://ko-fi.com/yourid'
    kofi: '',
    // GitHub profile (shown quietly in footer)
    github: 'https://github.com/KaoruMiyagawa',
  },
  tactileLab: {
    sourceDir: '../TactileLab',
    webEdition: true,
    skipPrivacyModal: true,
    disableRewardedAd: true,
    galleryUrl: '../',
  },
};
