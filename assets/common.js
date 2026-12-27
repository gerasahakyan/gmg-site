(function () {
  var cfg = window.GMG_CONFIG || {};
  var G = (window.GMG = { cfg: cfg, log: [] });

  /* ---- Яндекс Метрика: карта кликов, Вебвизор, trackLinks ---- */
  var id = cfg.metrika && cfg.metrika.id;
  if (id) {
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
    window.ym(id, "init", { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  }
  /* Единственная точка отправки событий. Персональные данные сюда не передаются. */
  G.goal = function (name, params) {
    params = params || {};
    G.log.push({ name: name, params: params });
    if (id && window.ym) { window.ym(id, "reachGoal", name, params); }
    else if (window.console) { console.debug("[GMG analytics: счётчик не задан]", name, params); }
  };

  /* ---- Каналы связи ---- */
  G.channels = function (text, subject) {
    var c = cfg.contacts || {}, t = encodeURIComponent(text);
    return [
      { key: "whatsapp", label: "WhatsApp", ok: !!c.whatsapp, href: c.whatsapp ? "https://wa.me/" + c.whatsapp.replace(/\D/g, "") + "?text=" + t : "" },
      { key: "telegram", label: "Telegram", ok: !!c.telegram, href: c.telegram ? "https://t.me/" + c.telegram.replace(/^@/, "") + "?text=" + t : "" },
      { key: "email",    label: "Email",    ok: !!c.email,    href: c.email ? "mailto:" + c.email + "?subject=" + encodeURIComponent(subject || "Заявка GMG") + "&body=" + t : "" }
    ];
  };
  G.renderChannels = function (box, getText, getParams, subject) {
    box.innerHTML = "";
    G.channels("", subject).forEach(function (ch) {
      var a = document.createElement("a");
      a.className = "btn " + (ch.key === "whatsapp" ? "btn-solid" : "btn-ghost");
      a.textContent = ch.label;
      if (!ch.ok) { a.className += " is-off"; a.setAttribute("aria-disabled", "true"); a.title = "Контакт ещё не указан в config.js"; a.href = "#"; a.addEventListener("click", function (e) { e.preventDefault(); }); }
      else {
        a.target = "_blank"; a.rel = "noopener";
        a.addEventListener("click", function () {
          var real = G.channels(getText(), subject).filter(function (x) { return x.key === ch.key; })[0];
          a.href = real.href;
          var p = getParams ? getParams() : {}; p.channel = ch.key;
          G.goal("contact_click", p);
        });
        a.href = ch.href || "#";
        a.addEventListener("mousedown", function () { a.href = G.channels(getText(), subject).filter(function (x) { return x.key === ch.key; })[0].href; });
        a.addEventListener("touchstart", function () { a.href = G.channels(getText(), subject).filter(function (x) { return x.key === ch.key; })[0].href; }, { passive: true });
      }
      box.appendChild(a);
    });
  };

  /* ---- Плашка предпросмотра ---- */
  document.addEventListener("DOMContentLoaded", function () {
    var c = cfg.contacts || {}, miss = [];
    if (!c.whatsapp) miss.push("WhatsApp");
    if (!c.telegram) miss.push("Telegram");
    if (!c.email) miss.push("email");
    if (!id) miss.push("счётчик Метрики");
    if (cfg.showSetupBanner && miss.length) {
      var b = document.createElement("div");
      b.className = "setup-banner";
      b.textContent = "Предпросмотр. Не заполнено в config.js: " + miss.join(", ") + ".";
      document.body.insertBefore(b, document.body.firstChild);
    }
    document.querySelectorAll("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });
    var ig = document.querySelector("[data-instagram]");
    if (ig && c.instagram) { ig.href = "https://instagram.com/" + c.instagram; ig.textContent = "@" + c.instagram; }
  });

})();
