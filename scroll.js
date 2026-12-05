window.app = window.app || {};

((app) => {
  // A section is "current" while it crosses a thin band just above the middle of the viewport.
  const BAND_TOP_PERCENT = 45;
  const BAND_THICKNESS_PERCENT = 1;
  const BAND_MARGIN = `-${BAND_TOP_PERCENT}% 0px -${100 - BAND_TOP_PERCENT - BAND_THICKNESS_PERCENT}% 0px`;

  const visible = new Set();
  let sections = [];
  let current = null;
  let switches = 0;
  let atEnd = false;

  const markCurrent = () => {
    // The footer can push the last section out of the band, so the end of the page selects it.
    current = atEnd ? sections[sections.length - 1] : sections.find((section) => visible.has(section)) || null;
    document.querySelectorAll('nav a').forEach((link) => {
      if (current !== null && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  // The header wraps differently per width and language, so its height is measured, not hand-matched.
  app.syncHeader = () => {
    const header = document.querySelector('header');
    const { style } = document.documentElement;
    style.setProperty('--header-height', `${header.offsetHeight}px`);
    style.setProperty('--header-offset', getComputedStyle(header).position === 'fixed' ? `${header.offsetHeight}px` : '0px');
  };

  app.watchHeader = () => {
    app.syncHeader();
    window.addEventListener('resize', app.syncHeader);
    document.fonts.ready.then(app.syncHeader);
  };

  const checkEnd = () => {
    const reached = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
    if (reached === atEnd) return;
    atEnd = reached;
    markCurrent();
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
    window.addEventListener('scroll', checkEnd, { passive: true });
    window.addEventListener('resize', checkEnd);
  };

  // Text length differs between languages, so restore the reading position inside the current section.
  app.keepPosition = (change) => {
    const section = current;
    const line = window.innerHeight * (BAND_TOP_PERCENT / 100);
    const before = section && section.getBoundingClientRect();
    const progress = section && (line - before.top) / before.height;
    const restore = () => {
      app.syncHeader();
      if (!section) return;
      const after = section.getBoundingClientRect();
      window.scrollBy(0, after.top + progress * after.height - line);
    };

    change();
    restore();
    // Newly needed font subsets can reflow the text again; only the latest switch corrects for that.
    switches += 1;
    const latest = switches;
    document.fonts.ready.then(() => {
      if (latest === switches) restore();
    });
  };
})(window.app);
