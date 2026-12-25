import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const read = (file, format = 'utf8') => readFileSync(join(import.meta.dirname, file), format);
const dependency = (file, format = 'utf8') => readFileSync(join('node_modules', file), format);

export default function build(book, { asset, samples, loader }) {
  const files = readdirSync(join(import.meta.dirname, 'art')).filter(f => f.endsWith('.webp')).sort();
  if (files.length !== book.lessons) throw new Error('Check the number of Thompson lesson illustrations');
  const art = files.map(file => asset('lesson-' + file, read('art/' + file, null)));
  const sound = samples(54, 69);
  const tick = asset('click.wav', read('click.wav', null));
  const html = read('ui.html') + '<script>\n' + read('app.js') + '\n' + loader + '\n</script></body></html>';
  const dynamicIcons = 'play pause volume-x volume-2 check chevron-down chevron-up circle-check music-2 rotate-ccw repeat-1 repeat book-open x menu';
  const names = [...html.matchAll(/\bi="([\w-]+)"/g)].map(match => match[1]);
  const icons = {};
  for (const name of new Set([...names, ...dynamicIcons.split(' ')])) {
    icons[name] = dependency('lucide-static/icons/' + name + '.svg').replace(/^[^]*?<svg/, '<svg');
  }
  const license = ['lucide-static/LICENSE', '@vexflow-fonts/bravura/LICENSE.txt']
    .map(file => dependency(file)).join('\n').replaceAll('--', '—');
  return html
    .replace('@FONT@', read('symbols.woff2', 'base64'))
    .replace('@DATA@', () => JSON.stringify({ icons, art, sound, tick }))
    .replace('</body>', () => '<!--\n' + license + '\n--></body>');
}
