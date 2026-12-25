import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { BravuraFont } from '../node_modules/vexflow/build/esm/src/fonts/bravura_glyphs.js';

// Only ship the notation primitives used by the three piano scores.
// Keep the font metrics, clefs, key/time signatures and all supported durations.
export async function notationBundle() {
  const glyphs = Object.fromEntries(Object.entries(BravuraFont.glyphs).filter(([name]) =>
    /^(bracket|barline|[gfc]Clef|timeSig|notehead(Black|Whole|Half|DoubleWhole)|augmentationDot|flag|rest|accidental|wiggle|arrow)/.test(name)));
  const font = { ...BravuraFont, glyphs, fontFamily: 'Piano44Symbols' };
  const license = readFileSync('node_modules/vexflow/LICENSE', 'utf8') + '\n' +
    readFileSync('node_modules/@vexflow-fonts/bravura/LICENSE.txt', 'utf8');
  const result = await build({
    stdin: {
      resolveDir: 'node_modules/vexflow/build/esm/src',
      contents: `
        import { Font } from './font.js';
        import { Glyph } from './glyph.js';
        import { Tables } from './tables.js';
        import { CommonMetrics } from './fonts/common_metrics.js';
        import { loadCustom } from './fonts/load_custom.js';
        import { loadTextFonts } from './fonts/textfonts.js';
        loadCustom();
        const music = Font.load('Piano44Symbols', ${JSON.stringify(font)}, CommonMetrics);
        Tables.MUSIC_FONT_STACK = [music, Font.load('Custom')];
        Glyph.MUSIC_FONT_STACK = Tables.MUSIC_FONT_STACK.slice();
        Glyph.CURRENT_CACHE_KEY = 'Piano44Symbols,Custom';
        loadTextFonts();
        export { Accidental } from './accidental.js';
        export { Barline } from './stavebarline.js';
        export { Beam } from './beam.js';
        export { Dot } from './dot.js';
        export { Formatter } from './formatter.js';
        export { Fraction } from './fraction.js';
        export { Renderer } from './renderer.js';
        export { Stave } from './stave.js';
        export { StaveConnector } from './staveconnector.js';
        export { StaveNote } from './stavenote.js';
        export { StaveTie } from './stavetie.js';
        export { Stroke } from './strokes.js';
        export { Voice } from './voice.js';
      `
    },
    banner: { js: '/*! VexFlow 4.2.5 and subset music font\n' + license + '\n*/' },
    globalName: 'VF', bundle: true, write: false, minify: true, target: 'es2020'
  });
  return result.outputFiles[0].contents;
}
