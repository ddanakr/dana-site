((app) => {
  const DEFAULT_LANG = 'en';

  app.setLang(DEFAULT_LANG);
  app.drawBands();
  app.trackSections();
  app.watchHeader();

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      app.keepPosition(() => app.setLang(button.dataset.lang));
    });
  });
})(window.app);
