import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { posix } from 'node:path';
import { notationBundle } from './notation.mjs';

const emitted = new Set();
let notation;
const loader = readFileSync('src/shared/samples.js', 'utf8');

// Only versioned files belong here. HTML and the unversioned catalog must
// remain revalidatable after the next deployment.
export function assetsFor(route) {
  function asset(name, bytes) {
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    const path = 'assets/static/' + name.replace(/(\.[^.]+)$/, '.' + hash + '$1');
    if (!emitted.has(path)) {
      mkdirSync('dist/assets/static', { recursive: true });
      writeFileSync('dist/' + path, bytes);
      emitted.add(path);
    }
    return posix.relative(route, path);
  }
  function samples(first, last) {
    const urls = [];
    for (let midi = first; midi <= last; midi += 3) {
      const name = midi + '.mp3';
      urls.push(asset(name, readFileSync('src/assets/piano/' + name)));
    }
    return urls;
  }
  return { asset, samples, loader };
}

export async function piecePage(folder, item, { asset, samples, loader }) {
  const html = readFileSync(folder + '/index.html', 'utf8');
  if (!html.includes('@NOTATION@')) return html;
  notation ??= await notationBundle();
  const canon = item.slug === 'canon';
  const cover = canon ? 'cover.webp' : 'cover.jpg';
  const pdf = item.slug === 'silent-night' ? 'src/assets/silent-night/score.pdf' : folder + '/score.pdf';
  return html
    .replaceAll('@NOTATION@', asset('notation.js', notation))
    .replace('@COVER@', asset(item.slug + '-' + cover, readFileSync(folder + '/' + cover)))
    .replace('@PDF@', asset(item.slug + '.pdf', readFileSync(pdf)))
    .replace('@SAMPLES@', JSON.stringify(canon ? samples(33, 84) : samples(24, 102)))
    .replace('@AUDIO@', () => loader);
}
