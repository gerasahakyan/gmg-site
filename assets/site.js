/* Общие анимации и поведение всех страниц. Работает и без GSAP (тогда всё просто видно). */
(function () {
  var G = window.GMG, cfg = G.cfg, m = cfg.media || {}, c = cfg.contacts || {};
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var wide = function () { return matchMedia("(min-width:861px)").matches; };

  /* ---------- контент из config.js (работает без GSAP) ---------- */
  function build() {
    var hm = $("#heroMedia");
    if (hm && m.heroVideo) {
      var v = document.createElement("video"); v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.preload = "metadata";
      if (m.heroPoster) v.poster = m.heroPoster; v.src = m.heroVideo;
      var low = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
      hm.appendChild(v); hm.parentNode.classList.add("has-video"); if (low) { v.autoplay = false; v.pause(); }
      if (window.GMG_GL) window.GMG_GL.stop();
    }
    function reel(w, i) {
      var d = document.createElement("div"); d.className = "reel reveal";
      if (w && (w.video || w.poster || w.preview)) {
        d.tabIndex = 0; d.setAttribute("role", "button"); d.setAttribute("aria-label", "Смотреть: " + (w.title || "работа"));
        if (w.poster) { var im = document.createElement("img"); im.src = w.poster; im.loading = "lazy"; im.alt = w.title || ""; d.appendChild(im); }
        var pv = null;
        if (w.preview) {
          pv = document.createElement("video"); pv.src = w.preview; pv.muted = true; pv.loop = true; pv.playsInline = true; pv.preload = "none"; pv.setAttribute("aria-hidden", "true"); d.appendChild(pv);
          var on = function () { pv.play().catch(function () {}); d.classList.add("live"); }, off = function () { pv.pause(); d.classList.remove("live"); };
          if (fine) { d.addEventListener("pointerenter", on); d.addEventListener("pointerleave", off); }
          else if ("IntersectionObserver" in window && !reduce) new IntersectionObserver(function (en) { en[0].isIntersecting ? on() : off(); }, { threshold: .65 }).observe(d);
        }
        var play = document.createElement("span"); play.className = "play"; play.setAttribute("aria-hidden", "true"); play.innerHTML = "<i></i>"; d.appendChild(play);
        var cp = document.createElement("div"); cp.className = "cap"; var a1 = document.createElement("span"); a1.textContent = w.title || ""; var b1 = document.createElement("span"); b1.textContent = w.place || "Смотреть"; cp.appendChild(a1); cp.appendChild(b1); d.appendChild(cp);
        var open = function () { lightbox(w); };
        d.addEventListener("click", open); d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
      } else {
        d.innerHTML = '<div class="shade" style="--a:' + (i * 70) + 'deg"></div><div class="mid">Здесь появится ваша работа</div><div class="cap"><span>Genius Media Group</span><span>Скоро</span></div>';
      }
      return d;
    }
    function lightbox(w) {
      var box = document.createElement("div"); box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", w.title || "Видео");
      var v = document.createElement("video"); v.src = w.video || w.preview; v.controls = true; v.autoplay = true; v.playsInline = true; if (w.poster) v.poster = w.poster; if (!w.video) v.loop = true;
      var x = document.createElement("button"); x.type = "button"; x.className = "lb-x"; x.setAttribute("aria-label", "Закрыть"); x.textContent = "×";
      var t = document.createElement("div"); t.className = "lb-t"; t.textContent = w.title || "";
      var close = function () { v.pause(); box.remove(); document.body.classList.remove("lb-open"); document.removeEventListener("keydown", key); };
      var key = function (e) { if (e.key === "Escape") close(); };
      x.addEventListener("click", close); box.addEventListener("click", function (e) { if (e.target === box) close(); }); document.addEventListener("keydown", key);
      box.appendChild(x); box.appendChild(v); box.appendChild(t); document.body.appendChild(box); document.body.classList.add("lb-open"); x.focus();
      G.goal("portfolio_play", { title: w.title || "" });
    }
    var pg = $("#portfolio-grid");
    if (pg) { var list = (m.portfolio && m.portfolio.length) ? m.portfolio : [null, null, null, null]; list.forEach(function (w, i) { pg.appendChild(reel(w, i)); }); }
    var ps = $("#portfolio-strip");
    if (ps) { var l2 = (m.portfolio && m.portfolio.length) ? m.portfolio : [null, null, null, null]; l2.forEach(function (w, i) { ps.appendChild(reel(w, i)); }); }
    var pn = $("#portfolio-note"); if (pn && !(m.portfolio && m.portfolio.length)) pn.textContent = "Работы будут добавлены после передачи материалов.";

    var rg = $("#reviews-grid");
    if (rg) {
      var addQ = function (r) { var d = document.createElement("div"); d.className = "q reveal in"; var p = document.createElement("p"); p.textContent = r.text; var b = document.createElement("b"); b.textContent = r.author || ""; d.appendChild(p); d.appendChild(b); rg.appendChild(d); };
      var empty = function () { rg.innerHTML = ""; var d = document.createElement("div"); d.className = "q reveal in"; d.innerHTML = "<p>Здесь появятся отзывы пар. Мы публикуем только настоящие отзывы после проверки.</p>"; rg.appendChild(d); };
      if (m.reviews && m.reviews.length) m.reviews.forEach(addQ);
      fetch("/api/reviews", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (j && j.reviews && j.reviews.length) { rg.innerHTML = ""; j.reviews.forEach(addQ); }
        else if (!(m.reviews && m.reviews.length)) empty();
      }).catch(function () { if (!(m.reviews && m.reviews.length)) empty(); });
    }
    var rf = $("#review-form");
    if (rf) {
      var t0 = Date.now(), msg = $("#rfMsg"), btn = $("#rfBtn");
      var say = function (t, ok) { msg.textContent = t; msg.className = "rf-msg " + (ok ? "ok" : "err"); };
      rf.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = $("#rfName").value.trim(), text = $("#rfText").value.trim();
        if (name.length < 2) return say("Укажите ваше имя.");
        if (text.length < 20) return say("Отзыв слишком короткий: напишите хотя бы пару предложений.");
        if (!$("#rfConsent").checked) return say("Поставьте галочку согласия.");
        btn.disabled = true; say("Отправляем…", true);
        fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: name, text: text, consent: true, website: $("#rfWeb").value, elapsed: Date.now() - t0 }) })
          .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, j: j }; }); })
          .then(function (res) {
            if (res.ok && res.j.ok) { rf.reset(); say("Спасибо! Отзыв отправлен и появится на сайте после проверки.", true); G.goal && G.goal("review_submit"); }
            else { say(res.j.message || "Не удалось отправить. Попробуйте позже или напишите нам в мессенджер."); btn.disabled = false; }
          })
          .catch(function () { say("Не удалось отправить. Попробуйте позже или напишите нам в мессенджер."); btn.disabled = false; });
      });
    }
    var a = cfg.author || {};
    function authorFill(el) { el.textContent = a.name || ""; var s = document.createElement("small"); s.textContent = (a.role || "") + (a.handle ? " · " + a.handle : ""); el.appendChild(s); }
    var au = $("#author"); if (au) authorFill(au);
    var ai = $("#author-inline"); if (ai) ai.textContent = (a.name || "") + (a.handle ? ", " + a.handle : "");
    var pp = $("#portrait"); if (pp && m.team) { var im = document.createElement("img"); im.src = m.team; im.alt = a.name || ""; pp.appendChild(im); var ph = $("#portrait-ph"); if (ph) ph.remove(); }
    var tg = $("#team-gallery");
    if (tg) { var gl = m.teamGallery || []; if (!gl.length) { var sec = $("#team-gallery-sec"); if (sec) sec.hidden = true; }
      gl.forEach(function (src) { var f = document.createElement("figure"); f.className = "reveal"; var im = document.createElement("img"); im.src = src; im.loading = "lazy"; im.alt = (a.name || "Genius Media Group") + " за работой"; f.appendChild(im); tg.appendChild(f); }); }
    var dv = $("#deliv-row"); if (dv && cfg.deliveryNote) { dv.hidden = false; $("#deliv-val").textContent = cfg.deliveryNote; }

    var se = $("#svc-extra");
    if (se) (cfg.services || []).forEach(function (s) {
      var pr = typeof s.price === "number" ? s.price.toLocaleString("ru-RU") + " ₽" : (s.price && s.price.from ? "от " + s.price.from.toLocaleString("ru-RU") + " ₽" : "По запросу");
      var d = document.createElement("div"); var n = document.createElement("span"); n.textContent = s.name; var sm = document.createElement("small"); sm.textContent = pr; d.appendChild(n); d.appendChild(sm); se.appendChild(d);
    });

    var pk = $("#packages-grid");
    if (pk) (cfg.packages || []).forEach(function (p) {
      var d = document.createElement("div"); d.className = "pk reveal";
      var h = document.createElement("h3"); h.textContent = p.name; d.appendChild(h);
      var ul = document.createElement("ul"); (p.items || []).forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); }); d.appendChild(ul);
      var pr = document.createElement("div"); pr.className = "pr"; pr.textContent = typeof p.price === "number" ? p.price.toLocaleString("ru-RU") + " ₽" : "Стоимость по запросу"; d.appendChild(pr);
      var ch = G.channels("Здравствуйте! Интересует пакет " + p.name + ".", "Пакет " + p.name).filter(function (x) { return x.ok; })[0];
      var a = document.createElement(ch ? "a" : "span"); a.className = "btn btn-solid" + (ch ? "" : " is-off"); a.textContent = "Уточнить стоимость";
      if (ch) { a.href = ch.href; a.target = "_blank"; a.rel = "noopener"; a.addEventListener("click", function () { G.goal("contact_click", { channel: ch.key, source: "package", package: p.name }); }); }
      d.appendChild(a); pk.appendChild(d);
    });

    var cl = $("#contact-list");
    if (cl) {
      [["WhatsApp", c.whatsapp, c.whatsapp ? "https://wa.me/" + c.whatsapp.replace(/\D/g, "") : "", c.whatsapp ? "+" + c.whatsapp.replace(/\D/g, "") : ""],
       ["Telegram", c.telegram, c.telegram ? "https://t.me/" + c.telegram.replace(/^@/, "") : "", c.telegram ? "@" + c.telegram.replace(/^@/, "") : ""],
       ["Email", c.email, c.email ? "mailto:" + c.email : "", c.email || ""],
       ["Instagram", c.instagram, c.instagram ? "https://instagram.com/" + c.instagram : "", c.instagram ? "@" + c.instagram : ""],
       ["Instagram — Гера Саакян", c.instagramAuthor, c.instagramAuthor ? "https://instagram.com/" + c.instagramAuthor : "", c.instagramAuthor ? "@" + c.instagramAuthor : ""]].forEach(function (x) {
        var el = document.createElement(x[2] ? "a" : "div"); if (x[2]) { el.href = x[2]; el.target = "_blank"; el.rel = "noopener"; el.setAttribute("data-contact", x[0].toLowerCase()); }
        var l = document.createElement("span"); l.textContent = x[0]; var r = document.createElement("small"); r.textContent = x[3] || "скоро"; el.appendChild(l); el.appendChild(r); cl.appendChild(el);
      });
    }

    $$("[data-channels]").forEach(function (box) {
      var src = box.getAttribute("data-channels"), intro = box.getAttribute("data-intro") || "Здравствуйте! Хочу обсудить свадебную съёмку.";
      function text() {
        var d = $("#cdDate"), ct = $("#cdCity"), t = intro;
        if (d && d.value) t += "\nДата: " + d.value; if (ct && ct.value.trim()) t += "\nГород: " + ct.value.trim(); return t;
      }
      G.renderChannels(box, text, function () { return { source: src, has_date: !!($("#cdDate") && $("#cdDate").value) }; }, box.getAttribute("data-subject") || "Свадебная съёмка");
    });
    $$("[data-cta]").forEach(function (el) { el.addEventListener("click", function () { G.goal("cta_click", { cta: el.getAttribute("data-cta") }); }); });
  }

  /* ---------- реквизиты оператора и уведомление о cookie ---------- */
  function legal() {
    var L = cfg.legal || {};
    $$("[data-legal-opt]").forEach(function (w) { if (!L[w.getAttribute("data-legal-opt")]) w.hidden = true; });
    $$("[data-legal]").forEach(function (el) { var k = el.getAttribute("data-legal"), v = L[k] || (k === "email" ? c.email : ""); if (v) el.textContent = v; else if (el.closest("[hidden]")) { } else { el.textContent = "[будет указано]"; el.classList.add("empty"); } });
    var seen = false; try { seen = localStorage.getItem("gmg_cookie") === "1"; } catch (e) {}
    if (seen || location.pathname.indexOf("privacy") > -1) return;
    var d = document.createElement("div"); d.className = "cookie"; d.setAttribute("role", "region"); d.setAttribute("aria-label", "Уведомление о cookie");
    d.innerHTML = '<span>Сайт использует cookie и Яндекс Метрику, чтобы работать лучше. <a href="/privacy.html">Подробнее</a></span>';
    var b = document.createElement("button"); b.className = "btn btn-solid"; b.type = "button"; b.textContent = "Понятно";
    b.addEventListener("click", function () { try { localStorage.setItem("gmg_cookie", "1"); } catch (e) {} d.remove(); });
    d.appendChild(b); document.body.appendChild(d);
  }

  /* ---------- видео: экономия батареи и трафика ---------- */
  function videos() {
    var low = navigator.connection && (navigator.connection.saveData || /2g/.test(navigator.connection.effectiveType || ""));
    $$("video[autoplay]").forEach(function (v) {
      v.muted = true;
      if (reduce || low) { v.removeAttribute("autoplay"); v.pause(); return; }
      if (v.classList.contains("bgv") && window.GMG_GL) v.addEventListener("playing", function () { window.GMG_GL.stop(); }, { once: true });
      if ("IntersectionObserver" in window) { new IntersectionObserver(function (en) { en[0].isIntersecting ? v.play().catch(function () {}) : v.pause(); }, { threshold: .15 }).observe(v); }
    });
  }

  /* ---------- меню ---------- */
  function menu() {
    var nav = $("#nav"), bg = $("#burger");
    var bn = $(".setup-banner");
    var onS = function () { nav.classList.toggle("solid", scrollY > 40); nav.style.top = bn ? Math.max(0, bn.offsetHeight - scrollY) + "px" : ""; }; onS(); addEventListener("scroll", onS, { passive: true });
    bg.addEventListener("click", function () { var o = document.documentElement.classList.toggle("nav-open"); nav.classList.toggle("nav-open", o); document.body.classList.toggle("nav-open", o); bg.setAttribute("aria-expanded", o); });
    $$("#drawer a").forEach(function (a) { a.addEventListener("click", function () { nav.classList.remove("nav-open"); document.body.classList.remove("nav-open"); document.documentElement.classList.remove("nav-open"); }); });
  }

  /* ---------- «таймкод» ---------- */
  function timecode() {
    var els = $$("#tc,#tc2"); if (!els.length) return; var t0 = performance.now();
    function p(n, l) { return ("0" + n).slice(-(l || 2)); }
    setInterval(function () { var s = (performance.now() - t0) / 1000, f = Math.floor((s % 1) * 24); var str = p(Math.floor(s / 3600)) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(Math.floor(s) % 60) + ":" + p(f); els.forEach(function (e) { e.textContent = str; }); }, 42);
  }

  /* ---------- перетаскивание ленты ---------- */
  function drag() {
    $$(".strip").forEach(function (el) {
      var down = false, x0 = 0, s0 = 0;
      el.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") return; down = true; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = "none"; });
      addEventListener("pointermove", function (e) { if (down) el.scrollLeft = s0 - (e.clientX - x0); });
      addEventListener("pointerup", function () { if (down) { down = false; el.style.scrollSnapType = ""; } });
    });
  }

  /* ---------- анимации GSAP ---------- */
  function animate() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST || reduce) { var cu = $(".curtain"); if (cu) cu.style.display = "none"; return; }
    gsap.registerPlugin(ST); document.documentElement.classList.add("gs");

    /* занавес: интро при первом заходе, быстрый переход между страницами */
    var cur = $(".curtain"), seen = false; try { seen = sessionStorage.getItem("gmg_seen") === "1"; sessionStorage.setItem("gmg_seen", "1"); } catch (e) {}
    var letters = $$("#mark span");
    function intro() {
      var tl = gsap.timeline({ onComplete: function () { cur.style.visibility = "hidden"; } });
      if (!seen) {
        tl.from(letters, { yPercent: 120, opacity: 0, duration: .8, ease: "power4.out", stagger: .12 })
          .to(cur, { yPercent: -100, duration: .9, ease: "power4.inOut" }, "+=.25");
      } else { gsap.set(letters, { opacity: 0 }); tl.to(cur, { yPercent: -100, duration: .6, ease: "power3.inOut" }); }
      tl.add(heroIn, seen ? "-=.25" : "-=.45");
    }
    function heroIn() {
      var ln = $$(".h1 .ln > span"); gsap.from(ln, { yPercent: 115, duration: 1.2, ease: "power4.out", stagger: .12 });
      gsap.from("[data-hero]", { y: 30, opacity: 0, duration: 1, ease: "power3.out", stagger: .1, delay: .35 });
    }
    gsap.set(cur, { yPercent: 0 }); cur.style.visibility = "visible"; intro();

    /* переходы между страницами */
    document.addEventListener("click", function (e) {
      var a = e.target.closest("a"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var h = a.getAttribute("href"); if (!h || a.target || /^(mailto:|tel:|#|https?:)/.test(h) || a.hasAttribute("download")) return;
      var u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); cur.style.visibility = "visible"; cur.classList.add("go");
      gsap.fromTo(cur, { yPercent: 100 }, { yPercent: 0, duration: .55, ease: "power3.inOut", onComplete: function () { location.href = a.href; } });
      setTimeout(function () { location.href = a.href; }, 1500);
    });
    addEventListener("pageshow", function (e) { if (e.persisted) { cur.classList.remove("go"); gsap.set(cur, { yPercent: -100 }); cur.style.visibility = "hidden"; } });

    /* появление блоков */
    $$(".reveal").forEach(function (el) {
      gsap.from(el, { y: 56, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
    });
    ST.config({ ignoreMobileResize: true });

    /* hero: параллакс и диафрагма */
    var hero = $(".hero");
    if (hero) {
      gsap.to(".hero .wrap", { yPercent: -14, opacity: .0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom 20%", scrub: true } });
      gsap.to(".hero-media", { scale: 1.18, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      if ($("#aperture")) gsap.to("#aperture", { rotation: 120, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    }

    /* бегущая строка, скорость от прокрутки */
    var mq = $("#marquee");
    if (mq) {
      var tw = gsap.to(mq, { xPercent: -25, duration: 28, ease: "none", repeat: -1 });
      ST.create({ trigger: ".marquee", start: "top bottom", end: "bottom top", onUpdate: function (s) { var v = Math.min(5, Math.abs(s.getVelocity()) / 400); gsap.to(tw, { timeScale: 1 + v, duration: .3, overwrite: true }); gsap.to(tw, { timeScale: 1, duration: 1.2, delay: .3, overwrite: "auto" }); } });
    }

    /* манифест: слова загораются при прокрутке */
    var mf = $("#manifest");
    if (mf) {
      var words = mf.textContent.trim().split(/\s+/); mf.setAttribute("aria-label", mf.textContent.trim()); mf.innerHTML = "";
      words.forEach(function (w) { var s = document.createElement("span"); s.className = "w"; s.setAttribute("aria-hidden", "true"); s.textContent = w; mf.appendChild(s); });
      gsap.to("#manifest .w", { opacity: 1, stagger: .12, ease: "none", scrollTrigger: { trigger: mf, start: "top 80%", end: "bottom 45%", scrub: true } });
    }

    /* услуги: горизонтальная прокрутка с закреплением (десктоп) */
    var tr = $("#hTrack"), pin = $("#svcPin");
    if (tr && pin) {
      ScrollTrigger.matchMedia({
        "(min-width: 861px)": function () {
          var dist = function () { return Math.max(0, tr.scrollWidth - innerWidth + 120); };
          gsap.to(tr, { x: function () { return -dist(); }, ease: "none", scrollTrigger: { trigger: pin, start: "top top", end: function () { return "+=" + dist(); }, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1, onUpdate: function (s) { gsap.set("#prog i", { width: (s.progress * 100) + "%" }); } } });
        },
        "(max-width: 860px)": function () { $$(".sp").forEach(function (p) { gsap.from(p, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 88%", once: true } }); }); }
      });
    }

    /* мобильная кнопка */
    var mc = $("#mcta");
    if (mc) ST.create({ start: 500, onUpdate: function (s) { mc.classList.toggle("show", s.scroll() > 500 && !document.body.classList.contains("nav-open")); } });

    /* курсор-свет и магнитные кнопки (только мышь) */
    if (fine) {
      var gl = $("#glow"); if (gl) { var qx = gsap.quickTo(gl, "x", { duration: .6, ease: "power3" }), qy = gsap.quickTo(gl, "y", { duration: .6, ease: "power3" }); addEventListener("pointermove", function (e) { gl.style.opacity = 1; qx(e.clientX); qy(e.clientY); }, { passive: true }); }
      $$(".magnet").forEach(function (b) {
        b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .4 }); });
        b.addEventListener("pointerleave", function () { gsap.to(b, { x: 0, y: 0, duration: .6, ease: "elastic.out(1,.5)" }); });
      });
    }
    addEventListener("load", function () { ST.refresh(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    build(); legal(); videos(); menu(); timecode(); drag();
    animate();
  });
})();
