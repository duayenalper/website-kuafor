(() => {
  const scenes = [...document.querySelectorAll('[data-scene]')].map(section => ({
    section,
    stage: section.querySelector('.scene-stage'),
    lastProgress: null
  })).filter(scene => scene.stage);
  const mirror = document.querySelector('[data-fx="mirror"]');
  const range = mirror?.querySelector('.fx-range');
  const mirrorButton = mirror?.querySelector('[data-fx-switch]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const english = document.documentElement.lang.startsWith('en');
  let mirrorIsManual = false;
  let lastMirrorValue = null;
  let frame = 0;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function paintScene(scene) {
    const bounds = scene.section.getBoundingClientRect();
    const travel = bounds.height - scene.stage.offsetHeight;
    if (travel < 1) return;
    // The last 12% of the sticky track holds the fully revealed photograph.
    const progress = clamp(-bounds.top / (travel * .88));
    if (progress === scene.lastProgress) return;
    scene.lastProgress = progress;
    const wipe = clamp(progress / .92);
    const exit = clamp((progress - .92) / .08);
    const aperture = (1 - Math.cos(progress * Math.PI * 12)) / 2;
    const style = scene.stage.style;
    style.setProperty('--cut-edge', (34 + 66 * wipe).toFixed(3) + '%');
    style.setProperty('--scissor-exit', (exit * 101).toFixed(2) + 'px');
    style.setProperty('--guide-alpha', (1 - clamp((progress - .82) / .18)).toFixed(3));
    style.setProperty('--snip-angle', (3 - 20.4 * aperture).toFixed(2) + 'deg');
  }

  function updateMirror(value) {
    if (!range || !mirrorButton || value === lastMirrorValue) return;
    lastMirrorValue = value;
    range.value = value;
    range.setAttribute('aria-valuetext', english
      ? value + '% of the image in focus'
      : 'Görüntünün yüzde ' + value + ' kadarı net');
    mirror.style.setProperty('--fx-split', value + '%');
    mirrorButton.textContent = value >= 100
      ? (english ? 'Blur the image' : 'Bulanıklaştır')
      : (english ? 'Bring into focus' : 'Netleştir');
  }

  function paint() {
    frame = 0;
    if (!reducedMotion.matches) scenes.forEach(paintScene);
    if (!mirror || mirrorIsManual || reducedMotion.matches) return;
    const bounds = mirror.getBoundingClientRect();
    const viewport = document.documentElement.clientHeight;
    if (bounds.top > viewport || bounds.bottom < 0) return;
    const travel = .67 * viewport + .61 * Math.min(bounds.height, viewport);
    updateMirror(Math.round(12 + 88 * clamp((.84 * viewport - bounds.top) / travel)));
  }

  function schedulePaint() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  function applyPreferences() {
    document.documentElement.classList.toggle('has-scroll-scenes', scenes.length > 0 && !reducedMotion.matches);
    scenes.forEach(scene => { scene.lastProgress = null; });
    if (!mirrorIsManual) updateMirror(reducedMotion.matches ? 100 : 52);
    paint();
  }

  if (range && mirrorButton) {
    const claimMirror = () => { mirrorIsManual = true; };
    range.addEventListener('focus', claimMirror);
    range.addEventListener('pointerdown', claimMirror);
    range.addEventListener('input', () => {
      claimMirror();
      updateMirror(Number(range.value));
    });
    mirrorButton.addEventListener('click', () => {
      claimMirror();
      updateMirror(Number(range.value) >= 100 ? 0 : 100);
    });
  }

  applyPreferences();
  window.addEventListener('scroll', schedulePaint, { passive: true });
  window.addEventListener('resize', schedulePaint, { passive: true });
  window.addEventListener('pageshow', schedulePaint);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreferences);
  else reducedMotion.addListener(applyPreferences);
})();
