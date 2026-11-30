// Shared section IDs keep the reader's place across all languages.
(() => {
  const menu = document.querySelector('.ig-language-menu');
  const links = [...document.querySelectorAll('[data-switch-language]')];
  if (!menu || !links.length) return;
  const destinations = links.map(link => new URL(link.getAttribute('href'), document.baseURI));
  const sections = [...document.querySelectorAll('main > section[id]')];

  // A direct section link may still be scrolling when the language menu opens.
  // Keep its destination until the visitor starts scrolling manually.
  let followHash = Boolean(location.hash);
  window.addEventListener('hashchange', () => { followHash = true; });
  for (const event of ['wheel', 'touchmove']) window.addEventListener(event, () => { followHash = false; }, {passive:true});
  window.addEventListener('keydown', event => {
    if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key) && !menu.contains(event.target)) followHash = false;
  });

  let previousHash;
  function keepSection() {
    const readingLine = window.innerHeight * .42;
    const anchored = followHash ? sections.find(element => '#'+element.id === location.hash) : null;
    const section = anchored || sections.find(element => element.getBoundingClientRect().bottom > readingLine) || sections.at(-1);
    if (!section) return;
    const hash = section === sections[0] ? '' : section.id;
    if (hash === previousHash) return;
    previousHash = hash;
    links.forEach((link, index) => {
      destinations[index].hash = hash;
      link.href = destinations[index].href;
    });
  }
  menu.addEventListener('toggle', () => { if (menu.open) keepSection(); });
  for (const link of links) {
    for (const event of ['focus', 'pointerdown', 'click', 'contextmenu']) {
      link.addEventListener(event, keepSection);
    }
  }
  document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) menu.open = false; });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault();
      menu.open = false;
      menu.querySelector('summary').focus({preventScroll:true});
    }
  });
  window.addEventListener('pageshow', keepSection);
})();
