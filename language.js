// The static links work without JavaScript. Carry the current section across languages.
(() => {
  const link = document.querySelector('[data-switch-language]');
  if (!link) return;
  const target = new URL(link.getAttribute('href'), document.baseURI);
  const sectionIds = new Set(['baslangic', 'hizmetler', 'detay', 'ayna', 'salon']);
  function keepSection() {
    const hash = window.location.hash.slice(1);
    target.hash = sectionIds.has(hash) ? hash : '';
    link.href = target.href;
  }
  keepSection();
  window.addEventListener('hashchange', keepSection);
})();
