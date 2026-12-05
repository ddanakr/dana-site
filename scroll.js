window.app = window.app || {};

((app) => {
  // A section is "current" while it crosses a thin band just above the middle of the viewport.
  const BAND_TOP_PERCENT = 45;
  const BAND_THICKNESS_PERCENT = 1;
  const VISITOR_INPUT = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  const BAND_MARGIN = `-${BAND_TOP_PERCENT}% 0px -${100 - BAND_TOP_PERCENT - BAND_THICKNESS_PERCENT}% 0px`;

  const visible = new Set();
  let sections = [];
  let current = null;
  let switches = 0;
  let inputs = 0;
  let atEnd = false;
  let stepObservers = [];

  const markCurrent = () => {
    // The footer can push the last section out of the band, so the end of the page selects it.
    current = atEnd ? sections[sections.length - 1] : sections.find((section) => visible.has(section)) || null;
    document.querySelectorAll('nav a').forEach((link) => {
      if (current !== null && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  // A card counts as read once its top passes this far below its position in a freshly opened section.
  const STEP_LEAD_PIXELS = 60;
  // Extends the observed area far above the viewport, so "intersecting" simply means "above the line"
  // and still changes when a jump carries a card across the whole screen at once.
  const ABOVE_VIEWPORT_PIXELS = 100000;
  const twoDigits = (number) => String(number).padStart(2, '0');

  const showStep = (section, steps, line) => {
    const reached = steps.filter((step) => step.getBoundingClientRect().top <= line).length;
    const index = Math.max(reached - 1, 0);
    section.querySelector('.count-now').textContent = twoDigits(index + 1);
    section.querySelector('.count-all').textContent = `/${twoDigits(steps.length)}`;
    section.querySelectorAll('.step-label span').forEach((label, i) => {
      label.hidden = i !== index;
    });
    section.querySelector('.rail-progress i').style.transform = `scaleY(${(index + 1) / steps.length})`;
  };

  const trackSteps = () => {
    stepObservers.forEach((observer) => observer.disconnect());
    const offset = parseFloat(document.documentElement.style.getPropertyValue('--header-offset'));
    stepObservers = [...document.querySelectorAll('.rail--steps')].map((rail) => {
      const section = rail.closest('section');
      const steps = [...section.querySelectorAll('[data-step]')];
      const line = offset + parseFloat(getComputedStyle(section).paddingTop) + STEP_LEAD_PIXELS;
      const below = Math.min(line - window.innerHeight, 0);
      const observer = new IntersectionObserver(() => showStep(section, steps, line), { rootMargin: `${ABOVE_VIEWPORT_PIXELS}px 0px ${below}px 0px` });
      steps.forEach((step) => observer.observe(step));
      return observer;
    });
  };

  // The header wraps differently per width and language, so its height is measured, not hand-matched.
  const syncHeader = () => {
    const header = document.querySelector('header');
    const { style } = document.documentElement;
    style.setProperty('--header-height', `${header.offsetHeight}px`);
    style.setProperty('--header-offset', getComputedStyle(header).position === 'fixed' ? `${header.offsetHeight}px` : '0px');
    // The step line depends on the header height and the viewport, so it is rebuilt with them.
    trackSteps();
  };

  app.watchHeader = () => {
    syncHeader();
    window.addEventListener('resize', syncHeader);
    document.fonts.ready.then(syncHeader);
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
    VISITOR_INPUT.forEach((type) => {
      window.addEventListener(type, () => { inputs += 1; }, { capture: true, passive: true });
    });
  };

  // Text length differs between languages, so restore the reading position inside the current section.
  app.keepPosition = (change) => {
    const line = window.innerHeight * (BAND_TOP_PERCENT / 100);
    // A footer that has reached the reading line wins, also at the end of the page, where the last
    // section still counts as current.
    const footer = document.querySelector('footer');
    const section = footer.getBoundingClientRect().top <= line ? footer : current;
    const before = section && section.getBoundingClientRect();
    const progress = section && (line - before.top) / before.height;
    const endOfPage = atEnd;
    const restore = () => {
      if (endOfPage) {
        // Footer height differs between languages; a visitor at the very end stays there.
        window.scrollTo(0, document.documentElement.scrollHeight);
        return;
      }
      if (!section) return;
      const after = section.getBoundingClientRect();
      window.scrollBy(0, after.top + progress * after.height - line);
    };

    change();
    syncHeader();
    restore();
    // Newly needed font subsets can reflow the text again. Only the latest switch corrects for that,
    // and not once the visitor has used the page again: they may be scrolling away.
    const seen = inputs;
    switches += 1;
    const latest = switches;
    document.fonts.ready.then(() => {
      if (latest !== switches) return;
      syncHeader();
      if (inputs === seen) restore();
    });
  };
})(window.app);
