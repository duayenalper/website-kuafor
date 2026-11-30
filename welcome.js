// Shared first-visit language prompt; the current URL always determines the visible language.
(() => {
  const root = document.documentElement;
  const dialog = document.getElementById('ig-welcome');
  const key = 'ismail-gul.saloon.language-popup.v1';
  const currentLanguage = root.lang;
  const valid = /^(tr|en|ar|ru|fa|fr|de|az|es|it)$/;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let leaving = false;
  let navigationTimer;

  function readChoice() {
    for (const storage of ['localStorage', 'sessionStorage']) {
      try { const value = window[storage].getItem(key); if (valid.test(value)) return value; } catch {}
    }
  }

  function remember(code) {
    for (const storage of ['localStorage', 'sessionStorage']) {
      try { window[storage].setItem(key, code); } catch {}
    }
  }

  function focusContent() {
    const main = document.getElementById('icerik');
    if (!main) {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', focusContent, {once:true});
      return;
    }
    const section = [...main.querySelectorAll(':scope > section[id]')].find(element => '#' + element.id === location.hash);
    const target = section || main;
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
      target.addEventListener('blur', () => target.removeAttribute('tabindex'), {once:true});
    }
    target.focus({preventScroll:true});
  }

  function closeWelcome(focus = true) {
    if (dialog.open) dialog.close();
    root.classList.remove('ig-welcome-open');
    delete dialog.dataset.leaving;
    if (focus) focusContent();
  }

  // Do not replay an entrance if a different tab or a cached page already picked a language.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (dialog.open && (leaving || readChoice())) closeWelcome(false);
  });

  if (readChoice()) return;
  if (typeof dialog?.showModal !== 'function') return;

  const links = [...dialog.querySelectorAll('[data-welcome-language]')];
  const closeButton = dialog.querySelector('[data-welcome-close]');
  const focusables = [closeButton, ...links];
  const brand = dialog.querySelector('.ig-welcome-brand');

  // Search parameters and direct section links survive choosing a language.
  for (const link of links) {
    const url = new URL(link.getAttribute('href'), document.baseURI);
    url.search = location.search;
    url.hash = location.hash;
    link.href = url.href;
  }

  function choose(code, link) {
    if (leaving || !valid.test(code)) return;
    leaving = true;
    remember(code);
    if (link) link.setAttribute('data-selected', '');
    const same = code === currentLanguage;
    dialog.dataset.leaving = same ? 'same' : 'navigate';
    const duration = motion.matches ? 0 : 180;
    function finish() {
      if (same) { closeWelcome(); return; }
      location.replace(link.href);
      // In case navigation is cancelled, make the choices usable again.
      navigationTimer = setTimeout(() => {
        if (!dialog.open) return;
        leaving = false;
        delete dialog.dataset.leaving;
        link.removeAttribute('data-selected');
      }, 2400);
    }
    if (duration) setTimeout(finish, duration);
    else finish();
  }

  for (const link of links) {
    link.addEventListener('click', event => {
      const code = link.dataset.welcomeLanguage;
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) {
        remember(code);
        return;
      }
      event.preventDefault();
      choose(code, link);
    });
    link.addEventListener('auxclick', event => { if (event.button === 1) remember(link.dataset.welcomeLanguage); });
  }
  closeButton.addEventListener('click', () => choose(currentLanguage));
  dialog.addEventListener('click', event => { if (event.target === dialog) { const bounds = dialog.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) choose(currentLanguage); } });
  dialog.addEventListener('cancel', event => { event.preventDefault(); choose(currentLanguage); });
  dialog.addEventListener('close', () => { root.classList.remove('ig-welcome-open'); clearTimeout(navigationTimer); });
  dialog.addEventListener('keydown', event => {
    // Keep modal traversal inside the foyer, including browsers that Tab to their chrome.
    event.stopPropagation();
    if (event.key !== 'Tab') return;
    const focused = document.activeElement;
    if (event.shiftKey && ((focused === focusables[0] || focused === brand))) {
      event.preventDefault(); focusables.at(-1).focus();
    } else if (!event.shiftKey && focused === focusables.at(-1)) {
      event.preventDefault(); focusables[0].focus();
    }
  });
  // Scrolling the foyer must not advance the site's one-time scroll reveals.
  for (const eventName of ['wheel', 'touchmove', 'pointerdown']) {
    dialog.addEventListener(eventName, event => event.stopPropagation(), {passive:true});
  }
  try {
    dialog.showModal();
    root.classList.add('ig-welcome-open');
    brand.focus({preventScroll:true});
  } catch {
    if (dialog.open) dialog.close();
    root.classList.remove('ig-welcome-open');
  }
})();
