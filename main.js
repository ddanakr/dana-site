((app) => {
  const DEFAULT_LANG = 'en';
  const TEST_MODE = new URLSearchParams(window.location.search).has('test');

  const welcome = document.getElementById('welcome');
  const site = document.getElementById('site');
  const heading = document.getElementById('hero-name');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The intro ends in the site: the page becomes interactive and the visitor lands on the main heading.
  const enterSite = () => {
    site.inert = false;
    document.body.classList.remove('lock');
    heading.focus({ preventScroll: true });
  };

  const choose = (lang) => {
    app.setLang(lang);
    welcome.hidden = true;
    if (reducedMotion.matches) {
      app.intro.discard();
      enterSite();
    } else {
      app.intro.run(enterSite);
    }
  };

  app.setLang(DEFAULT_LANG);
  app.drawBands();
  app.drawHeroSkyline();
  app.trackSections();
  app.watchHeader();
  app.bindMenu();

  document.querySelectorAll('[data-pick]').forEach((button) => {
    button.addEventListener('click', () => choose(button.dataset.pick));
  });

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      app.keepPosition(() => app.setLang(button.dataset.lang));
    });
  });

  welcome.querySelector('[data-pick]').focus();

  if (TEST_MODE) {
    app.test = {
      render: (t) => {
        welcome.hidden = true;
        app.intro.preview(t);
      },
      finish: () => {
        welcome.hidden = true;
        app.intro.discard();
        enterSite();
      },
    };
  }
})(window.app);
