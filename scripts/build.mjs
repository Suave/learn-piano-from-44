import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assetsFor, piecePage } from './assets.mjs';
import { homePage, seriesPage } from '../src/shared/catalog.mjs';

const catalog = JSON.parse(readFileSync('catalog.json', 'utf8'));
function validate(items) {
  const seen = new Set();
  for (const { slug } of items) {
    if (typeof slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) {
      throw new Error('Invalid or duplicate slug: ' + slug);
    }
    seen.add(slug);
  }
}
validate(catalog.pieces);
validate(catalog.series);
for (const series of catalog.series) {
  validate(series.books);
  if (!series.books.length) throw new Error('Missing books for ' + series.slug);
}

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/assets', { recursive: true });
const language = readFileSync('src/shared/language.js', 'utf8');
writeFileSync('dist/assets/catalog.js', language + readFileSync('src/shared/catalog.js', 'utf8'));
for (const file of ['catalog.css', 'piano.svg']) {
  copyFileSync('src/shared/' + file, 'dist/assets/' + file);
}
function page(route, html) {
  const target = join('dist', route, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
  console.log('/piano/' + route);
}
// For a Cloudflare static site mounted at /piano/. When integrating into a
// parent site, merge this rule into the parent site's root _headers.
writeFileSync('dist/_headers', '/piano/assets/static/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable\n');
const pianoIcon = 'data:image/svg+xml;base64,' + readFileSync('src/shared/piano.svg', 'base64');
async function practice(route, item) {
  const folder = join('src', route);
  const builder = join(folder, 'build.mjs');
  const assets = assetsFor(route);
  const html = existsSync(builder)
    ? await (await import(pathToFileURL(builder))).default(item, assets)
    : await piecePage(folder, item, assets);
  page(route, html.replaceAll(/"(?:\.\.\/)+shared\/piano\.svg"/g, `"${pianoIcon}"`));
}
function cover(item, name) {
  const asset = name + '.webp';
  copyFileSync(join('src', item.cover), join('dist/assets', asset));
  item.cover = asset;
}

for (const series of catalog.series) {
  const route = 'series/' + series.slug + '/';
  cover(series, series.slug);
  for (const book of series.books) {
    cover(book, series.slug + '-' + book.slug);
    await practice(route + book.slug + '/', book);
  }
  page(route, seriesPage(series));
}
for (const piece of catalog.pieces) await practice('pieces/' + piece.slug + '/', piece);
page('', homePage(catalog));
