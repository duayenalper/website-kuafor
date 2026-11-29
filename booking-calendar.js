(() => {
  const section = document.querySelector('#randevu');
  const configured = window.salonConfig?.googleAppointmentUrl;
  if (!section || typeof configured !== 'string' || !configured.trim()) return;

  let url;
  try {
    url = new URL(configured.trim());
  } catch {
    return;
  }

  if (url.protocol !== 'https:' || url.username || url.password) return;
  const schedule = url.origin === 'https://calendar.google.com' &&
    /^\/calendar\/(?:u\/\d+\/)?appointments\/(?:schedules\/)?[\w-]+\/?$/.test(url.pathname) &&
    !/\/appointments\/schedules\/?$/.test(url.pathname);
  const shortLink = url.origin === 'https://calendar.app.google' && /^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  if (!schedule && !shortLink) return;

  const panel = section.querySelector('[data-schedule]');
  const link = panel.querySelector('[data-schedule-link]');
  const english = document.documentElement.lang.startsWith('en');
  const booking = new URL(url.pathname, url.origin);
  if (schedule) booking.searchParams.set('hl', english ? 'en' : 'tr');
  link.href = booking.href;
  panel.hidden = false;
  section.querySelector('.appointment-layout').classList.add('has-schedule');
  section.querySelector('.appointment-copy').textContent = english
    ? 'Choose a time with Google Calendar or ask the salon about a service on WhatsApp.'
    : 'Google Takvim’den saatini seçebilir veya hizmetler hakkında WhatsApp’tan salona ulaşabilirsin.';

  if (schedule) {
    booking.searchParams.set('gv', 'true');
    const frame = document.createElement('iframe');
    frame.className = 'appointment-calendar';
    frame.title = english ? 'İsmail Gül Saloon — available appointments on Google Calendar' : 'İsmail Gül Saloon — Google Takvim randevu saatleri';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer';
    frame.src = booking.href;
    panel.append(frame);
  }
})();
