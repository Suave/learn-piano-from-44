const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const arrow = '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function layout(title, titleEn, description, descriptionEn, root, body) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title data-en="${escape(titleEn)}">${escape(title)}</title>
  <meta name="description" data-en="${escape(descriptionEn)}" content="${escape(description)}">
  <link rel="icon" href="${root}assets/piano.svg">
  <link rel="stylesheet" href="${root}assets/catalog.css">
  <script defer src="${root}assets/catalog.js"></script>
</head>
<body>
  <header><div class="wrap">
    <a class="brand" href="${root}"><img src="${root}assets/piano.svg" width="32" height="32" alt="">Piano44<span data-en="Piano Studio">钢琴练习室</span></a>
    <nav aria-label="练习目录">
      <a href="${root}#series" data-en="Series">系列教程</a>
      <a href="${root}#pieces" data-en="Pieces">单曲练习</a>
      <button id="language" type="button" lang="en" aria-label="Switch to English" title="Switch to English" hidden>
        <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.6" ry="8"/><path d="M2 10h16"/></svg>
        <span>EN</span>
      </button>
    </nav>
  </div></header>
  <main class="wrap">${body}</main>
</body></html>`;
}

function feature(series, book) {
  const directory = Boolean(book);
  const path = directory ? './' : './series/' + series.slug + '/';
  const item = book || series;
  const books = directory ? [book] : series.books;
  const counts = books.map(b => `<small data-book="${b.slug}" data-title="${directory ? '' : escape(b.title)}" data-title-en="${directory ? '' : escape(b.english)}" data-en="${directory ? '' : escape(b.english) + ' · '}${b.lessons} lessons">${directory ? '' : escape(b.title) + ' · '}共 ${b.lessons} 课</small>`);
  const buttons = books.map(b => {
    const storage = b.storageKey ? `data-storage="${escape(b.storageKey)}" data-lessons="${b.lessons}"` : '';
    return `<a class="start" ${storage} data-book="${b.slug}" href="${path}${b.slug}/"><span data-en="${directory ? 'Start practicing' : 'Start ' + escape(b.english)}">${directory ? '开始练习' : '练习' + escape(b.title)}</span>${arrow}</a>`;
  });
  return `<article>
    <div class="copy">
      <div class="counts">${counts.join('')}</div>
      <h2 data-en="${escape(item.english)}">${escape(item.title)}</h2>
      ${directory ? '' : `<div class="english" lang="en">${escape(series.english)}</div>`}
      <p data-en="${escape(item.descriptionEn)}">${escape(item.description)}</p>
      <div class="links">
        ${buttons.join('')}
        ${directory ? '' : `<a data-en="All books" class="more" href="${path}">系列目录</a>`}
      </div>
    </div>
    <img class="art" src="${directory ? '../../' : './'}assets/${item.cover}" alt="">
  </article>`;
}

function pieceLink(piece, index) {
  const number = String(index + 1).padStart(2, '0');
  const lines = Array.from({ length: 13 }, (_, i) => {
    const offset = i * 4;
    switch (index % 3) {
      case 0: return `<circle cx="80" cy="70" r="${28 + offset}"/>`;
      case 1: return `<path d="M-10 ${93 + offset} Q 35 ${22 + offset}, 90 ${85 + offset} T 200 ${58 + offset}"/>`;
      default: return `<path d="M 0 ${138 - offset} Q 88 ${149 - offset * 2}, 156 ${10 - offset}"/>`;
    }
  }).join('');
  return `<li><a href="./pieces/${piece.slug}/">
    <svg class="print" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="85" cy="32" r="15" fill="currentColor"/>
      <g fill="none" stroke="currentColor" stroke-width="1" opacity=".7">${lines}</g>
      <text x="12" y="23" fill="white" font-family="Georgia" font-size="15">${number}</text>
    </svg>
    <div><h3 data-en="${escape(piece.english)}">${escape(piece.title)}</h3><div class="english" lang="en">${escape(piece.english)}</div>
    <p data-en="${escape(piece.composerEn)}">${escape(piece.composer)}</p></div>${arrow}
  </a></li>`;
}

export function homePage({ series, pieces }) {
  return layout('Piano44 · 钢琴练习室', 'Piano44 · Piano Studio', '按系列学习钢琴，或选择一首曲子跟弹练习。',
    'Follow a piano course or pick an individual piece to practice.', './', `
    <section id="series"><h1 data-en="Series">系列教程</h1>
      ${series.map(s => feature(s)).join('')}
    </section>
    <section id="pieces"><h2 data-en="Pieces">单曲练习</h2>
      <ul>${pieces.map(pieceLink).join('')}</ul>
    </section>`);
}
export function seriesPage(series) {
  return layout(series.title + ' · Piano44', series.english + ' · Piano44',
    series.description, series.descriptionEn, '../../', `
    <a class="back" data-en="← Back to series" href="../../#series">← 返回系列教程</a>
    <h1 data-en="${escape(series.english)}">${escape(series.title)}</h1>
    <div class="english" lang="en">${escape(series.english)}</div>
    ${series.books.map(book => feature(series, book)).join('')}`);
}
