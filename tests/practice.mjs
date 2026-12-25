import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { preview } from '../scripts/preview.mjs';

const server = preview(0);
await once(server, 'listening');
const root = 'http://127.0.0.1:' + server.address().port + '/piano/';
const { pieces, series } = JSON.parse(readFileSync('catalog.json', 'utf8'));
const shared = new Set();
const samples = new Set();
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  const books = new Map(series.flatMap(s => s.books.map(b => ['series/' + s.slug + '/' + b.slug + '/', b])));
  for (const path of [...pieces.map(p => 'pieces/' + p.slug + '/'), ...books.keys()]) {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [], requests = [];
    const book = books.get(path);
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => requests.push(request.url()));
    const gate = Promise.withResolvers();
    // The actual score must work even while all the media requests are stalled.
    await page.route(/\.(mp3|wav|webp|jpg)$/, async route => {
      await gate.promise;
      await route.continue();
    });
    await page.goto(root + path, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(book ? '#sheet .note.current' : '#paper svg');
    assert.equal(await page.isVisible('#play'), true);
    assert.equal(await page.evaluate(() => bank.some(Boolean)), false);
    assert(!requests.some(url => url.endsWith('.pdf')));
    if (book) {
      assert(requests.filter(url => url.endsWith('.webp')).length < book.lessons);
    } else {
      const scripts = requests.filter(url => url.includes('/notation.'));
      assert.equal(scripts.length, 1);
      shared.add(scripts[0]);
    }
    gate.resolve();
    await page.waitForFunction(() => bank.filter(Boolean).length ===
      (typeof sound === 'undefined' ? samples.length : sound.length + 1));
    for (const url of requests) if (url.endsWith('.mp3')) samples.add(url);
    await page.waitForFunction(() => document.querySelector('.hero img').naturalWidth > 0);
    if (!book) {
      // Verify that the reduced notation bundle supports the different editions,
      // transpositions and the entire score, including rests and arpeggios.
      await page.evaluate(() => {
        function select(id, value) {
          const el = document.getElementById(id);
          el.value = value;
          el.dispatchEvent(new Event('change'));
        }
        for (const option of Array.from(document.querySelectorAll('#edition option'))) {
          select('edition', option.value);
          const original = key;
          for (const choice of document.querySelectorAll('#key option')) select('key', choice.value);
          select('key', original);
          for (let bar = 0; bar < song.length; bar++) {
            jump(typeof startOf === 'function' ? startOf(bar) : bar * 16);
            if (!document.querySelector('#paper svg path')) throw Error('Empty bar ' + bar);
          }
        }
      });
    }
    assert.deepEqual(errors, [], path);
    console.log(path + ' score, delayed media and samples OK');
    await page.close();
  }
  assert.equal(shared.size, 1);
  assert.equal(samples.size, 27);
} finally {
  await browser?.close();
  server.close();
}
