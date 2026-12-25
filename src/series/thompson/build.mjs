import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = (file, format = 'utf8') => readFileSync(join(import.meta.dirname, file), format);
const dependency = (file, format = 'utf8') => readFileSync(join('node_modules', file), format);

export default function buildBook(book, { asset, samples, loader }, course) {
  const folder = book.slug + '/art';
  const { firstSample, lastSample, lessons, stages, publisher, english } = course;
  const lessonsEn = lessons.map(([title]) => {
    const text = english[title];
    if (text?.length !== 3 || !text.every(Boolean)) throw new Error('Missing English lesson for ' + title);
    return text;
  });
  if (lessons.length !== book.lessons) throw new Error('Check the number of Thompson lessons');
  const files = readdirSync(join(import.meta.dirname, folder)).filter(f => f.endsWith('.webp')).sort();
  if (files.length !== book.lessons) throw new Error('Check the number of Thompson lesson illustrations');
  const art = files.map(file => asset('lesson-' + file, read(folder + '/' + file, null)));
  const sound = samples(firstSample, lastSample);
  const tick = asset('click.wav', read('click.wav', null));
  const scripts = [read('app.js'), read('../../shared/language.js'), loader];
  const html = read('ui.html') + '<script>\n' + scripts.join('\n') + '\n</script></body></html>';
  const dynamicIcons = 'play pause volume-x volume-2 check chevron-down chevron-up circle-check music-2 rotate-ccw repeat-1 repeat book-open x menu';
  const names = [...html.matchAll(/\bi="([\w-]+)"/g)].map(match => match[1]);
  const icons = {};
  for (const name of new Set([...names, ...dynamicIcons.split(' ')])) {
    icons[name] = dependency('lucide-static/icons/' + name + '.svg').replace(/^[^]*?<svg/, '<svg');
  }
  const license = ['lucide-static/LICENSE', '@vexflow-fonts/bravura/LICENSE.txt']
    .map(file => dependency(file)).join('\n').replaceAll('--', '—');
  return html
    .replaceAll('@BOOK@', book.slug)
    .replace('@FONT@', read('symbols.woff2', 'base64'))
    .replace('@DATA@', () => JSON.stringify({
      icons, art, sound, tick, firstSample, lessons, lessonsEn, stages, publisher,
      storageKey: book.storageKey, book: book.slug
    }))
    .replace('</body>', () => '<!--\n' + license + '\n--></body>');
}
