/* =====================================================================
   GMG — ЕДИНЫЙ КОНФИГ. Здесь все контакты, цены и правила расчёта.
   null / "" = «не заполнено»: сайт честно показывает «По запросу»,
   а кнопки связи остаются неактивными. Ничего не выдумано.
   ===================================================================== */
window.GMG_CONFIG = {
  brand: "Genius Media Group",
  domain: "genius-media.ru",

  /* ---------- КОНТАКТЫ (порядок приоритета: WhatsApp → Telegram → email) ---------- */
  contacts: {
    whatsapp: "79999609078",   // только цифры с кодом страны, например "7XXXXXXXXXX"
    telegram: "Sahakyan48",   // username без @, например "username"
    email: "geras.sahakyan@mail.ru",
    instagram: "genius_mediagroup",
    instagramAuthor: "gerasahakyan"   // личный Instagram автора
  },
  author: { name: "Гера Саакян", role: "Автор и руководитель", handle: "@gerasahakyan" },

  /* ---------- ЯНДЕКС МЕТРИКА ---------- */
  metrika: { id: 116009578 },          // номер счётчика, например 12345678

  /* ---------- МАТЕРИАЛЫ (пока пусто) ---------- */
  media: {
    heroVideo: "/media/hero.mp4",
    heroPoster: "/media/hero.jpg",
    team: "/media/gera-2.jpg",
    teamGallery: ["/media/gera-1.jpg", "/media/gera-3.jpg"],
    // title / place — названия и места проверьте и поправьте; video — полная версия (720p), preview — превью-петля
    portfolio: [
      { title: "Archi & Bella",    place: "", poster: "/media/p1.jpg", preview: "/media/p1-teaser.mp4", video: "/media/full/p1.mp4" },
      { title: "Love Story",       place: "", poster: "/media/p2.jpg", preview: "/media/p2-teaser.mp4", video: "/media/full/p2.mp4" },
      { title: "Milena & Rudolf",  place: "", poster: "/media/p3.jpg", preview: "/media/p3-teaser.mp4", video: "/media/full/p3.mp4" },
      { title: "Madina",           place: "", poster: "/media/p4.jpg", preview: "/media/p4-teaser.mp4", video: "/media/full/p4.mp4" },
      { title: "Villa Barvikha",   place: "", poster: "/media/p5.jpg", preview: "/media/p5-teaser.mp4", video: "/media/full/p5.mp4" },
      { title: "Samveel & Juleta",         place: "", poster: "/media/p6.jpg", preview: "/media/p6-teaser.mp4", video: "/media/full/p6.mp4" },
      { title: "Wedding Day",      place: "", poster: "/media/p7.jpg", preview: "/media/p7-teaser.mp4", video: "/media/full/p7.mp4" },
      { title: "Wedding Day",             place: "", poster: "/media/p8.jpg", preview: "/media/p8-teaser.mp4", video: "/media/full/p8.mp4" }
    ],
    reviews: []         // [{ author:"", text:"" }] — только реальные
  },


  /* ---------- ПАКЕТЫ ----------
     Состав взят из прошлых обсуждений — проверьте актуальность перед публикацией.
     price: null = «Стоимость по запросу»; число = цена в рублях. */
  packages: [
    { name: "LIGHT",   items: ["1 оператор", "Почасовая съёмка", "Минимум 3 часа"], price: null },
    { name: "CLASSIC", items: ["2 камеры", "Съёмка в 4K", "Reels", "Клип 2,5–3 минуты", "Свадебный фильм"], price: null },
    { name: "PREMIUM", items: ["3 камеры", "Reels", "SDE — монтаж ролика в день свадьбы", "Клип 2,5–3 минуты", "Фильм 2–3 часа"], price: null }
  ],

  /* Дополнительные услуги: стоимость обсуждается индивидуально (на сайте — «По запросу») */
  services: [
    { id: "reels", name: "Reels Maker",     price: null, note: "Вертикальный ролик для соцсетей" },
    { id: "sde",   name: "SDE",             price: null, note: "Монтаж ролика в день свадьбы" },
    { id: "drone", name: "Дрон",            price: null, note: "Аэросъёмка" },
    { id: "crane", name: "Кран",            price: null, note: "" },
    { id: "love",  name: "Love Story",      price: null, note: "" },
    { id: "live",  name: "Трансляция",      price: null, note: "" },
    { id: "book",  name: "Фотокнига",       price: null, note: "" },
    { id: "film",  name: "Плёнка",          price: null, note: "" },
    { id: "flip",  name: "«Перевёртыш»",    price: null, note: "Содержание услуги уточняется" },
    { id: "hot",   name: "Горячий монтаж",  price: null, note: "Отличие от SDE уточняется" }
  ],

  /* ---------- ОПЕРАТОР ПЕРСОНАЛЬНЫХ ДАННЫХ (для политики конфиденциальности) ---------- */
  legal: {
    operator: "Саакян Герасим Артурович, физическое лицо",
    inn: "",           // ИНН — необязательно, можно оставить пустым
    address: "",       // адрес — необязательно (физлицу публиковать домашний адрес не нужно)
    email: "",         // email для обращений по персональным данным
    updated: "25.12.2026"
  },

  deliveryNote: "4 месяца",
  showSetupBanner: true         // true = жёлтая плашка «Предпросмотр»; перед публикацией поставьте false
};
