(() => {
  'use strict';
  function appointmentUrl(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    let url;
    try { url = new URL(value.trim()); } catch { return null; }
    if (url.origin !== 'https://calendar.google.com' || url.username || url.password) return null;
    const route = /^\/calendar\/(?:u\/\d+\/)?appointments\/(?:schedules\/)?([a-zA-Z0-9_-]+)\/?$/;
    const match = url.pathname.match(route);
    if (!match || match[1] === 'schedules') return null;
    return new URL(url.pathname, url.origin);
  }

  const url = appointmentUrl(window.salonConfig?.googleAppointmentUrl);
  if (!url) return;
  const dialog = document.getElementById('ig-booking-sheet');
  const fields = dialog?.querySelector('.ig-sheet-fields');
  const actions = dialog?.querySelector('.ig-sheet-actions');
  const title = dialog?.querySelector('#ig-booking-title');
  const lead = dialog?.querySelector('#ig-booking-lead');
  if (!fields || !actions || !title || !lead) return;

  const english = document.documentElement.lang.startsWith('en');
  const text = english ? {
    entry: 'See available times',
    panel: 'Book with Google Calendar',
    back: 'Back to WhatsApp options',
    external: 'Open calendar in a new tab',
    frame: 'İsmail Gül Saloon · Appointment times and booking with Google Calendar',
    title: 'Available times.',
    lead: 'Choose an available time to book your appointment through Google Calendar.'
  } : {
    entry: 'Uygun saatleri gör',
    panel: 'Google Takvim’den randevu al',
    back: 'WhatsApp seçeneklerine dön',
    external: 'Takvimi yeni sekmede aç',
    frame: 'İsmail Gül Saloon · Uygun saatler ve Google Takvim rezervasyonu',
    title: 'Uygun saatler.',
    lead: 'Müsait bir saat seçerek rezervasyonunuzu Google Takvim’de tamamlayabilirsiniz.'
  };
  url.searchParams.set('hl', english ? 'en' : 'tr');

  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (cls, label) => {
    const el = make('button', cls, label);
    el.type = 'button';
    return el;
  };
  const entry = button('ig-sheet-link ig-calendar-entry', text.entry);
  entry.setAttribute('aria-controls', 'ig-calendar-panel');
  entry.setAttribute('aria-expanded', 'false');
  fields.before(entry);

  const panel = make('section', 'ig-calendar-panel');
  panel.id = 'ig-calendar-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', text.panel);
  const tools = make('div', 'ig-calendar-tools');
  const back = button('ig-calendar-back', text.back);
  const separate = make('a', 'ig-calendar-external', text.external);
  separate.href = url.href;
  separate.target = '_blank';
  separate.rel = 'noopener noreferrer';
  tools.append(back, separate);
  panel.append(tools);
  actions.after(panel);
  const originalTitle = title.textContent;
  const originalLead = lead.textContent;
  let calendar = null;

  function show() {
    if (calendar) return;
    const inline = new URL(url);
    inline.searchParams.set('gv', 'true');
    calendar = make('iframe', 'ig-calendar-frame');
    calendar.title = text.frame;
    calendar.referrerPolicy = 'no-referrer';
    calendar.src = inline.href;
    panel.append(calendar);
    title.textContent = text.title;
    lead.textContent = text.lead;
    fields.hidden = actions.hidden = entry.hidden = true;
    panel.hidden = false;
    dialog.classList.add('ig-calendar-open');
    entry.setAttribute('aria-expanded', 'true');
    dialog.scrollTop = 0;
    back.focus({ preventScroll: true });
  }

  function hide() {
    if (!calendar) return;
    calendar.remove();
    calendar = null;
    title.textContent = originalTitle;
    lead.textContent = originalLead;
    panel.hidden = true;
    fields.hidden = actions.hidden = entry.hidden = false;
    dialog.classList.remove('ig-calendar-open');
    entry.setAttribute('aria-expanded', 'false');
    dialog.scrollTop = 0;
    if (dialog.open) entry.focus({ preventScroll: true });
  }

  entry.addEventListener('click', show);
  back.addEventListener('click', hide);
  dialog.addEventListener('close', hide);
})();
