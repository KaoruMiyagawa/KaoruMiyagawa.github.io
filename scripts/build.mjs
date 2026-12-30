import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { SITE_CONFIG } from '../site.config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const vendorTactileDir = path.join(rootDir, 'vendor-bundles', 'tactilelab');
const tactileSourceDir = path.resolve(rootDir, SITE_CONFIG.tactileLab.sourceDir);
const skipSync = process.argv.includes('--no-sync');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.cpSync(src, dest, { recursive: true });
}

async function syncAndBundleTactileLab() {
  if (skipSync || !fs.existsSync(path.join(tactileSourceDir, 'src', 'app.js'))) {
    if (!fs.existsSync(path.join(vendorTactileDir, 'app.bundle.js'))) {
      throw new Error(
        `TactileLab bundle missing at ${vendorTactileDir} and source not found at ${tactileSourceDir}`
      );
    }
    console.log('[build] Using pre-bundled vendor-bundles/tactilelab');
    return;
  }

  console.log(`[build] Bundling & minifying TactileLab from ${tactileSourceDir}...`);
  fs.rmSync(vendorTactileDir, { recursive: true, force: true });
  ensureDir(vendorTactileDir);

  await esbuild.build({
    entryPoints: [path.join(tactileSourceDir, 'src', 'app.js')],
    outfile: path.join(vendorTactileDir, 'app.bundle.js'),
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020', 'safari14'],
    legalComments: 'none',
  });

  await esbuild.build({
    entryPoints: [path.join(tactileSourceDir, 'styles.css')],
    outfile: path.join(vendorTactileDir, 'styles.min.css'),
    bundle: true,
    minify: true,
    target: ['es2020', 'safari14'],
    legalComments: 'none',
  });

  for (const file of ['icon.svg', 'manifest.json']) {
    const srcPath = path.join(tactileSourceDir, file);
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, path.join(vendorTactileDir, file));
    }
  }

  let html = fs.readFileSync(path.join(tactileSourceDir, 'index.html'), 'utf8');
  html = html
    .replace('./styles.css', './styles.min.css')
    .replace('<script type="module" src="./src/app.js"></script>', '<!-- TACTILE_WEB_CONFIG -->\n  <script type="module" src="./app.bundle.js"></script>');

  // Inject OpenGraph tags for direct TactileLab sharing on X
  const ogTags = `  <meta name="description" content="TactileLab · 67 handcrafted everyday tactile objects with procedural Web Audio acoustics — play instantly in your browser." />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="TactileLab · 67 Everyday Tactile Objects" />
  <meta property="og:description" content="Wall switches, mechanical keys, clinking ice glass, rainy window squeegee & 63 more procedural tactile objects." />
  <meta property="og:image" content="${SITE_CONFIG.siteUrl}/assets/og-cover.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:image" content="${SITE_CONFIG.siteUrl}/assets/og-cover.png" />`;

  html = html.replace('<link rel="manifest"', `${ogTags}\n  <link rel="manifest"`);
  fs.writeFileSync(path.join(vendorTactileDir, 'index.html'), html, 'utf8');

  const jsKB = (fs.statSync(path.join(vendorTactileDir, 'app.bundle.js')).size / 1024).toFixed(1);
  const cssKB = (fs.statSync(path.join(vendorTactileDir, 'styles.min.css')).size / 1024).toFixed(1);
  console.log(`[build] TactileLab bundled: app.bundle.js (${jsKB} KB), styles.min.css (${cssKB} KB)`);
}

async function buildGallery() {
  console.log('[build] Building Editorial Gallery site into dist/...');
  fs.rmSync(distDir, { recursive: true, force: true });
  ensureDir(distDir);
  ensureDir(path.join(distDir, 'assets'));

  // Copy static assets (fonts, plates, og-cover, favicon)
  copyDir(path.join(rootDir, 'assets'), path.join(distDir, 'assets'));

  // Bundle Gallery JS & CSS
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'main.js')],
    outfile: path.join(distDir, 'assets', 'gallery.js'),
    bundle: true,
    minify: true,
    format: 'esm',
    target: ['es2020', 'safari14'],
    legalComments: 'none',
  });

  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'styles.css')],
    outfile: path.join(distDir, 'assets', 'gallery.css'),
    bundle: true,
    minify: true,
    external: ['*.woff2', '*.woff', '*.ttf', '*.png', '*.svg'],
    target: ['es2020', 'safari14'],
    legalComments: 'none',
  });

  // Rewrite relative font paths in built CSS (src/styles.css -> assets/gallery.css)
  let builtCss = fs.readFileSync(path.join(distDir, 'assets', 'gallery.css'), 'utf8');
  builtCss = builtCss.replace(/\.\.\/assets\/fonts\//g, './fonts/');
  fs.writeFileSync(path.join(distDir, 'assets', 'gallery.css'), builtCss, 'utf8');

  // Build index.html
  let indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  indexHtml = indexHtml
    .replace('./src/styles.css', './assets/gallery.css')
    .replace('./src/main.js', './assets/gallery.js')
    .replace(/https:\/\/kaorumiyagawa\.github\.io/g, SITE_CONFIG.siteUrl.replace(/\/+$/, ''));
  fs.writeFileSync(path.join(distDir, 'index.html'), indexHtml, 'utf8');

  // Copy 404.html, privacy.html & create .nojekyll
  if (fs.existsSync(path.join(rootDir, '404.html'))) {
    fs.copyFileSync(path.join(rootDir, '404.html'), path.join(distDir, '404.html'));
  }
  if (fs.existsSync(path.join(rootDir, 'privacy.html'))) {
    fs.copyFileSync(path.join(rootDir, 'privacy.html'), path.join(distDir, 'privacy.html'));
  }
  fs.writeFileSync(path.join(distDir, '.nojekyll'), '', 'utf8');

  // Copy CNAME if present
  if (fs.existsSync(path.join(rootDir, 'CNAME'))) {
    fs.copyFileSync(path.join(rootDir, 'CNAME'), path.join(distDir, 'CNAME'));
  }

  // Copy bundled TactileLab into dist/tactilelab/ and inject live runtime config from site.config.js
  const distTactileDir = path.join(distDir, 'tactilelab');
  copyDir(vendorTactileDir, distTactileDir);
  if (fs.existsSync(path.join(rootDir, 'privacy.html'))) {
    fs.copyFileSync(path.join(rootDir, 'privacy.html'), path.join(distTactileDir, 'privacy.html'));
  }

  // Copy bundled FruitPress WebGL2 HTML5 edition into dist/fruitpress/
  const vendorFruitPressDir = path.join(rootDir, 'vendor-bundles', 'fruitpress');
  if (fs.existsSync(path.join(vendorFruitPressDir, 'index.html'))) {
    const distFruitPressDir = path.join(distDir, 'fruitpress');
    copyDir(vendorFruitPressDir, distFruitPressDir);
    console.log(`[build] Copied FruitPress WebGL2 bundle into ${distFruitPressDir}`);
  }

  const webConfigPayload = {
    webEdition: Boolean(SITE_CONFIG.tactileLab.webEdition),
    skipPrivacyModal: Boolean(SITE_CONFIG.tactileLab.skipPrivacyModal),
    disableRewardedAd: Boolean(SITE_CONFIG.tactileLab.disableRewardedAd),
    galleryUrl: SITE_CONFIG.tactileLab.galleryUrl || '../',
    xUrl: SITE_CONFIG.links.x || '',
    afdianUrl: SITE_CONFIG.links.afdian || '',
    kofiUrl: SITE_CONFIG.links.kofi || '',
  };

  const configScript = `<script>window.__TACTILE_WEB_CONFIG__=${JSON.stringify(webConfigPayload)};</script>`;
  const tactileHtmlPath = path.join(distTactileDir, 'index.html');
  let tactileHtml = fs.readFileSync(tactileHtmlPath, 'utf8');
  tactileHtml = tactileHtml.replace('<!-- TACTILE_WEB_CONFIG -->', configScript);
  fs.writeFileSync(tactileHtmlPath, tactileHtml, 'utf8');

  console.log(`[build] Production site ready at ${distDir}`);
}

await syncAndBundleTactileLab();
await buildGallery();
