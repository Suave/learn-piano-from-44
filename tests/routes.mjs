import { once } from 'node:events';
import { mkdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from '../scripts/preview.mjs';

const { pieces, series } = JSON.parse(readFileSync('catalog.json', 'utf8'));
if (process.env.SCREENSHOTS) mkdirSync('tmp', { recursive: true });
const server = preview(0);
let browser;
try {
  await once(server, 'listening');
  const root = 'http://127.0.0.1:' + server.address().port + '/piano/';
  browser = await chromium.launch({ channel: 'chrome' });
  for (const width of [1280, 390, 320]) {
    const page = await browser.newPage({ viewport: { width, height: 860 } });
    const errors = [];
    page.setDefaultTimeout(5000);
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) errors.push(response.url());
    });
    async function check(path) {
      await page.waitForURL(root + path);
      assert.match(await page.title(), /Piano44/);
      assert.doesNotMatch(await page.innerText('body'), /琴屿|Qinyu|undefined/);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ' overflow at ' + width);
      assert(await page.evaluate(() => Array.from(document.images).every(img => img.naturalWidth > 0)), path + ' missing image');
    }
    await page.goto(root);
    await check('');
    if (process.env.SCREENSHOTS) await page.screenshot({ path: 'tmp/home-' + width + '.png', fullPage: true });
    assert.equal(await page.innerText('h1'), '系列教程');
    await page.click('#language');
    await page.reload();
    await check('');
    assert.equal(await page.getAttribute('html', 'lang'), 'en');
    assert.equal(await page.innerText('h1'), 'Series');
    assert.equal(await page.innerText('article h2'), series[0].english);
    assert.match(await page.title(), /Piano Studio/);
    assert.doesNotMatch(await page.innerText('main'), /[\u4e00-\u9fff]/);
    if (process.env.SCREENSHOTS) await page.screenshot({ path: 'tmp/home-en-' + width + '.png', fullPage: true });
    for (const item of series) {
      const path = 'series/' + item.slug + '/';
      await page.click('a[href="./' + path + '"]');
      await check(path);
      assert.equal(await page.innerText('h1'), item.english);
      assert.doesNotMatch(await page.innerText('main'), /[\u4e00-\u9fff]/);
      await page.click('#language');
      assert.equal(await page.innerText('h1'), item.title);
      await page.click('#language');
      for (const book of item.books) {
        await page.click('a[href="./' + book.slug + '/"]');
        await check(path + book.slug + '/');
        if (item.slug === 'thompson' && book.slug === '1') {
          assert.equal(await page.locator('#list button').count(), book.lessons);
          if (!await page.isVisible('aside .brand a') || width < 1021) await page.click('#navBtn');
          await page.click('.book a');
        } else {
          await page.goBack();
        }
        await check(path);
      }
      await page.click('.brand');
      await check('');
    }
    for (const piece of pieces) {
      const path = 'pieces/' + piece.slug + '/';
      await page.click('a[href="./' + path + '"]');
      await check(path);
      assert.equal(await page.getAttribute('html', 'lang'), 'en');
      assert.equal(await page.innerText('.logo'), 'Piano44');
      await page.click('header a');
      await check('');
    }
    await page.click('.start');
    await check('series/thompson/1/');
    await page.evaluate(() => localStorage.setItem('qinyu.primer.v1', JSON.stringify({ done: { 0: true } })));
    await page.goBack();
    await page.waitForSelector('small:text("1 of 27 lessons completed")');
    await page.click('#language');
    await page.waitForSelector('small:text("已完成 1 / 27 课")');
    assert.equal(await page.innerText('.start span'), '继续练习');
    await page.reload();
    assert.equal(await page.getAttribute('html', 'lang'), 'zh-CN');
    assert.deepEqual(errors, []);
    console.log(width + 'px routes, assets and progress OK');
    await page.close();
  }
} finally {
  await browser?.close();
  server.close();
}
