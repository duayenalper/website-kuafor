(() => {
  const panels = Array.from(document.querySelectorAll('[data-fx]'));
  if (!panels.length) return;

  const text = document.documentElement.lang.startsWith('en') ? {
    showCut: 'Reveal the cut',
    resetCut: 'Hide the cut',
    sharpen: 'Bring into focus',
    blur: 'Blur the image',
    revealed: value => value + '% of the photograph revealed',
    inFocus: value => value + '% of the image in focus'
  } : {
    showCut: 'Kesimi göster',
    resetCut: 'Çizgiyi geri al',
    sharpen: 'Netleştir',
    blur: 'Bulanıklaştır',
    revealed: value => 'Fotoğrafın yüzde ' + value + ' kadarı açık',
    inFocus: value => 'Görüntünün yüzde ' + value + ' kadarı net'
  };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animated = new Set();
  const visible = new Set();
  const promote = new Map();
  let frame = 0;

  function paintScrollEffects() {
    frame = 0;
    if (reducedMotion.matches) return;
    const viewport = document.documentElement.clientHeight;
    for (const panel of visible) {
      if (!animated.has(panel)) continue;
      const bounds = panel.getBoundingClientRect();
      const travel = viewport * .67 + Math.min(bounds.height, viewport) * .61;
      const distance = viewport * .84 - bounds.top;
      const fraction = Math.max(0, Math.min(1, distance / travel));
      promote.get(panel)(Math.round(12 + 88 * fraction));
    }
  }

  function queuePainting() {
    if (!frame && visible.size && !reducedMotion.matches) frame = requestAnimationFrame(paintScrollEffects);
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    queuePainting();
  }, { rootMargin: '12% 0px' }) : null;

  for (const panel of panels) {
    const range = panel.querySelector('.fx-range');
    const button = panel.querySelector('[data-fx-switch]');
    if (!range || !button) continue;
    const kind = panel.dataset.fx;
    const reveal = kind === 'cut' ? text.showCut : text.sharpen;
    const conceal = kind === 'cut' ? text.resetCut : text.blur;

    function update(value) {
      panel.style.setProperty('--fx-split', value + '%');
      if (kind === 'cut') panel.style.setProperty('--fx-snip', (Math.sin(value * .15) * 6).toFixed(2) + 'deg');
      range.value = String(value);
      range.setAttribute('aria-valuetext', kind === 'cut' ? text.revealed(value) : text.inFocus(value));
      button.textContent = value >= 99 ? conceal : reveal;
    }

    function claimControl() {
      animated.delete(panel);
      visible.delete(panel);
      observer?.unobserve(panel);
    }

    range.addEventListener('focus', claimControl);
    range.addEventListener('pointerdown', claimControl);
    range.addEventListener('input', () => {
      claimControl();
      update(Number(range.value));
    });
    button.addEventListener('click', () => {
      claimControl();
      update(Number(range.value) >= 99 ? 0 : 100);
    });
    promote.set(panel, update);
    update(reducedMotion.matches ? 100 : Number(range.value));
    if (kind !== 'precision' && observer) {
      animated.add(panel);
      observer.observe(panel);
    }
  }

  window.addEventListener('scroll', queuePainting, { passive: true });
  window.addEventListener('resize', queuePainting, { passive: true });
  const motionPreferenceChanged = () => {
    if (reducedMotion.matches) {
      for (const panel of animated) promote.get(panel)(100);
    } else {
      queuePainting();
    }
  };
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', motionPreferenceChanged);
  else if (reducedMotion.addListener) reducedMotion.addListener(motionPreferenceChanged);
})();
