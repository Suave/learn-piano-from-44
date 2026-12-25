// Reuse the preference and progress saved by the standalone practice pages.
const preference = 'qinyu.language';
const button = document.querySelector('#language');
const fields = Array.from(document.querySelectorAll('[data-en]'), el => {
  const property = el.tagName === 'META' ? 'content' : 'textContent';
  return { el, property, zh: el[property] };
});

function showProgress(english) {
  for (const link of document.querySelectorAll('[data-storage]')) {
    try {
      const state = JSON.parse(localStorage.getItem(link.dataset.storage));
      if (!state) continue;
      const count = Number(link.dataset.lessons);
      let completed = 0;
      for (let i = 0; i < count; i++) {
        if (state.done?.[i + (state.custom?.[i] ? '-xml' : '')]) completed++;
      }
      const buttonText = link.querySelector('span');
      const countText = link.closest('article').querySelector('small[data-book="' + link.dataset.book + '"]');
      const prefix = english ? countText.dataset.titleEn : countText.dataset.title;
      buttonText.textContent = english ? (prefix ? 'Continue ' + prefix : 'Continue') : '继续' + (prefix || '练习');
      countText.textContent = (prefix ? prefix + ' · ' : '') + (english
        ? completed + ' of ' + count + ' lessons completed'
        : '已完成 ' + completed + ' / ' + count + ' 课');
    } catch {
      // The default links work without browser storage.
    }
  }
}

function displayLanguage(english) {
  document.documentElement.lang = english ? 'en' : 'zh-CN';
  for (const { el, property, zh } of fields) el[property] = english ? el.dataset.en : zh;
  document.querySelector('nav').setAttribute('aria-label', english ? 'Practice library' : '练习目录');
  button.lang = english ? 'zh-CN' : 'en';
  button.title = english ? '切换到中文' : 'Switch to English';
  button.setAttribute('aria-label', button.title);
  button.querySelector('span').textContent = english ? '中文' : 'EN';
  button.hidden = false;
  showProgress(english);
}

function restoreLanguage() {
  let english = document.documentElement.lang === 'en';
  try { english = localStorage.getItem(preference) === 'en'; } catch {}
  displayLanguage(english);
}
button.addEventListener('click', () => {
  displayLanguage(document.documentElement.lang !== 'en');
  try { localStorage.setItem(preference, document.documentElement.lang); } catch {}
});
restoreLanguage();
window.addEventListener('pageshow', event => {
  if (event.persisted) restoreLanguage();
});
