# Kaoru Miyagawa · 宫川手作游戏馆

Personal indie game gallery and playable web exhibition hosted on GitHub Pages (`https://kaorumiyagawa.github.io/`).

## Quick Configuration (`site.config.js`)
Edit `site.config.js` to plug in your live links anytime — blank fields stay hidden automatically (zero dead links):
- `links.x`: Your X (Twitter) profile URL
- `links.afdian`: Your Afdian supporter page (shown in TactileLab unlock & redeem screens)
- `links.kofi`: Your Ko-fi supporter page (shown in TactileLab unlock & redeem screens)

## Local Development & Updating TactileLab
```bash
npm install
npm run build        # Re-bundles ../TactileLab (minified) + builds dist/
npm run preview      # Serves built dist/ at http://127.0.0.1:4173/
```

Push to `main` to deploy automatically to GitHub Pages via `.github/workflows/deploy.yml`.

## Adding a Future Web Game
1. Place the built static game bundle in a folder (e.g. `vendor-bundles/<slug>/`) and copy it inside `scripts/build.mjs`.
2. In `src/data/games.js`, update the entry's `status` to `'live'` and set `href: './<slug>/'`.
3. Run `npm run build` and push to `main`.
