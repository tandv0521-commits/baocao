#!/usr/bin/env node
/**
 * Strict allowlist packager & verifier for GitHub Pages deployment.
 * - Copies ONLY explicitly allowlisted runtime web files into the target staging dir (_site).
 * - Rejects symlinks, hard links, special files, case mismatches, forbidden files, and extra files.
 * - Cross-checks sw.js STATIC_ASSETS, manifest.json icons/screenshots, and Noel Window dynamic assets.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT_ALLOWLIST = [
  '.nojekyll',
  'index.html',
  'sw.js',
  'period-control.js',
  'report-sync.js',
  'manifest.json',
  'favicon.ico',
  'favicon.png',
  'apple-touch-icon.png',
  'icon-192.png',
  'icon-512.png',
  'tienphong_logo2.png',
  'tienphong_banner.jpg',
  'banner_tet_2027.jpg',
  'banner_thang11_trianculture.jpg',
];

const ASSETS_ALLOWLIST = [
  // Core Be Vietnam Pro fonts
  'assets/fonts/be-vietnam-pro-latin-400.woff2',
  'assets/fonts/be-vietnam-pro-latin-500.woff2',
  'assets/fonts/be-vietnam-pro-latin-600.woff2',
  'assets/fonts/be-vietnam-pro-latin-700.woff2',
  'assets/fonts/be-vietnam-pro-latin-800.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-400.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-500.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-600.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-700.woff2',
  'assets/fonts/be-vietnam-pro-vietnamese-800.woff2',

  // Noel Window dynamic theme (v284)
  'assets/noel-window/v284/audio/jingle-bells.mp3',
  'assets/noel-window/v284/font/cormorant-garamond-600-latin.woff2',
  'assets/noel-window/v284/font/cormorant-garamond-600-vietnamese.woff2',
  'assets/noel-window/v284/img/children-play-blue-v2.png',
  'assets/noel-window/v284/img/children-play-green-v2.png',
  'assets/noel-window/v284/img/children-run-red-v3.png',
  'assets/noel-window/v284/img/garden-day-1280.webp',
  'assets/noel-window/v284/img/garden-day-768.webp',
  'assets/noel-window/v284/img/garden-night-1280.webp',
  'assets/noel-window/v284/img/garden-night-768.webp',
  'assets/noel-window/v284/img/kitten-atlas.webp',
  'assets/noel-window/v284/img/preview.webp',
  'assets/noel-window/v284/img/red-snowflake-tile.webp',
  'assets/noel-window/v284/img/window-frame-desktop.svg',
  'assets/noel-window/v284/img/window-frame-mobile.svg',
  'assets/noel-window/v284/img/window-visitors-rig.png',
  'assets/noel-window/v284/noel-interior.css',
  'assets/noel-window/v284/noel-interior.js',
  'assets/noel-window/v284/noel-window.css',
  'assets/noel-window/v284/noel-window.js',

  // Tet 2027 interior dynamic theme (v1)
  'assets/tet-interior/v1/audio/nhactet.mp3',
  'assets/tet-interior/v1/tet-interior.css',
  'assets/tet-interior/v1/tet-interior.js',
  'assets/tet-interior/v1/tet-wish-card-pa3c.webp',
  'assets/tet-interior/v1/gate/art.html',
  'assets/tet-interior/v1/gate/wide.webp',
  'assets/tet-interior/v1/gate/portrait.webp',
  'assets/tet-interior/v1/gate/standard.webp',
  'assets/tet-interior/v1/login-m-v413.webp',
  'assets/tet-interior/v1/login-fan-v415.webp',
  'assets/tet-interior/v1/login-silk-v415.webp',

  // Default 365-day theme (Sac Nuoc Ban Mai) plates & preview
  'assets/tailwind.generated.css',
  'assets/plates/brand-logo.png',
  'assets/plates/profile-pipes-v411.webp',
  'assets/plates/studio-b21a-v425.webp',
  'assets/plates/water-caustic-right.png',
  'assets/plates/water-ribbon-left.png',
  'assets/snbm_theme_preview.png',
];

const NOEL_REQUIRED_DYNAMIC_ASSETS = [
  'assets/noel-window/v284/noel-interior.css',
  'assets/noel-window/v284/noel-interior.js',
  'assets/noel-window/v284/noel-window.css',
  'assets/noel-window/v284/noel-window.js',
  'assets/noel-window/v284/audio/jingle-bells.mp3',
  'assets/noel-window/v284/font/cormorant-garamond-600-latin.woff2',
  'assets/noel-window/v284/font/cormorant-garamond-600-vietnamese.woff2',
  'assets/noel-window/v284/img/garden-day-768.webp',
  'assets/noel-window/v284/img/garden-day-1280.webp',
  'assets/noel-window/v284/img/garden-night-768.webp',
  'assets/noel-window/v284/img/garden-night-1280.webp',
  'assets/noel-window/v284/img/window-frame-desktop.svg',
  'assets/noel-window/v284/img/window-frame-mobile.svg',
  'assets/noel-window/v284/img/window-visitors-rig.png',
  'assets/noel-window/v284/img/kitten-atlas.webp',
  'assets/noel-window/v284/img/preview.webp',
  'assets/noel-window/v284/img/red-snowflake-tile.webp',
  'assets/noel-window/v284/img/children-play-blue-v2.png',
  'assets/noel-window/v284/img/children-play-green-v2.png',
  'assets/noel-window/v284/img/children-run-red-v3.png',
];

const TET_REQUIRED_DYNAMIC_ASSETS = [
  'assets/tet-interior/v1/audio/nhactet.mp3',
  'assets/tet-interior/v1/tet-interior.css',
  'assets/tet-interior/v1/tet-interior.js',
  'assets/tet-interior/v1/tet-wish-card-pa3c.webp',
  'assets/tet-interior/v1/gate/art.html',
  'assets/tet-interior/v1/gate/wide.webp',
  'assets/tet-interior/v1/gate/portrait.webp',
  'assets/tet-interior/v1/gate/standard.webp',
  'assets/tet-interior/v1/login-m-v413.webp',
  'assets/tet-interior/v1/login-fan-v415.webp',
  'assets/tet-interior/v1/login-silk-v415.webp',
  'assets/noel-window/v284/font/cormorant-garamond-600-latin.woff2',
  'assets/noel-window/v284/font/cormorant-garamond-600-vietnamese.woff2',
];

const FORBIDDEN_PATTERNS = [
  /\.(xlsx|xls|csv|docx|doc|bak|ps1|py|zip|tar|gz|7z|sql|dump|url|md)$/i,
  /\.bak[^/]*$/i,
  /(^|\/)\.env(\.|$)/i,
  /(^|\/)(\.DS_Store|Thumbs\.db)$/i,
  /(backup|tai_khoan|users_backup)/i,
];

function parseArgs(argv) {
  let srcDir = process.cwd();
  let outDir = path.resolve(srcDir, '_site');
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--src' && argv[i + 1]) {
      srcDir = path.resolve(argv[++i]);
    } else if (argv[i] === '--out' && argv[i + 1]) {
      outDir = path.resolve(argv[++i]);
    }
  }
  return { srcDir, outDir };
}

function fail(msg) {
  console.error('[DEPLOY-VERIFY FAIL] ' + msg);
  process.exit(1);
}

/**
 * Verifies every path segment exists with exact case sensitivity,
 * parent segments are real directories (never symlinks),
 * and target is a safe regular file (no symlinks, hard links, or special files).
 */
function assertSafeRegularFile(baseDir, relPosixPath) {
  const segments = relPosixPath.split('/');
  let cur = baseDir;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg || seg === '.' || seg === '..') {
      fail(`Unsafe path segment in "${relPosixPath}"`);
    }
    const entries = fs.readdirSync(cur);
    if (!entries.includes(seg)) {
      fail(`Missing or case-mismatched path "${relPosixPath}" (failed at segment "${seg}" in "${cur}")`);
    }
    cur = path.join(cur, seg);
    const st = fs.lstatSync(cur);
    if (st.isSymbolicLink()) {
      fail(`Symlink rejected at "${relPosixPath}" (segment "${seg}")`);
    }
    if (i < segments.length - 1) {
      if (!st.isDirectory()) {
        fail(`Expected directory at parent segment "${seg}" of "${relPosixPath}"`);
      }
    } else {
      if (!st.isFile()) {
        fail(`Non-regular file rejected at "${relPosixPath}"`);
      }
      if (typeof st.nlink === 'number' && st.nlink > 1) {
        fail(`Hard-linked file rejected (nlink=${st.nlink}) at "${relPosixPath}"`);
      }
    }
  }
  return cur;
}

function walkStagedFiles(dir, relPrefix = '') {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    const st = fs.lstatSync(full);
    if (st.isSymbolicLink()) {
      fail(`Symlink found inside staged output: "${rel}"`);
    }
    if (st.isDirectory()) {
      results.push(...walkStagedFiles(full, rel));
    } else if (st.isFile()) {
      results.push(rel);
    } else {
      fail(`Special file found inside staged output: "${rel}"`);
    }
  }
  return results;
}

function normalizeWebUrlToRelPath(rawUrl) {
  const clean = String(rawUrl || '').split('?')[0].split('#')[0].trim();
  if (!clean || clean === './' || clean === '/' || clean === '.') return 'index.html';
  return clean.replace(/^\.\//, '').replace(/^\//, '');
}

function main() {
  const { srcDir, outDir } = parseArgs(process.argv.slice(2));
  const resolvedSrc = path.resolve(srcDir);
  const resolvedOut = path.resolve(outDir);

  if (resolvedOut === resolvedSrc || resolvedSrc.startsWith(resolvedOut + path.sep)) {
    fail(`Output directory "${resolvedOut}" must not equal or enclose source directory "${resolvedSrc}"`);
  }

  // Build exact allowlist
  const allowlist = [...ROOT_ALLOWLIST, ...ASSETS_ALLOWLIST];

  // Optional CNAME preservation if repo root has CNAME file
  const rootEntries = fs.readdirSync(resolvedSrc);
  if (rootEntries.includes('CNAME')) {
    allowlist.push('CNAME');
  }

  // 1. Validate every allowlisted source file BEFORE copying
  for (const rel of allowlist) {
    assertSafeRegularFile(resolvedSrc, rel);
  }

  // 2. Clean & stage into outDir
  fs.rmSync(resolvedOut, { recursive: true, force: true });
  fs.mkdirSync(resolvedOut, { recursive: true });

  for (const rel of allowlist) {
    const srcPath = path.join(resolvedSrc, ...rel.split('/'));
    const dstPath = path.join(resolvedOut, ...rel.split('/'));
    fs.mkdirSync(path.dirname(dstPath), { recursive: true });
    fs.copyFileSync(srcPath, dstPath);
  }

  // 3. Verify 1-to-1 match between staged output and allowlist (zero extras, zero forbidden files)
  const stagedFiles = walkStagedFiles(resolvedOut).sort();
  const expectedFiles = [...new Set(allowlist)].sort();

  const expectedSet = new Set(expectedFiles);
  const stagedSet = new Set(stagedFiles);

  for (const f of stagedFiles) {
    if (!expectedSet.has(f)) {
      fail(`Unexpected extra file in staged output: "${f}"`);
    }
    const base = path.posix.basename(f);
    if (base.startsWith('.') && f !== '.nojekyll') {
      fail(`Unexpected hidden dotfile in staged output: "${f}"`);
    }
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.test(f)) {
        fail(`Forbidden file pattern matched in staged output: "${f}"`);
      }
    }
  }
  for (const f of expectedFiles) {
    if (!stagedSet.has(f)) {
      fail(`Missing expected allowlisted file in staged output: "${f}"`);
    }
  }

  // 4. Verify .nojekyll exists
  assertSafeRegularFile(resolvedOut, '.nojekyll');

  // 5. Verify all sw.js STATIC_ASSETS exist in staged output (exact case)
  const swText = fs.readFileSync(path.join(resolvedOut, 'sw.js'), 'utf8');
  const staticBlockMatch = swText.match(/const\s+STATIC_ASSETS\s*=\s*\[([\s\S]*?)\];/);
  if (!staticBlockMatch) {
    fail('Could not locate STATIC_ASSETS array in staged sw.js');
  }
  const swAssets = [];
  for (const m of staticBlockMatch[1].matchAll(/['"]([^'"]+)['"]/g)) {
    swAssets.push(m[1]);
  }
  if (swAssets.length === 0) {
    fail('STATIC_ASSETS array in sw.js is empty');
  }
  for (const rawUrl of swAssets) {
    const rel = normalizeWebUrlToRelPath(rawUrl);
    assertSafeRegularFile(resolvedOut, rel);
  }

  // 6. Verify all manifest.json start_url, icons, screenshots exist in staged output (exact case)
  const manifest = JSON.parse(fs.readFileSync(path.join(resolvedOut, 'manifest.json'), 'utf8'));
  const manifestUrls = [];
  if (manifest.start_url) manifestUrls.push(manifest.start_url);
  for (const item of manifest.icons || []) {
    if (item && item.src) manifestUrls.push(item.src);
  }
  for (const item of manifest.screenshots || []) {
    if (item && item.src) manifestUrls.push(item.src);
  }
  for (const rawUrl of manifestUrls) {
    const rel = normalizeWebUrlToRelPath(rawUrl);
    assertSafeRegularFile(resolvedOut, rel);
  }

  // 7. Verify Noel Window dynamic assets and index.html Noel version alignment
  const htmlText = fs.readFileSync(path.join(resolvedOut, 'index.html'), 'utf8');
  const noelVerMatch = htmlText.match(/NOEL_WINDOW_VERSION\s*=\s*['"]([^'"]+)['"]/);
  if (noelVerMatch && noelVerMatch[1] !== 'v284') {
    fail(`index.html NOEL_WINDOW_VERSION is "${noelVerMatch[1]}", please update ASSETS_ALLOWLIST in .github/scripts/stage-pages.mjs`);
  }
  for (const rel of NOEL_REQUIRED_DYNAMIC_ASSETS) {
    assertSafeRegularFile(resolvedOut, rel);
  }
  const tetVerMatch = htmlText.match(/TET_INTERIOR_VERSION\s*=\s*['"]([^'"]+)['"]/);
  if (tetVerMatch && tetVerMatch[1] !== 'v1') {
    fail(`index.html TET_INTERIOR_VERSION is "${tetVerMatch[1]}", please update ASSETS_ALLOWLIST in .github/scripts/stage-pages.mjs`);
  }
  for (const rel of TET_REQUIRED_DYNAMIC_ASSETS) {
    assertSafeRegularFile(resolvedOut, rel);
  }

  // 8. Verify no un-allowlisted file inside source assets/ was silently omitted
  if (fs.existsSync(path.join(resolvedSrc, 'assets'))) {
    const allSrcAssets = walkStagedFiles(path.join(resolvedSrc, 'assets'), 'assets');
    const missingFromAllowlist = allSrcAssets.filter((f) => !expectedSet.has(f));
    if (missingFromAllowlist.length > 0) {
      fail(
        `Source assets/ contains file(s) not listed in ASSETS_ALLOWLIST: ${missingFromAllowlist.join(', ')}. ` +
          'Add legitimate web assets to .github/scripts/stage-pages.mjs or remove unwanted files from assets/.'
      );
    }
  }

  // Print concise summary
  let totalBytes = 0;
  for (const f of stagedFiles) {
    totalBytes += fs.statSync(path.join(resolvedOut, ...f.split('/'))).size;
  }
  console.log(
    `[DEPLOY-VERIFY PASS] Staged ${stagedFiles.length} allowlisted files (${(totalBytes / (1024 * 1024)).toFixed(2)} MB) into "${resolvedOut}".`
  );
  console.log(
    `  - Verified ${swAssets.length} sw.js STATIC_ASSETS entries, ${manifestUrls.length} manifest.json URLs, ${NOEL_REQUIRED_DYNAMIC_ASSETS.length} Noel dynamic assets, and ${TET_REQUIRED_DYNAMIC_ASSETS.length} Tet dynamic assets.`
  );
}

main();
