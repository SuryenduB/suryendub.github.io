#!/usr/bin/env node
/*
 * Capture responsive desktop and mobile screenshots of the built site.
 *
 * Usage:
 *   npm install --no-save playwright
 *   npx playwright install chromium
 *   node scripts/screenshots.cjs
 *
 * Set CHROME_PATH to use an existing Chrome/Chromium binary. The script starts
 * a temporary static server on 127.0.0.1 and writes PNG files to screenshots/.
 */

const fs = require('fs');
const http = require('http');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, '_site');
const OUT_DIR = path.join(ROOT, 'screenshots');

let playwright;
try {
  playwright = require('playwright');
} catch (error) {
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

const ROUTES = [
  { name: 'home', url: '/', fullPage: true },
  { name: 'guides', url: '/guides/', fullPage: true },
  { name: 'topics', url: '/topics/', fullPage: true },
  { name: 'projects', url: '/projects/', fullPage: true },
  { name: 'about', url: '/aboutme/', fullPage: true },
  { name: 'privacy', url: '/privacy/', fullPage: true },
  { name: 'article-cover', url: '/2023-02-09-cross-sync/', fullPage: true },
  { name: 'article-code', url: '/2026-12-27-entra-lifecycle-workflows-as-code/', fullPage: false, midSelector: '.blog-post pre', midIndex: 0 },
  { name: 'tags', url: '/tags/', fullPage: false, midSelector: '#full-tags-list .linked-section', midIndex: 0 },
  { name: 'long-post', url: '/2024-03-01-Powershell-Connector-for-EntraID/', fullPage: false, midSelector: '.blog-post h2', midIndex: 2 },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true },
];

function startServer(root) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      } catch (error) {
        response.writeHead(400);
        response.end('Bad request');
        return;
      }
      const relative = pathname.replace(/^\/+/, '');
      let filePath = path.resolve(root, relative);
      if (filePath !== root && !filePath.startsWith(root + path.sep)) {
        response.writeHead(403);
        response.end('Forbidden');
        return;
      }
      try {
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, 'index.html');
        } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
          const withIndex = path.join(filePath, 'index.html');
          if (fs.existsSync(withIndex)) filePath = withIndex;
        }
        const stat = fs.statSync(filePath);
        const headers = {
          'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-store',
          'Accept-Ranges': 'bytes',
        };
        let status = 200;
        let start = 0;
        let end = stat.size - 1;
        const rangeHeader = request.headers.range;
        if (rangeHeader) {
          const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
          if (!match) {
            response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
            response.end();
            return;
          }
          if (match[1] === '') {
            const suffix = Number.parseInt(match[2], 10);
            if (!Number.isFinite(suffix) || suffix <= 0) {
              response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
              response.end();
              return;
            }
            start = Math.max(stat.size - suffix, 0);
          } else {
            start = Number.parseInt(match[1], 10);
            if (match[2] !== '') end = Number.parseInt(match[2], 10);
          }
          if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stat.size) {
            response.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
            response.end();
            return;
          }
          end = Math.min(end, stat.size - 1);
          status = 206;
          headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
        }
        headers['Content-Length'] = end >= start ? end - start + 1 : 0;
        response.writeHead(status, headers);
        if (request.method === 'HEAD' || stat.size === 0) {
          response.end();
          return;
        }
        fs.createReadStream(filePath, { start, end }).pipe(response);
      } catch (error) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
      }
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}

async function settlePage(page) {
  await page.evaluate(async () => {
    const fontWait = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    await Promise.race([fontWait, new Promise((resolve) => setTimeout(resolve, 3000))]);
    // The site uses smooth scrolling for anchors. Disable it while traversing
    // the page so lazy images are actually requested, then restore the top.
    document.documentElement.style.scrollBehavior = 'auto';
    const step = Math.max(400, Math.floor(window.innerHeight * 0.8));
    const height = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += step) {
      window.scrollTo({ top: y, left: 0, behavior: 'instant' });
      await new Promise((resolve) => requestAnimationFrame(() => resolve()));
      await new Promise((resolve) => setTimeout(resolve, 35));
    }
    await Promise.all(Array.from(document.images).map((image) => {
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
        setTimeout(resolve, 3000);
      });
    }));
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
  });
  await page.waitForTimeout(300);
}

async function main() {
  if (!fs.existsSync(path.join(SITE_DIR, 'index.html'))) {
    throw new Error('Built site not found. Run: bundle exec jekyll build');
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const executablePath = process.env.CHROME_PATH
    || (process.platform === 'darwin' && fs.existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
      ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
      : undefined);

  const { server, baseUrl } = await startServer(SITE_DIR);
  let browser;
  try {
    browser = await playwright.chromium.launch({
      headless: true,
      executablePath,
      args: ['--hide-scrollbars'],
    });
    console.log(`Screenshot server: ${baseUrl}`);
    for (const viewport of VIEWPORTS) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        isMobile: viewport.isMobile,
        hasTouch: viewport.isMobile,
        deviceScaleFactor: 1,
      });
      for (const route of ROUTES) {
        const page = await context.newPage();
        page.setDefaultTimeout(20000);
        const response = await page.goto(baseUrl + route.url, {
          waitUntil: 'domcontentloaded',
          timeout: 30000,
        });
        if (!response || !response.ok()) {
          throw new Error(`Failed to load ${route.url}: HTTP ${response ? response.status() : 'no response'}`);
        }
        await settlePage(page);
        if (route.fullPage) {
          const file = path.join(OUT_DIR, `${route.name}-${viewport.name}.png`);
          await page.screenshot({ path: file, fullPage: true });
          console.log(`wrote ${path.relative(ROOT, file)}`);
        } else {
          const topFile = path.join(OUT_DIR, `${route.name}-${viewport.name}-top.png`);
          await page.screenshot({ path: topFile });
          console.log(`wrote ${path.relative(ROOT, topFile)}`);
          const midTarget = page.locator(route.midSelector || '.blog-post h2').nth(route.midIndex || 0);
          if (await midTarget.count()) {
            await midTarget.scrollIntoViewIfNeeded();
            await page.waitForTimeout(300);
            const midFile = path.join(OUT_DIR, `${route.name}-${viewport.name}-mid.png`);
            await page.screenshot({ path: midFile });
            console.log(`wrote ${path.relative(ROOT, midFile)}`);
          }
        }
        await page.close();
      }
      await context.close();
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(error && error.stack ? error.stack : error);
  process.exitCode = 1;
});
