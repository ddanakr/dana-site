window.app = window.app || {};

((app, dictionary) => {
  app.setLang = (lang) => {
    const text = dictionary[lang];
    if (!text) return;

    document.documentElement.lang = lang;
    document.title = text.meta_title;
    // data-i-in pins an element to one language, for text that is shown before a language is chosen.
    document.querySelectorAll('[data-i]').forEach((element) => {
      element.textContent = (dictionary[element.dataset.iIn] || text)[element.dataset.i];
    });
    document.querySelectorAll('[data-i-label]').forEach((element) => {
      element.setAttribute('aria-label', text[element.dataset.iLabel]);
    });
    document.querySelectorAll('[data-i-title]').forEach((element) => {
      element.setAttribute('title', text[element.dataset.iTitle]);
    });
    document.querySelectorAll('[data-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    });
    // Motion code rebuilds what it split or hid, because the texts above were just replaced.
    document.dispatchEvent(new CustomEvent('langchange'));
  };
})(window.app, window.TRANSLATIONS);
