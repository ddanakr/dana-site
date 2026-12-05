window.app = window.app || {};

((app) => {
  // A section is "current" while it crosses a thin band just above the middle of the viewport.
  const BAND_TOP = 0.45;
  const BAND_MARGIN = '-45% 0px -54% 0px';

  const visible = new Set();
  let sections = [];
  let current = null;

  const centreInNav = (link) => {
    const nav = link.closest('nav');
    nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  };

  const markCurrent = () => {
    current = sections.find((section) => visible.has(section)) || null;
    document.querySelectorAll('nav a').forEach((link) => {
      const active = current !== null && link.hash === `#${current.id}`;
      if (!active) {
        link.removeAttribute('aria-current');
        return;
      }
      link.setAttribute('aria-current', 'location');
      centreInNav(link);
    });
  };

  // On narrow screens the header navigation scrolls sideways; show a focused link in full.
  app.revealFocusedLinks = () => {
    document.querySelector('nav').addEventListener('focusin', ({ target }) => {
      // Mouse focus is ignored: moving the link between press and release would swallow the click.
      if (target.matches(':focus-visible')) centreInNav(target);
    });
  };

  app.trackSections = () => {
    sections = [...document.querySelectorAll('main section[data-section]')];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      markCurrent();
    }, { rootMargin: BAND_MARGIN });
    sections.forEach((section) => observer.observe(section));
  };

  // Text length differs between languages, so restore the reading position inside the current section.
  app.keepPosition = (change) => {
    const section = current;
    if (!section) {
      change();
      return;
    }
    const line = window.innerHeight * BAND_TOP;
    const before = section.getBoundingClientRect();
    const progress = (line - before.top) / before.height;
    change();
    const after = section.getBoundingClientRect();
    window.scrollBy(0, after.top + progress * after.height - line);
    markCurrent();
  };
})(window.app);
