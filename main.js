((app) => {
  const DEFAULT_LANG = 'en';

  app.setLang(DEFAULT_LANG);
  app.trackSections();
  app.revealFocusedLinks();

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      app.keepPosition(() => app.setLang(button.dataset.lang));
    });
  });
})(window.app);
