// Localised booking and calendar copy for every static language page.
(() => {
  const locales = {
  "tr": {
    "locale": "tr-TR",
    "general": "Genel randevu",
    "greeting": "Merhaba, İsmail Gül Saloon’dan randevu almak istiyorum.",
    "service": "Hizmet: ",
    "day": "Tercih ettiğim gün: ",
    "closing": "Uygun saatleri ve işlem ücretini paylaşabilir misiniz?",
    "closedSunday": "Salon pazar günleri kapalı. Lütfen başka bir gün seç.",
    "calendarCopy": "Google Takvim’den saatini seçebilir veya hizmetler hakkında WhatsApp’tan salona ulaşabilirsin.",
    "calendarTitle": "İsmail Gül Saloon — Google Takvim randevu saatleri"
  },
  "en": {
    "locale": "en-GB",
    "general": "General appointment",
    "greeting": "Hello, I’d like to book an appointment at İsmail Gül Saloon.",
    "service": "Service: ",
    "day": "Preferred day: ",
    "closing": "Could you let me know your available times and the price?",
    "closedSunday": "The salon is closed on Sundays. Please choose another day.",
    "calendarCopy": "Choose a time with Google Calendar or ask the salon about a service on WhatsApp.",
    "calendarTitle": "İsmail Gül Saloon — available appointments on Google Calendar"
  },
  "fr": {
    "locale": "fr-FR",
    "general": "Rendez-vous général",
    "greeting": "Bonjour, je souhaite prendre rendez-vous chez İsmail Gül Saloon.",
    "service": "Service : ",
    "day": "Date souhaitée : ",
    "closing": "Pourriez-vous me communiquer vos disponibilités et le tarif ?",
    "closedSunday": "Le salon est fermé le dimanche. Veuillez choisir un autre jour.",
    "calendarCopy": "Choisissez un créneau sur Google Agenda ou contactez le salon sur WhatsApp pour les services.",
    "calendarTitle": "İsmail Gül Saloon — créneaux disponibles sur Google Agenda"
  },
  "ru": {
    "locale": "ru-RU",
    "general": "Общая запись",
    "greeting": "Здравствуйте! Я хотел бы записаться в İsmail Gül Saloon.",
    "service": "Услуга: ",
    "day": "Желаемая дата: ",
    "closing": "Подскажите, пожалуйста, свободное время и стоимость.",
    "closedSunday": "Салон закрыт по воскресеньям. Выберите другой день.",
    "calendarCopy": "Выберите время в Google Календаре или уточните услуги в WhatsApp.",
    "calendarTitle": "İsmail Gül Saloon — свободное время в Google Календаре"
  },
  "de": {
    "locale": "de-DE",
    "general": "Allgemeiner Termin",
    "greeting": "Hallo, ich möchte einen Termin bei İsmail Gül Saloon buchen.",
    "service": "Leistung: ",
    "day": "Wunschtermin: ",
    "closing": "Könnten Sie mir freie Termine und den Preis mitteilen?",
    "closedSunday": "Der Salon ist sonntags geschlossen. Bitte wählen Sie einen anderen Tag.",
    "calendarCopy": "Wählen Sie einen Termin im Google Kalender oder fragen Sie den Salon per WhatsApp nach einer Leistung.",
    "calendarTitle": "İsmail Gül Saloon — freie Termine im Google Kalender"
  },
  "es": {
    "locale": "es-ES",
    "general": "Cita general",
    "greeting": "Hola, me gustaría reservar una cita en İsmail Gül Saloon.",
    "service": "Servicio: ",
    "day": "Fecha preferida: ",
    "closing": "¿Podrían indicarme los horarios disponibles y el precio?",
    "closedSunday": "El salón cierra los domingos. Elige otro día.",
    "calendarCopy": "Elige una hora en Google Calendar o consulta los servicios del salón por WhatsApp.",
    "calendarTitle": "İsmail Gül Saloon — citas disponibles en Google Calendar"
  },
  "it": {
    "locale": "it-IT",
    "general": "Appuntamento generico",
    "greeting": "Buongiorno, vorrei prenotare un appuntamento da İsmail Gül Saloon.",
    "service": "Servizio: ",
    "day": "Data preferita: ",
    "closing": "Potreste indicarmi gli orari disponibili e il prezzo?",
    "closedSunday": "Il salone è chiuso la domenica. Scegli un altro giorno.",
    "calendarCopy": "Scegli un orario su Google Calendar o chiedi informazioni sui servizi al salone tramite WhatsApp.",
    "calendarTitle": "İsmail Gül Saloon — appuntamenti disponibili su Google Calendar"
  },
  "az": {
    "locale": "az-AZ",
    "general": "Ümumi rezervasiya",
    "greeting": "Salam, İsmail Gül Saloonda rezervasiya etmək istəyirəm.",
    "service": "Xidmət: ",
    "day": "Arzu olunan tarix: ",
    "closing": "Uyğun saatları və xidmətin qiymətini bildirə bilərsinizmi?",
    "closedSunday": "Salon bazar günləri bağlıdır. Zəhmət olmasa başqa gün seç.",
    "calendarCopy": "Google Təqvimdə saat seç və ya xidmətlər barədə WhatsApp vasitəsilə salonla əlaqə saxla.",
    "calendarTitle": "İsmail Gül Saloon — Google Təqvimdə boş saatlar"
  },
  "ar": {
    "locale": "ar-SA-u-ca-gregory",
    "general": "موعد عام",
    "greeting": "مرحبًا، أود حجز موعد لدى İsmail Gül Saloon.",
    "service": "الخدمة: ",
    "day": "اليوم المفضل: ",
    "closing": "هل يمكنكم إبلاغي بالمواعيد المتاحة والسعر؟",
    "closedSunday": "الصالون مغلق يوم الأحد. يرجى اختيار يوم آخر.",
    "calendarCopy": "اختر موعدًا عبر تقويم Google أو استفسر عن الخدمات عبر واتساب.",
    "calendarTitle": "İsmail Gül Saloon — المواعيد المتاحة على تقويم Google"
  },
  "fa": {
    "locale": "fa-IR-u-ca-gregory",
    "general": "نوبت عمومی",
    "greeting": "سلام، می‌خواهم در İsmail Gül Saloon نوبت رزرو کنم.",
    "service": "خدمت: ",
    "day": "روز دلخواه: ",
    "closing": "لطفاً زمان‌های خالی و قیمت خدمات را اعلام می‌کنید؟",
    "closedSunday": "سالن روز یکشنبه تعطیل است. لطفاً روز دیگری را انتخاب کنید.",
    "calendarCopy": "در تقویم گوگل زمانی انتخاب کنید یا از طریق واتساپ درباره خدمات سالن بپرسید.",
    "calendarTitle": "İsmail Gül Saloon — زمان‌های خالی در تقویم گوگل"
  }
};
  window.salonI18n = locales[document.documentElement.lang] || locales.tr;
})();
