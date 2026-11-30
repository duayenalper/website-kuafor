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
  const language = document.documentElement.lang;
  const text = window.salonI18n;
  const booking = new URL(url.pathname, url.origin);
  if (schedule) booking.searchParams.set('hl', language);
  link.href = booking.href;
  panel.hidden = false;
  section.querySelector('.appointment-copy').textContent = text.calendarCopy;

  if (schedule) {
    booking.searchParams.set('gv', 'true');
    const frame = document.createElement('iframe');
    frame.className = 'appointment-calendar';
    frame.title = text.calendarTitle;
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer';
    frame.src = booking.href;
    panel.append(frame);
  }
})();
