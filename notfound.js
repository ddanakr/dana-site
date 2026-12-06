// 404 page: fills the three pinned-language texts and sets a three-language title. No intro, sound or storage.
((app, dictionary) => {
  app.setLang('en');
  document.title = ['kk', 'ru', 'en'].map((lang) => dictionary[lang].notfound_title).join(' · ');
})(window.app, window.TRANSLATIONS);
