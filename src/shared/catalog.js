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

setupLanguage(english => {
  document.querySelector('nav').setAttribute('aria-label', english ? 'Practice library' : '练习目录');
  showProgress(english);
});
