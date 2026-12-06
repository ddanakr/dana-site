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
    // The light of the page follows the section; on the hero it is the hero's own colour.
    app.setRim(current || document.getElementById('top'));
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

  // ---- smooth scroll and reveals ----
  // Everything below is progressive enhancement: the hidden-before-reveal states are applied only here, after
  // GSAP and ScrollTrigger are known to be loaded, so a blocked CDN or reduced motion leaves all content visible.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const HEADING_START = 'top 88%';
  const CARD_START = 'top 90%';
  const WORD_HIDDEN_PERCENT = 118;
  const CARD_RISE_PIXELS = 70;
  const ANCHOR_SECONDS = 1.6;
  let lenis = null;
  let lenisFrame = null;

  app.stealth = false;
  app.canAnimate = () => !reducedMotion.matches && !app.stealth && Boolean(window.gsap && window.ScrollTrigger);

  const splitWords = (element) => {
    const nodes = [];
    element.textContent.trim().split(/\s+/).forEach((word, index) => {
      const inner = document.createElement('span');
      inner.className = 'word-inner';
      inner.textContent = word;
      const outer = document.createElement('span');
      outer.className = 'word';
      outer.append(inner);
      if (index) nodes.push(document.createTextNode(' '));
      nodes.push(outer);
    });
    element.replaceChildren(...nodes);
    return element.querySelectorAll('.word-inner');
  };

  const hideHeading = (element) => {
    if (!element.dataset.revealed) window.gsap.set(splitWords(element), { yPercent: WORD_HIDDEN_PERCENT });
  };

  const revealHeading = (element) => {
    if (element.dataset.revealed) return;
    element.dataset.revealed = 'true';
    window.gsap.to(element.querySelectorAll('.word-inner'), { yPercent: 0, duration: 1.25, ease: 'power4.out', stagger: 0.06 });
  };

  // The curtain is an opaque panel that shrinks away (transform only); the card itself rises and fades in.
  const hideCard = (card) => {
    const curtain = document.createElement('i');
    curtain.className = 'curtain';
    curtain.setAttribute('aria-hidden', 'true');
    card.append(curtain);
    window.gsap.set(card, { opacity: 0, y: CARD_RISE_PIXELS });
    return curtain;
  };

  const revealCard = (card, curtain) => {
    window.gsap.to(card, { opacity: 1, y: 0, duration: 1.1, ease: 'power4.out', clearProps: 'opacity,transform' });
    window.gsap.fromTo(curtain, { scaleY: 1 }, { scaleY: 0, duration: 1.4, ease: 'power4.out', onComplete: () => curtain.remove() });
  };

  const showEverything = () => {
    document.querySelectorAll('.curtain').forEach((curtain) => curtain.remove());
    window.gsap.set('.card, .word-inner', { clearProps: 'all' });
  };

  const createReveals = () => {
    const headings = [...document.querySelectorAll('[data-words]')];
    headings.forEach((heading) => {
      hideHeading(heading);
      // A jump past the heading fires onLeave without a visible onEnter, so both reveal it.
      const reveal = () => revealHeading(heading);
      window.ScrollTrigger.create({ trigger: heading, start: HEADING_START, once: true, onEnter: reveal, onLeave: reveal });
    });
    document.querySelectorAll('.card').forEach((card) => {
      const curtain = hideCard(card);
      const reveal = () => revealCard(card, curtain);
      window.ScrollTrigger.create({ trigger: card, start: CARD_START, once: true, onEnter: reveal, onLeave: reveal });
    });
    document.addEventListener('langchange', () => {
      if (!app.canAnimate()) return;
      headings.forEach(hideHeading);
      window.ScrollTrigger.refresh();
    });
  };

  let anchorsBound = false;

  const bindAnchors = () => {
    if (anchorsBound) return;
    anchorsBound = true;
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (!lenis || !link || link.classList.contains('skip-link') || event.defaultPrevented) return;
      const target = link.hash === '#top' ? 0 : document.querySelector(link.hash);
      if (target === null) return;
      event.preventDefault();
      const destination = target === 0 ? document.getElementById('top') : target;
      lenis.scrollTo(target, {
        offset: -parseFloat(document.documentElement.style.getPropertyValue('--header-offset')),
        duration: ANCHOR_SECONDS,
        // Like a native jump: the address shows the section and keyboard focus continues from it.
        onComplete: () => {
          destination.tabIndex = -1;
          destination.focus({ preventScroll: true });
          window.history.pushState(null, '', link.hash);
        },
      });
    });
  };

  const createLenis = () => {
    if (!window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.stop();
    lenis.on('scroll', window.ScrollTrigger.update);
    lenisFrame = (time) => lenis.raf(time * 1000);
    window.gsap.ticker.add(lenisFrame);
    window.gsap.ticker.lagSmoothing(0);
    bindAnchors();
  };

  app.prepareScroll = () => {
    if (!app.canAnimate()) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    try {
      createReveals();
      createLenis();
    } catch (error) {
      showEverything();
      throw error;
    }
    document.fonts.ready.then(() => window.ScrollTrigger.refresh());
  };

  // Stealth mode: reveals are finished at once and scrolling becomes the browser's own.
  app.stopScroll = () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    window.ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    window.gsap.ticker.remove(lenisFrame);
    if (lenis) lenis.destroy();
    lenis = null;
    // Content stays visible: every heading counts as revealed, so a later language change does not hide it again.
    document.querySelectorAll('[data-words]').forEach((heading) => { heading.dataset.revealed = 'true'; });
    // Reveals that are still running would keep writing their values after the reset, so every tween ends here.
    window.gsap.globalTimeline.clear();
    showEverything();
  };

  // Stealth mode off: smooth scroll returns; the reveals already ran and stay finished.
  app.resumeScroll = () => {
    if (!app.canAnimate()) return;
    window.gsap.registerPlugin(window.ScrollTrigger);
    createLenis();
    if (lenis) lenis.start();
    window.ScrollTrigger.refresh();
  };

  // Smooth scroll begins only when the intro has ended and the page is unlocked.
  app.startScroll = () => {
    if (lenis) lenis.start();
    if (app.canAnimate()) window.ScrollTrigger.refresh();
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
