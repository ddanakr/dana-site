((app) => {
  const DEFAULT_LANG = 'en';
  const TEST_MODE = new URLSearchParams(window.location.search).has('test');

  const welcome = document.getElementById('welcome');
  const site = document.getElementById('site');
  const heading = document.getElementById('hero-name');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let entered = false;

  // The intro ends in the site: the page becomes interactive and the visitor lands on the main heading.
  const enterSite = () => {
    site.inert = false;
    document.body.classList.remove('lock');
    entered = true;
    document.documentElement.classList.add('atmosphere');
    app.startScroll();
    app.startEffects();
    heading.focus({ preventScroll: true });
  };

  const start = () => {
    welcome.hidden = true;
    document.documentElement.classList.add('started');
  };

  const choose = (lang) => {
    app.setLang(lang);
    start();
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
  app.bindMusic();
  app.bindEggs();

  document.querySelectorAll('[data-pick]').forEach((button) => {
    button.addEventListener('click', () => choose(button.dataset.pick));
  });

  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => {
      app.keepPosition(() => app.setLang(button.dataset.lang));
    });
  });

  // The libraries are deferred after the site's own scripts, so the texts appear without waiting for the network.
  // DOMContentLoaded comes after every deferred script has run or failed; only then is motion prepared.
  document.addEventListener('DOMContentLoaded', () => {
    app.prepareScroll();
    if (entered) {
      app.startScroll();
      app.startEffects();
    }
  });

  document.documentElement.classList.add('ready');
  welcome.querySelector('[data-pick]').focus();

  if (TEST_MODE) {
    app.test = {
      render: (t) => {
        start();
        app.intro.preview(t);
      },
      finish: () => {
        start();
        app.intro.discard();
        enterSite();
      },
    };
  }
})(window.app);
