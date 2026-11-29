(() => {
  const hero = document.querySelector('.salon-hero');
  if (!hero) return;
  const buttons = [...hero.querySelectorAll('[data-select-shot]')];
  const shots = [...hero.querySelectorAll('[data-shot]')];
  const caption = hero.querySelector('.series-title');
  const labels = document.documentElement.lang.startsWith('en')
    ? ['Portrait', 'Beard', 'Classic cut']
    : ['Portre', 'Sakal', 'Klasik kesim'];
  let revision = 0;
  buttons.forEach((button, i) => button.addEventListener('click', async () => {
    const version = ++revision;
    const img = shots[i].querySelector('img');
    if (img.dataset.src && !img.hasAttribute('src')) img.src = img.dataset.src;
    if (typeof img.decode === 'function') {
      try { await img.decode(); } catch { if (!img.naturalWidth) return; }
    }
    if (version !== revision) return;
    for (const [number, shot] of shots.entries()) {
      shot.classList.toggle('is-current', number === i);
      buttons[number].setAttribute('aria-pressed', String(number === i));
    }
    caption.textContent = labels[i];
  }));
})();
