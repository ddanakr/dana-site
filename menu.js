window.app = window.app || {};

((app) => {
  // On narrow screens the four section links live in a dropdown behind the "Sections" button.
  const NARROW_SCREEN = '(max-width: 600px)';

  app.bindMenu = () => {
    const header = document.querySelector('header');
    const button = header.querySelector('.menu-toggle');
    const nav = header.querySelector('nav');
    const isOpen = () => button.getAttribute('aria-expanded') === 'true';
    const setOpen = (open) => {
      button.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    const close = (returnFocus) => {
      if (!isOpen()) return;
      setOpen(false);
      if (returnFocus) button.focus({ preventScroll: true });
    };

    button.addEventListener('click', () => setOpen(!isOpen()));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close(true);
    });
    document.addEventListener('click', ({ target }) => {
      if (button.contains(target)) return;
      // A chosen link keeps the browser's own focus move to the target section.
      if (nav.contains(target)) {
        if (target.closest('a')) close(false);
        return;
      }
      close(!target.closest('a, button'));
    });
    header.addEventListener('focusout', ({ relatedTarget }) => {
      // Only tabbable targets count: clicking empty page space focuses <main>, and that case returns to the button.
      const leftMenu = relatedTarget && relatedTarget !== button && !nav.contains(relatedTarget);
      if (leftMenu && relatedTarget.tabIndex >= 0) close(false);
    });
    window.matchMedia(NARROW_SCREEN).addEventListener('change', () => setOpen(false));
  };
})(window.app);
