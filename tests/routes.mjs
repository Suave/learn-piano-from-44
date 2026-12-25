import { once } from 'node:events';
import { mkdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { preview } from '../scripts/preview.mjs';

const { pieces, series } = JSON.parse(readFileSync('catalog.json', 'utf8'));
if (process.env.SCREENSHOTS) mkdirSync('tmp', { recursive: true });
const iconData = 'data:image/svg+xml;base64,' + readFileSync('src/shared/piano.svg', 'base64');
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
      const logo = await page.locator('header a img, aside .brand img').getAttribute('src');
      const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
      assert.equal(logo, favicon);
      if (path.startsWith('pieces/') || path.split('/').length === 4) {
        assert.equal(logo, iconData);
      } else {
        assert.equal(new URL(logo, page.url()).href, root + 'assets/piano.svg');
      }
      assert.doesNotMatch(await page.innerText('body'), /琴屿|Qinyu|undefined/);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + ' overflow at ' + width);
      await page.waitForFunction(() => Array.from(document.images).every(img => !img.hasAttribute('src') || img.naturalWidth > 0));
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
        if (item.slug === 'thompson') {
          assert.equal(await page.locator('#list button').count(), book.lessons);
          assert.equal(await page.title(), 'Thompson Book ' + book.slug + ' · Piano44');
          assert.equal(await page.getAttribute('html', 'lang'), 'en');
          assert.equal(await page.innerText('#language'), '中文');
          assert.doesNotMatch(await page.textContent('#list'), /[\u4e00-\u9fff]/);
          assert.equal(await page.locator('#list .stage').count(), 5);
          for (const id of ['tip', 'guide', 'speed', 'loop', 'volume']) {
            await page.click('#' + id);
            assert.doesNotMatch(await page.innerText('#modal'), /[\u4e00-\u9fff]|undefined/);
            assert(await page.evaluate(() => $('modal').scrollWidth <= $('modal').clientWidth));
            await page.click('#close');
          }
          await page.click('#modes button:nth-child(2)');
          await page.click('#keys .target');
          const position = await page.getAttribute('.note.current', 'data-t');
          assert(+position > 0);
          await page.click('#language');
          assert.equal(await page.title(), '小汤 ' + book.slug + ' · Piano44');
          assert.equal(await page.innerText('#modes .on'), '跟弹');
          assert.equal(await page.getAttribute('.note.current', 'data-t'), position);
          await page.click('#language');
          assert.equal(await page.innerText('#modes .on'), 'Follow');
          assert.equal(await page.getAttribute('.note.current', 'data-t'), position);
          assert.doesNotMatch((await page.innerText('main')).replace('中文', ''), /[\u4e00-\u9fff]/);
          await page.reload();
          assert.equal(await page.getAttribute('html', 'lang'), 'en');
          await page.click('#language');
          if (!await page.isVisible('aside .brand a') || width < 1021) await page.click('#navBtn');
          await page.click('.book a');
          assert.equal(await page.innerText('h1'), item.title);
          await page.click('#language');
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
      if (['canon', 'silent-night', 'merry-christmas-mr-lawrence'].includes(piece.slug)) {
        const link = page.locator('.meta a[download]');
        assert.equal((await link.innerText()).trim(), 'Sheet PDF');
        const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
        assert(download.suggestedFilename().startsWith(piece.title));
        assert(download.suggestedFilename().endsWith('.pdf'));
        const data = readFileSync(await download.path());
        assert.equal(data.subarray(0, 5).toString(), '%PDF-');
        assert(data.subarray(-32).includes('%%EOF'));
        await download.delete();
      }
      if (piece.slug === 'merry-christmas-mr-lawrence') {
        await page.click('#help');
        assert.equal(await page.locator('a[href*="music.apple.com"]').count(), 0);
        await page.keyboard.press('Escape');
      }
      await page.click('header a');
      await check('');
    }
    await page.click('.start[data-book="1"]');
    await check('series/thompson/1/');
    await page.evaluate(() => localStorage.setItem('qinyu.primer.v1', JSON.stringify({ done: { 0: true } })));
    await page.goBack();
    await page.waitForSelector('small:text("1 of 27 lessons completed")');
    await page.click('#language');
    await page.waitForSelector('small:text("已完成 1 / 27 课")');
    assert.equal(await page.innerText('.start span'), '继续第一册');
    await page.click('.start[data-book="2"]');
    await check('series/thompson/2/');
    await page.click('#next');
    await page.goBack();
    await page.waitForSelector('small:text("已完成 0 / 34 课")');
    assert.equal(await page.innerText('.start[data-book="2"] span'), '继续第二册');
    await page.click('.start[data-book="2"]');
    await check('series/thompson/2/');
    assert.equal(await page.innerText('#title'), '捉人游戏');
    await page.goBack();
    await page.waitForSelector('small:text("已完成 1 / 27 课")');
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
