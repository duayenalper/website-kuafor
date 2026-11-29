(() => {
  const header = document.getElementById('site-header');
  const toggle = header?.querySelector('.ig-menu-button');
  const menu = document.getElementById('ig-mobile-menu');
  const dialog = document.getElementById('ig-booking-sheet');
  if (!header || !dialog || !menu || !toggle) return;

  const english = document.documentElement.lang.startsWith('en');
  const locale = english ? 'en-GB' : 'tr-TR';
  const text = english ? {
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    general: 'General appointment',
    greeting: 'Hello, I’d like to book an appointment at İsmail Gül Saloon.',
    service: 'Service: ',
    day: 'Preferred day: ',
    closing: 'Could you let me know your available times and the price?',
    closedSunday: 'The salon is closed on Sundays. Please choose another day.'
  } : {
    menuOpen: 'Menüyü aç',
    menuClose: 'Menüyü kapat',
    general: 'Genel randevu',
    greeting: 'Merhaba, İsmail Gül Saloon’dan randevu almak istiyorum.',
    service: 'Hizmet: ',
    day: 'Tercih ettiğim gün: ',
    closing: 'Uygun saatleri ve işlem ücretini paylaşabilir misiniz?',
    closedSunday: 'Salon pazar günleri kapalı. Lütfen başka bir gün seç.'
  };

  const desktop = window.matchMedia('(min-width: 761px)');
  const picker = dialog.querySelector('#ig-service');
  const dateField = dialog.querySelector('#ig-preferred-date');
  const whatsapp = dialog.querySelector('[data-request-whatsapp]');
  const baseUrl = whatsapp.getAttribute('href');
  const navLinks = document.querySelectorAll('.ig-header [data-section], .ig-tabs [data-section]');
  const destinations = new Set(Array.from(navLinks, link => link.dataset.section));
  const sections = Array.from(document.querySelectorAll('main section[id]')).filter(section => destinations.has(section.id));
  let lastTrigger = null;
  let selectedSection = '';
  let frame = 0;

  function setMenu(open, restoreFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? text.menuClose : text.menuOpen);
    if (restoreFocus) toggle.focus({preventScroll:true});
  }

  function updateActiveSection() {
    frame = 0;
    const threshold = innerHeight * .45;
    let selected = sections[0]?.id;
    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= threshold) selected = section.id;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      selected = sections[sections.length - 1]?.id;
    }
    if (!selected || selected === selectedSection) return;
    selectedSection = selected;
    navLinks.forEach(link => {
      if (link.dataset.section === selected) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }

  function queueActiveUpdate() {
    if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
  }

  function salonToday() {
    const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get = type => parts.find(item => item.type === type).value;
    return [get('year'),get('month'),get('day')].join('-');
  }

  function syncMessage() {
    const lines = [text.greeting];
    if (picker.value) lines.push(text.service + picker.value);
    const chosenDay = dateField.valueAsDate;
    dateField.setCustomValidity(chosenDay?.getUTCDay() === 0 ? text.closedSunday : '');
    if (chosenDay && dateField.validity.valid) {
      const readable = new Intl.DateTimeFormat(locale, {day:'numeric',month:'long',year:'numeric',weekday:'long',timeZone:'UTC'}).format(chosenDay);
      lines.push(text.day + readable);
    }
    lines.push(text.closing);
    const url = new URL(baseUrl);
    url.searchParams.set('text', lines.join('\n'));
    whatsapp.href = url.href;
  }

  function serviceLabel(trigger) {
    return (trigger.getAttribute('data-service') || trigger.getAttribute('data-booking') || '').trim();
  }

  function setService(trigger) {
    const labels = new Set();
    document.querySelectorAll('[data-booking]').forEach(item => {
      const name = serviceLabel(item);
      if (name) labels.add(name);
    });
    const defaultOption = new Option(text.general,'');
    picker.replaceChildren(defaultOption, ...Array.from(labels, label => new Option(label,label)));
    picker.value = serviceLabel(trigger);
  }

  function openBooking(trigger) {
    if (dialog.open || typeof dialog.showModal !== 'function') return false;
    lastTrigger = trigger;
    setMenu(false);
    setService(trigger);
    dateField.min = salonToday();
    dateField.value = '';
    syncMessage();
    dialog.showModal();
    document.documentElement.classList.add('ig-sheet-open');
    return true;
  }

  function plainActivation(event) {
    return !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
  }

  document.addEventListener('click', event => {
    const element = event.target instanceof Element ? event.target : null;
    if (!element) return;
    const trigger = element.closest('[data-booking]');
    if (trigger && plainActivation(event) && openBooking(trigger)) {
      event.preventDefault();
      return;
    }
    if (element.closest('.ig-menu-button')) {
      setMenu(menu.hidden);
      return;
    }
    if (!menu.hidden && (element.closest('a') || !header.contains(element))) setMenu(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden && !dialog.open) setMenu(false,true);
  });
  desktop.addEventListener('change', () => setMenu(false));
  dialog.querySelector('.ig-sheet-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('ig-sheet-open');
    if (lastTrigger?.isConnected) lastTrigger.focus({preventScroll:true});
  });
  picker.addEventListener('change',syncMessage);
  dateField.addEventListener('input',syncMessage);
  whatsapp.addEventListener('click', event => {
    syncMessage();
    if (!dateField.reportValidity()) event.preventDefault();
  });
  window.addEventListener('scroll',queueActiveUpdate,{passive:true});
  window.addEventListener('resize',queueActiveUpdate,{passive:true});
  window.addEventListener('load',queueActiveUpdate);
  window.addEventListener('pageshow',queueActiveUpdate);
  updateActiveSection();
})();
