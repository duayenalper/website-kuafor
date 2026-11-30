(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey = 'ismail-gul.saloon.scroll-reveals.v1';
  let previousY = window.scrollY;
  let frame = 0;

  let followingAnchor = Boolean(window.location.hash);

  const detailPhoto = document.querySelector('#detay .fx-compare');
  let detailProgress = 0;

  function paintDetail(value) {
    detailProgress = value;
    detailPhoto?.style.setProperty('--fx-split', (100 * value).toFixed(2) + '%');
  }

  function advanceDetail(delta, bounds, viewport) {
    if (!detailPhoto || detailProgress === 1 || delta <= 0 || followingAnchor) return;
    const {top, height} = bounds;
    // Count downward travel while the photo is in view, including entry from a deep link.
    const distance = Math.min(top + delta, viewport * .78) - Math.max(top, -height);
    const travel = Math.min(height * .85, viewport * .45);
    if (distance > 0 && travel > 0) paintDetail(Math.min(1, detailProgress + distance / travel));
  }

  const hero = document.querySelector('[data-scene="cut"]');
  const mirror = document.querySelector('.mirror-track');
  const scenes = [
    {key: 'cut', track: hero, stage: hero?.querySelector('.scene-stage'), scale: '--cut-travel-scale', render: paintCut},
    {key: 'mirror', track: mirror, stage: mirror?.querySelector('.mirror-sticky'), scale: '--mirror-travel-scale', render: paintMirror}
  ].filter(scene => scene.stage);
  const glass = mirror?.querySelector('.mirror-glass');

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

  function paintMirror(scene, scrolling) {
    if (!glass) return;
    glass.toggleAttribute('data-mirror-moving', scrolling);
    glass.style.setProperty('--mirror-reveal', (scene.progress * 100).toFixed(3) + '%');
  }

  function remember() {
    try {
      // A page restored from the back/forward cache must never overwrite newer progress.
      const values = readProgress();
      values.detail = Math.max(values.detail || 0, detailProgress);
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

  function setProgress(scene, value, scrolling = false) {
    if (scene.progress === value) return;
    scene.progress = value;
    scene.render(scene, scrolling);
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

  function restoredProgress(current, saved) {
    const valid = typeof saved === 'number' && saved >= 0 && saved <= 1 ? saved : 0;
    return reducedMotion.matches ? 1 : Math.max(current || 0, valid);
  }

  function restore(preservePosition) {
    document.documentElement.classList.toggle('has-scroll-scenes', !reducedMotion.matches);
    const values = readProgress();
    paintDetail(restoredProgress(detailProgress, values.detail));
    for (const scene of scenes) {
      setProgress(scene, restoredProgress(scene.progress, values[scene.key]));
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
    // Gather geometry before changing CSS properties; avoid read/write interleaving.
    const viewport = document.documentElement.clientHeight;
    const detailBounds = delta > 0 && !followingAnchor && detailProgress < 1 && detailPhoto
      ? detailPhoto.getBoundingClientRect() : null;
    const active = delta > 0 ? scenes.filter(scene => scene.progress < 1 && !(scene.track === mirror && followingAnchor))
      .map(scene => ({scene, bounds: scene.track.getBoundingClientRect(), stageHeight: scene.stage.offsetHeight})) : [];
    if (detailBounds) advanceDetail(delta, detailBounds, viewport);

    for (const {scene, bounds, stageHeight} of active) {
      const travel = bounds.height - stageHeight;
      if (travel < 1) continue;
      const position = -bounds.top;
      const from = position - delta;
      if (from <= 0 && bounds.bottom <= 0) continue; // An anchor jump skipped the entire scene.
      if (from >= bounds.height || position <= 0) continue;
      if (scene.track === mirror && from >= travel) continue;
      const forward = Math.max(0, Math.min(position, travel) - Math.max(from, 0));
      // Also finish on reaching the end after entering an unseen scene from below.
      const next = Math.max(scene.progress + forward / travel, position / travel);
      setProgress(scene, next >= 1 - .25 / travel ? 1 : next, true);
      if (scene.progress === 1 && position < travel - 1) {
        // A reversal can finish a reveal early. Trim only the remaining distance
        // below the pinned viewport, so the next scroll pixel moves the scene.
        scene.track.style.setProperty(scene.scale, String(position / travel));
      }
    }

    if (delta < 0 && !('onscrollend' in document)) {
      // With no native scrollend, reclaim a finished track only after scrolling
      // back above its pin point. This never needs a scroll position correction.
      for (const scene of scenes) {
        if (scene.progress === 1 && !scene.track.hasAttribute('data-reveal-compact') &&
            scene.track.getBoundingClientRect().top >= 0) compact(scene, false);
      }
    }
    // Keep the scroll position sampled at frame start; compaction resets it separately.
  }

  function flushPaint() {
    if (frame) {
      window.cancelAnimationFrame(frame);
      paint();
    }
  }

  function settleScenes() {
    flushPaint();
    const finished = scenes.filter(scene => scene.progress === 1 && !scene.track.hasAttribute('data-reveal-compact'));
    glass?.removeAttribute('data-mirror-moving');
    if (!finished.length) return;
    // Only after native momentum ends, reclaim the spent tracks top to bottom.
    for (const scene of finished) compact(scene, window.scrollY > 0);
    previousY = window.scrollY;
    remember();
  }

  function resumeReveals() {
    if (!followingAnchor) return;
    flushPaint();
    followingAnchor = false;
  }

  function schedulePaint() {
    if (reducedMotion.matches || (detailProgress === 1 && scenes.every(scene => scene.progress === 1 && scene.track.hasAttribute('data-reveal-compact')))) return;
    if (!frame) frame = window.requestAnimationFrame(paint);
  }

  // Anchor navigation can pass through both photos. Resume their reveals on user input.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href^="#"]');
    if (link && !link.hasAttribute('data-booking') && !event.defaultPrevented &&
        event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      followingAnchor = true;
    }
  });
  window.addEventListener('hashchange', () => { followingAnchor = true; });
  window.addEventListener('wheel', resumeReveals, {passive: true});
  window.addEventListener('touchmove', resumeReveals, {passive: true});
  window.addEventListener('pointerdown', resumeReveals, {passive: true});
  window.addEventListener('keydown', event => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) resumeReveals();
  });

  restore(false);
  window.addEventListener('scroll', schedulePaint, {passive: true});
  document.addEventListener('scrollend', settleScenes);
  window.addEventListener('resize', schedulePaint, {passive: true});
  window.addEventListener('pageshow', event => { if (event.persisted) restore(true); });
  window.addEventListener('pagehide', remember);
  document.addEventListener('visibilitychange', () => { if (document.hidden) remember(); });
  const motionChanged = () => restore(true);
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', motionChanged);
  else reducedMotion.addListener(motionChanged);
})();

