// Compare two static builds without reusing a browser cache between trials.
import { chromium } from 'playwright-core';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { preview } from '../scripts/preview.mjs';

const { pieces, series } = JSON.parse(readFileSync('catalog.json', 'utf8'));
const paths = [...pieces.map(p => 'pieces/' + p.slug + '/'),
  ...series.flatMap(s => s.books.map(b => 'series/' + s.slug + '/' + b.slug + '/'))];
const runs = Number(process.env.RUNS || 5);
if (!Number.isInteger(runs) || runs <= 0 || runs % 2 === 0) throw Error('RUNS must be a positive odd integer');
const mbps = Number(process.env.MBPS || 4);
const latency = Number(process.env.RTT || 80);
const server = preview(0, { directory: process.argv[2] || 'dist', compress: true });
await once(server, 'listening');
const root = 'http://127.0.0.1:' + server.address().port + '/piano/';
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  console.log(JSON.stringify({ build: process.argv[2] || 'dist', chrome: browser.version(), mbps, latency, runs }));
  for (const path of paths) {
    const results = [];
    for (let i = 0; i < runs; i++) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false, latency, downloadThroughput: mbps * 125000, uploadThroughput: 125000
      });
      await page.goto(root);
      await page.evaluate(path => {
        document.querySelector('a[href="./' + path + '"]').addEventListener('click', () => {
          sessionStorage.setItem('start', performance.timeOrigin + performance.now());
        });
      }, path);
      await page.addInitScript(() => {
        const start = Number(sessionStorage.getItem('start'));
        function check() {
          const score = document.querySelector('#sheet svg .vf-stavenote, #sheet svg .note');
          if (!score || !document.querySelector('#play')?.offsetWidth ||
              !document.querySelector('#sheet svg')?.clientWidth || document.fonts.status !== 'loaded') {
            requestAnimationFrame(check);
            return;
          }
          requestAnimationFrame(() => {
            const nav = performance.getEntriesByType('navigation')[0];
            window.timing = {
              ms: Math.round(performance.timeOrigin + performance.now() - start),
              ttfb: Math.round(nav.responseStart)
            };
          });
        }
        requestAnimationFrame(check);
      });
      await page.locator('a[href="./' + path + '"]').click({ noWaitAfter: true });
      await page.waitForURL(root + path, { waitUntil: 'commit' });
      await page.waitForFunction(() => window.timing);
      const data = await page.evaluate(() => window.timing);
      if (process.env.AUDIO_READY) {
        await page.waitForFunction(() => bank.filter(Boolean).length ===
          (typeof sound === 'undefined' ? samples.length : sound.length + 1));
        data.audioMs = await page.evaluate(() => Math.round(performance.timeOrigin + performance.now() -
          Number(sessionStorage.getItem('start'))));
      }
      results.push(data.ms);
      console.log(JSON.stringify({ path, trial: i + 1, ...data }));
      await page.close();
    }
    const median = results.sort((a, b) => a - b)[Math.floor(runs / 2)];
    console.log(JSON.stringify({ path, median }));
  }
} finally {
  await browser?.close();
  server.close();
}
