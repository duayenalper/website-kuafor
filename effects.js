(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const english = document.documentElement.lang.startsWith('en');
  const storageKey = 'ismail-gul.saloon.scroll-reveals.v1';
  let previousY = window.scrollY;
  let frame = 0;
  let followingAnchor = Boolean(window.location.hash);

  // The cut-detail comparison is independent of the two scroll reveals.
  const comparison = document.querySelector('[data-fx="precision"]');
  const range = comparison?.querySelector('.fx-range');
  const button = comparison?.querySelector('[data-fx-switch]');
  if (range && button) {
    function setValue(value) {
      range.value = String(value);
      range.setAttribute('aria-valuetext', english
        ? value + '% of the image in focus'
        : 'Görüntünün yüzde ' + value + ' kadarı net');
      comparison.style.setProperty('--fx-split', value + '%');
      comparison.toggleAttribute('data-edge', value === 0 || value === 100);
      button.textContent = value >= 100
        ? (english ? 'Blur the image' : 'Bulanıklaştır')
        : (english ? 'Bring into focus' : 'Netleştir');
    }
    range.addEventListener('input', () => setValue(Number(range.value)));
    button.addEventListener('click', () => setValue(Number(range.value) >= 100 ? 0 : 100));
    setValue(reducedMotion.matches ? 100 : Number(range.value));
  }

  const hero = document.querySelector('[data-scene="cut"]');
  const mirror = document.querySelector('.mirror-track');
  const cut = {key: 'cut', track: hero, stage: hero?.querySelector('.scene-stage'), start: 0, end: 1, render: paintCut};
  const scenes = [
    cut,
    {key: 'mirror', track: mirror, stage: mirror?.querySelector('.mirror-sticky'), start: 0, end: .92, render: paintMirror}
  ].filter(scene => scene.stage);
  const glass = mirror?.querySelector('.mirror-glass');
  const opening = glass?.querySelector('[data-mirror-window]');
  const edge = glass?.querySelector('[data-mirror-edge]');

  function paintCut(scene) {
    const {style} = scene.stage;
    const wipe = Math.min(1, scene.progress / .92);
    const exit = Math.max(0, (scene.progress - .92) / .08);
    const aperture = (1 - Math.cos(scene.progress * Math.PI * 12)) / 2;
    style.setProperty('--cut-edge', (34 + 66 * wipe).toFixed(3) + '%');
    style.setProperty('--scissor-exit', (.48 * exit).toFixed(4));
    style.setProperty('--guide-alpha', Math.min(1, (1 - scene.progress) / .18).toFixed(3));
    style.setProperty('--snip-angle', (3 - 20.4 * aperture).toFixed(2) + 'deg');
  }

  function paintMirror(scene) {
    if (!opening || !edge) return;
    const width = (scene.progress * glass.viewBox.baseVal.width).toFixed(2);
    opening.setAttribute('width', width);
    edge.setAttribute('transform', 'translate(' + width + ', 0)');
    edge.setAttribute('opacity', scene.progress > 0 && scene.progress < 1 ? '.76' : '0');
  }

  function remember() {
    try {
      // A page restored from the back/forward cache must never overwrite newer progress.
      const values = readProgress();
      scenes.forEach(scene => { values[scene.key] = Math.max(values[scene.key] || 0, scene.progress); });
      sessionStorage.setItem(storageKey, JSON.stringify(values));
    } catch { /* In restricted storage mode, keep progress for this page visit. */ }
  }

  function readProgress() {
    try {
      const values = JSON.parse(sessionStorage.getItem(storageKey));
      return values && typeof values === 'object' ? values : {};
    } catch { return {}; }
  }

  function setProgress(scene, value) {
    if (scene.progress === value) return;
    scene.progress = value;
    scene.render(scene);
    if (value === 1) scene.track.setAttribute('data-reveal-finished', '');
  }

  function compact(scene, preservePosition) {
    const top = scene.stage.getBoundingClientRect().top;
    scene.track.setAttribute('data-reveal-compact', '');
    if (preservePosition && top <= 0) {
      // Measure after layout so browsers that already anchored the content need no correction.
      const shift = scene.stage.getBoundingClientRect().top - top;
      if (Math.abs(shift) > 1) window.scrollBy({top: shift, behavior: 'instant'});
    }
  }

  function restore(preservePosition) {
    document.documentElement.classList.toggle('has-scroll-scenes', !reducedMotion.matches);
    const values = readProgress();
    for (const scene of scenes) {
      const saved = values[scene.key];
      const valid = typeof saved === 'number' && saved >= 0 && saved <= 1 ? saved : 0;
      setProgress(scene, reducedMotion.matches ? 1 : Math.max(scene.progress || 0, valid));
      if (scene.progress === 1 && !scene.track.hasAttribute('data-reveal-compact')) {
        compact(scene, preservePosition);
      }
    }
    previousY = window.scrollY;
  }

  function paint() {
    frame = 0;
    const delta = window.scrollY - previousY;
    previousY = window.scrollY;
    if (reducedMotion.matches) return;

    for (const scene of scenes) {
      if (scene.progress === 1 || delta <= 0) continue;
      if (scene.track === mirror && followingAnchor) continue;
      const bounds = scene.track.getBoundingClientRect();
      const travel = bounds.height - scene.stage.offsetHeight;
      if (travel < 1) continue;
      const position = -bounds.top;
      const from = position - delta;
      const start = travel * scene.start;
      const end = travel * scene.end;
      if (from <= start && bounds.bottom <= 0) continue; // An anchor jump skipped the entire scene.
      if (from >= bounds.height || position <= start) continue;
      if (scene.track === mirror && from >= end) continue;
      const span = end - start;
      const forward = Math.max(0, Math.min(position, end) - Math.max(from, start));
      // Also finish on reaching the end after entering an unseen scene from below.
      const next = Math.max(scene.progress + forward / span, (position - start) / span);
      setProgress(scene, next >= 1 - .25 / span ? 1 : next);
      if (scene.progress === 1) {
        if (scene === cut) {
          // Retracing a partly opened cut can finish it early. Remove only the
          // unused distance below the pinned viewport, leaving scrollY intact.
          if (position < travel - 1) hero.style.setProperty('--cut-travel-scale', String(position / travel));
        } else {
          remember();
        }
      }
    }

    // The opening exits through native sticky positioning while momentum is active.
    for (const scene of scenes) {
      if (scene === cut || scene.progress !== 1 || scene.track.hasAttribute('data-reveal-compact')) continue;
      if (delta < 0 || scene.track.getBoundingClientRect().bottom <= scene.stage.offsetHeight + 1) {
        compact(scene, true);
      }
    }
    // Older browsers without scrollend can also reclaim the track at the page top.
    if (delta < 0 && window.scrollY <= 0) settleCut();
    previousY = window.scrollY;
  }

  function settleCut() {
    if (cut.progress !== 1 || hero.hasAttribute('data-reveal-compact')) return;
    compact(cut, window.scrollY > 0);
    previousY = window.scrollY;
    remember();
  }

  function resumeMirror() {
    if (!followingAnchor) return;
    // Consume the final native navigation frame before accepting a new gesture.
    if (frame) {
      window.cancelAnimationFrame(frame);
      paint();
    }
    followingAnchor = false;
  }

  function schedulePaint() {
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  // A smooth jump to the address passes through the mirror over several frames.
  // Only a reader's own scrolling should spend its one-time reveal.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (link && !link.hasAttribute('data-booking') && !event.defaultPrevented &&
        event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      followingAnchor = true;
    }
  });
  window.addEventListener('hashchange', () => { followingAnchor = true; });
  window.addEventListener('wheel', resumeMirror, {passive: true});
  window.addEventListener('touchmove', resumeMirror, {passive: true});
  window.addEventListener('pointerdown', resumeMirror, {passive: true});
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resumeMirror();
  });

  document.documentElement.classList.add('fx-controls-ready');
  restore(false);
  window.addEventListener('scroll', schedulePaint, {passive: true});
  document.addEventListener('scrollend', settleCut);
  window.addEventListener('resize', schedulePaint, {passive: true});
  window.addEventListener('pageshow', event => { if (event.persisted) restore(true); });
  window.addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
  const motionChanged = () => restore(true);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', motionChanged);
  else reducedMotion.addListener(motionChanged);
})();
