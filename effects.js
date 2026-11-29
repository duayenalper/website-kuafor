(() => {
  const hero = document.querySelector('[data-scene="cut"]');
  const stage = hero?.querySelector('.scene-stage');
  const mirrorTrack = document.querySelector('.mirror-track');
  const mirrorStage = mirrorTrack?.querySelector('.mirror-sticky');
  const mirrorHint = mirrorTrack?.querySelector('#fx-mirror-help');
  const originalHint = mirrorHint?.textContent;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const english = document.documentElement.lang.startsWith('en');
  let previousHeroProgress = null;
  let previousMirrorPosition = null;
  let frame = 0;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function bindMirrorGestures(arch, range, setValue) {
    // The native range remains available to keyboard and assistive technology.
    // Handle a horizontal scrub on the arch without capturing vertical touch pans.
    if (!('PointerEvent' in window)) return;
    arch.classList.add('mirror-gesture-ready');
    let drag = null;
    function setFromPoint(x) {
      const rect = arch.getBoundingClientRect();
      if (rect.width) setValue(Math.round(100 * clamp((x - rect.left) / rect.width)));
    }
    arch.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = {id: event.pointerId, x: event.clientX, y: event.clientY, scrubbing: false};
      if (event.pointerType === 'mouse') {
        range.focus({preventScroll: true});
        drag.scrubbing = true;
        arch.setPointerCapture(event.pointerId);
        setFromPoint(event.clientX);
      }
    });
    arch.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      if (!drag.scrubbing) {
        const dx = Math.abs(event.clientX - drag.x);
        const dy = Math.abs(event.clientY - drag.y);
        if (Math.max(dx, dy) < 7) return;
        if (dy >= dx) {
          drag = null;
          return;
        }
        drag.scrubbing = true;
        arch.setPointerCapture(event.pointerId);
      }
      setFromPoint(event.clientX);
    });
    arch.addEventListener('pointerup', event => {
      if (drag && event.pointerId === drag.id) {
        setFromPoint(event.clientX);
        drag = null;
      }
    });
    arch.addEventListener('pointercancel', () => { drag = null; });
    arch.addEventListener('lostpointercapture', () => { drag = null; });
  }

  function setupComparison(panel) {
    const range = panel?.querySelector('.fx-range');
    const button = panel?.querySelector('[data-fx-switch]');
    if (!range || !button) return null;

    function setValue(value) {
      range.value = String(value);
      range.setAttribute('aria-valuetext', english
        ? value + '% of the image in focus'
        : 'Görüntünün yüzde ' + value + ' kadarı net');
      panel.style.setProperty('--fx-split', value + '%');
      panel.toggleAttribute('data-edge', value === 0 || value === 100);
      button.textContent = value >= 100
        ? (english ? 'Blur the image' : 'Bulanıklaştır')
        : (english ? 'Bring into focus' : 'Netleştir');
    }

    range.addEventListener('input', () => setValue(Number(range.value)));
    button.addEventListener('click', () => setValue(Number(range.value) >= 100 ? 0 : 100));
    const arch = panel.querySelector('.fx-arch');
    if (arch) bindMirrorGestures(arch, range, setValue);
    setValue(reducedMotion.matches ? 100 : Number(range.value));
    return setValue;
  }

  setupComparison(document.querySelector('[data-fx="precision"]'));
  const setMirror = setupComparison(mirrorTrack?.querySelector('[data-fx="mirror"]'));

  function paintHero() {
    if (!stage) return;
    const bounds = hero.getBoundingClientRect();
    const travel = bounds.height - stage.offsetHeight;
    if (travel < 1) return;
    // Hold the fully revealed image on screen for the final part of the sticky track.
    const progress = clamp(-bounds.top / (travel * .88));
    if (progress === previousHeroProgress) return;
    previousHeroProgress = progress;
    const wipe = clamp(progress / .92);
    const exit = clamp((progress - .92) / .08);
    const aperture = (1 - Math.cos(progress * Math.PI * 12)) / 2;
    stage.style.setProperty('--cut-edge', (34 + 66 * wipe).toFixed(3) + '%');
    stage.style.setProperty('--scissor-exit', (exit * 101).toFixed(2) + 'px');
    stage.style.setProperty('--guide-alpha', (1 - clamp((progress - .82) / .18)).toFixed(3));
    stage.style.setProperty('--snip-angle', (3 - 20.4 * aperture).toFixed(2) + 'deg');
  }

  function updateHint(pinned) {
    if (!mirrorHint) return;
    const hint = pinned ? (english ? 'Scroll down to reveal the reflection.' : 'Aynayı açmak için aşağı kaydır.') : originalHint;
    if (mirrorHint.textContent !== hint) mirrorHint.textContent = hint;
  }

  function paintMirror() {
    if (!setMirror || !mirrorStage) return;
    const bounds = mirrorTrack.getBoundingClientRect();
    const travel = bounds.height - mirrorStage.offsetHeight;
    updateHint(travel >= 1);
    const position = travel < 1 ? 100 : Math.round(100 * clamp((-bounds.top / travel - .03) / .86));
    // Preserve direct slider/button changes while stationary. The next scroll
    // position along the reveal takes over, in either direction.
    if (position === previousMirrorPosition) return;
    previousMirrorPosition = position;
    setMirror(position);
  }

  function paint() {
    frame = 0;
    if (reducedMotion.matches) return;
    paintHero();
    paintMirror();
  }

  function schedulePaint() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  function applyPreferences() {
    document.documentElement.classList.toggle('has-scroll-scenes', !!(stage || mirrorStage) && !reducedMotion.matches);
    previousHeroProgress = previousMirrorPosition = null;
    if (reducedMotion.matches && setMirror) {
      setMirror(100);
      updateHint(false);
    }
    paint();
  }

  document.documentElement.classList.add('fx-controls-ready');
  applyPreferences();
  window.addEventListener('scroll', schedulePaint, { passive: true });
  window.addEventListener('resize', schedulePaint, { passive: true });
  window.addEventListener('pageshow', schedulePaint);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', applyPreferences);
  else reducedMotion.addListener(applyPreferences);
})();
