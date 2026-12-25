// Both the catalog and the practice pages use the same browser preference.
function setupLanguage(onChange) {
  const preference = 'qinyu.language';
  const button = document.querySelector('#language');
  const fields = [];
  for (const [selector, property, key] of [
    ['[data-en]', 'textContent', 'en'],
    ['[title][data-title-en]', 'title', 'titleEn'],
    ['[data-label-en]', 'ariaLabel', 'labelEn']
  ]) {
    for (const el of document.querySelectorAll(selector)) {
      const prop = el.tagName === 'META' ? 'content' : property;
      fields.push({ el, prop, zh: el[prop], en: el.dataset[key] });
    }
  }

  function displayLanguage(english) {
    document.documentElement.lang = english ? 'en' : 'zh-CN';
    for (const { el, prop, zh, en } of fields) el[prop] = english ? en : zh;
    button.lang = english ? 'zh-CN' : 'en';
    button.title = english ? '切换到中文' : 'Switch to English';
    button.setAttribute('aria-label', button.title);
    button.querySelector('span').textContent = english ? '中文' : 'EN';
    button.hidden = false;
    onChange(english);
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
}
