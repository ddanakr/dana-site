window.app = window.app || {};

// Hidden interactions: keys 1-4 change the colour of the page light, three clicks on the footer manhole
// open it, and Stealth mode switches animation, grain and the glowing orbs off.
((app) => {
  const ACCENTS = { 1: '#2B6CB0', 2: '#6B46C1', 3: '#C53030', 4: '#DD6B20' };
  const MANHOLE_CLICKS = 3;
  const TEXT_FIELDS = 'input, textarea, select, [contenteditable]';
  const REPOSITORY = 'https://github.com/ddanakr/dana-site';

  const bindKeys = () => {
    const site = document.getElementById('site');
    document.addEventListener('keydown', (event) => {
      const accent = ACCENTS[event.key];
      const modified = event.ctrlKey || event.metaKey || event.altKey || event.shiftKey;
      if (!accent || modified || event.repeat || site.inert || event.target.closest(TEXT_FIELDS)) return;
      app.setRimHex(accent);
    });
  };

  const bindManhole = () => {
    const manhole = document.querySelector('.manhole');
    const message = document.querySelector('.manhole-note p');
    let clicks = 0;
    manhole.addEventListener('click', () => {
      clicks += 1;
      if (clicks !== MANHOLE_CLICKS) return;
      manhole.classList.add('is-open');
      message.hidden = false;
    });
  };

  const bindStealth = () => {
    const toggle = document.querySelector('[data-stealth]');
    toggle.addEventListener('click', () => {
      const stealth = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', String(stealth));
      document.documentElement.classList.toggle('stealth', stealth);
      app.stealth = stealth;
      if (stealth) {
        app.stopScroll();
        app.stopEffects();
      } else {
        app.startEffects();
      }
    });
  };

  app.bindEggs = () => {
    bindKeys();
    bindManhole();
    bindStealth();
    console.info(`Hello, reviewer! The source is at ${REPOSITORY}. Try pressing the keys 1, 2, 3 and 4.`);
  };
})(window.app);
