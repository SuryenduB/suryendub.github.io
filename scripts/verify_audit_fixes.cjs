#!/usr/bin/env node
/*
 * Browser verification and screenshot capture for the 2026-12-29 persona UX audit fixes.
 * Uses Playwright with the installed Google Chrome binary (CHROME_PATH).
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, '_site');
const OUT_DIR = path.join(ROOT, 'screenshots', 'audit-fixes-2026-12-29');

let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('playwright-core');
}

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
};

function startServer(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let pathname = '/';
      try {
        pathname = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
      } catch {
        res.writeHead(400);
        res.end('Bad request');
        return;
      }
      const rel = pathname.replace(/^\/+/, '');
      let filePath = path.resolve(root, rel);
      if (filePath !== root && !filePath.startsWith(root + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
        const idx = path.join(filePath, 'index.html');
        if (fs.existsSync(idx)) filePath = idx;
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-store',
      });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, url: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, url } = await startServer(SITE_DIR);
  const chromePath = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const browser = await playwright.chromium.launch({
    headless: true,
    executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
  });

  const summary = {
    overflow: {},
    search: {},
    mobileMenuEscape: {},
    searchFocus: {},
    deepToc: {},
    codeCopy: {},
    thirdParty: {},
    failures: [],
  };

  const check = (label, ok, detail) => {
    if (!ok) {
      summary.failures.push(`${label}: ${detail}`);
    }
  };

  try {
    // 1. Responsive overflow checks at 320, 375, 768, 1024, 1440 px
    for (const width of [320, 375, 768, 1024, 1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: 844 } });
      const page = await ctx.newPage();
      await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);
      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      summary.overflow[width] = metrics;
      check(`overflow@${width}`, metrics.scrollWidth <= metrics.clientWidth, JSON.stringify(metrics));
      await ctx.close();
    }

    // 2. Desktop search: empty state, 5 queries, Escape focus restoration
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });
      await page.click('#nav-search-link');
      await page.waitForSelector('#beautifuljekyll-search-overlay:not([hidden])');
      await page.waitForTimeout(150);

      const emptyVisible = await page.isVisible('#search-empty-state');
      const suggestionCount = await page.locator('.search-suggestion-btn').count();
      summary.search.emptyStateVisible = emptyVisible;
      summary.search.suggestionCount = suggestionCount;
      check('search-empty-state', emptyVisible && suggestionCount >= 3, `visible=${emptyVisible}, count=${suggestionCount}`);
      await page.screenshot({ path: path.join(OUT_DIR, 'search-empty-state.png') });

      for (const q of ['password reset', 'PIM role activation', 'sign in error', 'cross-tenant architecture', 'Conditional Access']) {
        await page.fill('#nav-search-input', q);
        await page.waitForFunction(() => document.querySelectorAll('#search-results-container li.search-result-item').length > 0, { timeout: 5000 });
        const count = await page.locator('#search-results-container li.search-result-item').count();
        const firstTitle = await page.locator('#search-results-container .search-result-title').first().textContent();
        summary.search[q] = { count, firstTitle };
        check(`search:${q}`, count > 0, `count=${count}`);
      }
      await page.fill('#nav-search-input', 'PIM role activation');
      await page.waitForTimeout(250);
      await page.screenshot({ path: path.join(OUT_DIR, 'search-results-pim.png') });

      // Focus trap: Shift+Tab from input wraps to last suggestion button
      await page.focus('#nav-search-input');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      const desktopClosed = await page.locator('#beautifuljekyll-search-overlay').getAttribute('hidden');
      const desktopFocusId = await page.evaluate(() => document.activeElement && document.activeElement.id);
      summary.searchFocus.desktop = { closed: desktopClosed !== null, restoredFocusId: desktopFocusId };
      check('desktop-search-escape', desktopClosed !== null && desktopFocusId === 'nav-search-link', JSON.stringify(summary.searchFocus.desktop));
      await ctx.close();
    }

    // 3. Mobile menu Escape + Mobile search Escape focus restoration at 375x812
    {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
      const page = await ctx.newPage();
      await page.goto(`${url}/`, { waitUntil: 'domcontentloaded' });

      // Mobile menu Escape
      await page.click('.navbar-toggler');
      await page.waitForTimeout(350);
      const expandedBefore = await page.locator('.navbar-toggler').getAttribute('aria-expanded');
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);
      const expandedAfter = await page.locator('.navbar-toggler').getAttribute('aria-expanded');
      const menuOpenAfter = await page.evaluate(() => document.getElementById('main-navbar').classList.contains('show'));
      const focusIsToggler = await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('navbar-toggler'));
      summary.mobileMenuEscape = { expandedBefore, expandedAfter, menuOpenAfter, focusIsToggler };
      check('mobile-menu-escape', expandedBefore === 'true' && expandedAfter === 'false' && !menuOpenAfter && focusIsToggler, JSON.stringify(summary.mobileMenuEscape));
      await page.screenshot({ path: path.join(OUT_DIR, 'mobile-menu-after-escape.png') });

      // Mobile search Escape restores focus to menu toggle
      await page.click('.navbar-toggler');
      await page.waitForTimeout(350);
      await page.click('#nav-search-link');
      await page.waitForSelector('#beautifuljekyll-search-overlay:not([hidden])');
      await page.waitForTimeout(150);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(250);
      const mobileSearchClosed = await page.evaluate(() => document.getElementById('beautifuljekyll-search-overlay').hidden);
      const mobileFocusToggler = await page.evaluate(() => document.activeElement && document.activeElement.classList.contains('navbar-toggler'));
      summary.searchFocus.mobile = { closed: mobileSearchClosed, focusIsToggler: mobileFocusToggler };
      check('mobile-search-escape', mobileSearchClosed && mobileFocusToggler, JSON.stringify(summary.searchFocus.mobile));
      await ctx.close();
    }

    // 4. Deep TOC jump on /2023-02-09-cross-sync/
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${url}/2023-02-09-cross-sync/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#article-toc a[href="#6-test-provision-on-demand"]');
      await page.click('#article-toc a[href="#6-test-provision-on-demand"]');
      await page.waitForTimeout(2200);
      const headingRect = await page.evaluate(() => {
        const el = document.getElementById('6-test-provision-on-demand');
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), hash: window.location.hash };
      });
      summary.deepToc = headingRect;
      check('deep-toc-jump', headingRect.hash === '#6-test-provision-on-demand' && headingRect.top >= -10 && headingRect.top <= 180, JSON.stringify(headingRect));
      await page.screenshot({ path: path.join(OUT_DIR, 'cross-sync-deep-toc.png') });
      await ctx.close();
    }

    // 5. Code copy success & failure states
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(`${url}/2026-12-27-entra-lifecycle-workflows-as-code/`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.code-copy-btn');

      // Test failure path first (reject clipboard + return false from execCommand)
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: () => Promise.reject(new Error('Denied')) },
        });
        document.execCommand = () => false;
      });
      await page.locator('.code-copy-btn').first().click();
      await page.waitForTimeout(150);
      const failState = await page.locator('.code-copy-btn').first().evaluate((el) => ({
        text: el.textContent,
        state: el.dataset.copyState,
      }));
      summary.codeCopy.failure = failState;
      check('code-copy-failure', failState.state === 'error' && failState.text === 'Copy failed', JSON.stringify(failState));

      // Test success path
      await page.evaluate(() => {
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: { writeText: () => Promise.resolve() },
        });
      });
      await page.locator('.code-copy-btn').first().click();
      await page.waitForTimeout(150);
      const successState = await page.locator('.code-copy-btn').first().evaluate((el) => ({
        text: el.textContent,
        state: el.dataset.copyState,
      }));
      summary.codeCopy.success = successState;
      check('code-copy-success', successState.state === 'copied' && successState.text === 'Copied', JSON.stringify(successState));
      await ctx.close();
    }

    // 6. Screenshots for security, trust, maintenance, and 404 fixes
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      for (const item of [
        { name: 'powershell-connector-security.png', path: '/2024-03-01-Powershell-Connector-for-EntraID/' },
        { name: 'sample-post-demo-banner.png', path: '/2020-02-28-sample-markdown/' },
        { name: 'pim-safety-scaffolding.png', path: '/2024-02-26-SignInEveryTimeRoleActivation/' },
        { name: '404-recovery.png', path: '/404.html' },
      ]) {
        await page.goto(`${url}${item.path}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(250);
        await page.screenshot({ path: path.join(OUT_DIR, item.name) });
      }
      await ctx.close();
    }

    console.log(JSON.stringify(summary, null, 2));
    if (summary.failures.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
