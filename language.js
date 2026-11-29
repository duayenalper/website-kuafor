// Both languages share section IDs. Keep the reader's place when switching.
(() => {
  const link = document.querySelector('[data-switch-language]');
  if (!link) return;
  const destination = new URL(link.getAttribute('href'), document.baseURI);
  const sections = [...document.querySelectorAll('main > section[id]')];

  function keepSection() {
    const readingLine = window.innerHeight * 0.42;
    const section = sections.find(element => element.getBoundingClientRect().bottom > readingLine) || sections.at(-1);
    if (section) {
      destination.hash = section === sections[0] ? '' : section.id;
      link.href = destination.href;
    }
  }
  // Update before ordinary, keyboard and modified activations, including copying the link.
  for (const eventName of ['focus', 'pointerdown', 'click', 'contextmenu']) {
    link.addEventListener(eventName, keepSection);
  }
  window.addEventListener('pageshow', keepSection);
})();
