#!/usr/bin/env python3
"""Сборка страниц сайта: python3 build.py  → создаёт *.html в корне из общих шапки/подвала."""
import re, pathlib
ROOT = pathlib.Path(__file__).parent
SITE = "https://genius-media.ru"
NAV = [("uslugi.html","Услуги"),("portfolio.html","Портфолио"),("komanda.html","Команда"),
       ("proverit-datu.html","Проверить дату"),("otzyvy.html","Отзывы"),("kontakty.html","Контакты")]
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,400;1,500&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">'

def head(title, desc, path, extra_scripts=""):
    return f'''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#04140e">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="{SITE}/{path}">
<meta property="og:image" content="{SITE}/assets/og.jpg">
<link rel="canonical" href="{SITE}/{path if path != 'index.html' else ''}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
{FONTS}
<link rel="stylesheet" href="/assets/style.css">
<script>document.documentElement.classList.add('js');setTimeout(function(){{var c=document.querySelector('.curtain');if(c)c.style.visibility='hidden'}},4500)</script>
<script src="/config.js"></script>
<script src="/assets/common.js" defer></script>
<script src="/assets/vendor/gsap.min.js" defer></script>
<script src="/assets/vendor/ScrollTrigger.min.js" defer></script>
<script src="/assets/hero-gl.js" defer></script>
{extra_scripts}<script src="/assets/site.js" defer></script>
</head>
'''

def nav(current):
    def cur(h):
        return ' aria-current="page"' if h == current else ""
    links = "".join('<li><a href="/%s"%s>%s</a></li>' % (h, cur(h), t) for h,t in NAV)
    drawer = "".join('<a href="/%s"%s>%s</a>' % (h, cur(h), t) for h,t in NAV)
    return f'''<div class="curtain" aria-hidden="true"><div class="mark" id="mark"><span>G</span><span>M</span><span>G</span></div></div>
<header class="nav" id="nav">
  <a class="logo" href="/" aria-label="Genius Media Group — на главную">G<b>M</b>G</a>
  <ul class="menu">{links}</ul>
  <a class="cta" href="/proverit-datu.html" data-cta="nav_date">Проверить дату</a>
  <button class="burger" id="burger" aria-label="Меню" aria-expanded="false"><i></i><i></i></button>
</header>
<nav class="drawer" id="drawer" aria-label="Меню">{drawer}<a class="btn btn-solid" href="/proverit-datu.html" data-cta="drawer_date">Проверить дату</a></nav>
<div class="glow" id="glow"></div>
'''

def footer():
    cols = "".join(f'<li><a href="/{h}">{t}</a></li>' for h,t in NAV)
    return f'''<footer><div class="wrap">
  <div><a class="logo" href="/">G<b>M</b>G</a><p class="note" style="margin-top:12px;max-width:34ch">Genius Media Group — премиальная кинематографичная свадебная видеосъёмка. Москва и Московская область, Армения, Европа.</p></div>
  <div><h4>Разделы</h4><ul>{cols}</ul></div>
  <div><h4>Связь</h4><ul><li><a data-instagram href="#">@genius_mediagroup</a></li><li><a href="/kontakty.html">WhatsApp · Telegram · email</a></li></ul></div>
  <div class="copy"><span>© <span data-year></span> Genius Media Group</span><span><a href="/privacy.html">Политика конфиденциальности</a></span><span>genius-media.ru</span></div>
</div></footer>
<a class="m-cta" id="mcta" href="/proverit-datu.html" data-cta="mobile_sticky"><span class="btn btn-solid">Проверить дату <span class="arr">→</span></span></a>
'''

def lines(*ls):
    return "".join(f'<span class="ln"><span>{l}</span></span>' for l in ls)

def page_hero(eyebrow, h1_lines, lead, gl_scale="0.34", video=None):
    vid = ('<video class="bgv" src="/media/%s-teaser.mp4" poster="/media/%s.jpg" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>' % (video, video)) if video else ""
    cls = "hero page-hero" + (" has-video" if video else "")
    return f'''<section class="{cls}">
  <div class="hero-media"><canvas id="gl" class="gl" data-scale="{gl_scale}"></canvas>{vid}</div>
  <div class="wrap"><div class="eyebrow" data-hero>{eyebrow}</div>
  <h1 class="h1">{lines(*h1_lines)}</h1>
  <p class="lead" data-hero>{lead}</p></div>
</section>'''

def cta_band(title="Давайте обсудим вашу съёмку", lead="Проверьте дату или напишите нам — ответим в мессенджере.", date=True, contact=True):
    btns = ""
    if date: btns += '<a class="btn btn-solid magnet" href="/proverit-datu.html" data-cta="band_date">Проверить дату <span class="arr">→</span></a>'
    if contact: btns += '<a class="btn btn-ghost magnet" href="/kontakty.html" data-cta="band_contact">Написать нам</a>'
    return f'''<section class="big-cta"><div class="wrap">
  <div class="eyebrow reveal" style="justify-content:center">Связаться</div>
  <h2 class="reveal">{title}</h2>
  <p class="lead reveal">{lead}</p>
  <div class="row reveal" style="margin-top:34px">{btns}</div>
</div></section>'''

def write(name, title, desc, body, current=None, extra=""):
    html = head(title, desc, name, extra) + f'<body>\n{nav(current)}<main>\n{body}\n</main>\n{footer()}</body>\n</html>\n'
    (ROOT/name).write_text(html, encoding="utf-8")

import math
def _aperture():
    p = []
    for a in range(0, 360, 60):
        p.append('<path d="M0 -62 L55 -30" transform="rotate(%d)"/>' % a)
        p.append('<path d="M0 -62 L%.1f %.1f" transform="rotate(%d)"/>' % (96*math.sin(math.radians(60)), -96*math.cos(math.radians(60)), a))
    return ('<svg class="aperture" id="aperture" viewBox="-100 -100 200 200" aria-hidden="true" fill="none" stroke="#d6bb85" stroke-width=".6">'
            '<circle r="96"/><circle r="62"/><g id="blades">' + "".join(p) + '</g></svg>')
APERTURE = _aperture()
# ------------------------------------------------------------------ главная
home = f'''<section class="hero" id="top">
  <div class="hero-media" id="heroMedia"><canvas id="gl" class="gl"></canvas></div>
  <div class="wrap">
    <h1 class="h1">{lines("Ваш день —","<em>как кино</em>")}</h1>
    <div class="row" data-hero>
      <a class="btn btn-solid magnet" href="/proverit-datu.html" data-cta="hero_date">Проверить дату <span class="arr">→</span></a>
      <a class="btn btn-ghost magnet" href="/kontakty.html" data-cta="hero_contact">Написать нам</a>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true"><div class="m" id="marquee">{"".join("<span>Многокамерная съёмка</span><span>Авторский цвет</span><span>Reels Maker</span><span>SDE</span>" for _ in range(4))}</div></div>

<section class="manifest"><div class="wrap">
  <div class="eyebrow reveal">Подход</div>
  <p id="manifest" style="margin-top:26px">Мы снимаем свадьбы как кино: несколько камер, авторский цвет и монтаж, который начинается ещё в день торжества.</p>
</div></section>

<section style="padding-top:0"><div class="wrap">
  <div class="eyebrow reveal">Разделы</div>
  <h2 class="reveal">Всё о съёмке</h2>
  <div class="tiles">
    <a class="tile reveal" href="/uslugi.html"><span class="k">Услуги</span><div><h3>Съёмка под ваш день</h3><p>Многокамерная съёмка, авторский цвет, Reels Maker, SDE.</p><div class="go">Смотреть →</div></div></a>
    <a class="tile reveal" href="/portfolio.html"><span class="k">Портфолио</span><div><h3>Работы</h3><p>Свадебные фильмы и ролики.</p><div class="go">Смотреть →</div></div></a>
    <a class="tile reveal" href="/komanda.html"><span class="k">Команда</span><div><h3>Кто снимает</h3><p>Автор и руководитель — Гера Саакян.</p><div class="go">Познакомиться →</div></div></a>
    <a class="tile reveal" href="/proverit-datu.html"><span class="k">Дата</span><div><h3>Проверить дату</h3><p>Узнайте, свободен ли ваш день.</p><div class="go">Проверить →</div></div></a>
  </div>
</div></section>

<section class="band" style="padding-bottom:clamp(60px,8vw,110px)"><div class="wrap">
  <div class="eyebrow reveal">Портфолио</div>
  <h2 class="reveal">Свежие работы</h2>
</div>
<div class="strip" id="portfolio-strip"></div>
<div class="wrap"><div class="row reveal" style="margin-top:30px"><a class="btn btn-ghost magnet" href="/portfolio.html" data-cta="home_portfolio">Все работы <span class="arr">→</span></a></div></div></section>

{cta_band(date=True)}

<section><div class="wrap">
  <div class="eyebrow reveal">Как это работает</div>
  <h2 class="reveal">Три шага</h2>
  <div class="steps">
    <div class="reveal"><h3>Проверьте дату</h3><p>Укажите дату и город — мы подтвердим, свободен ли день.</p></div>
    <div class="reveal"><h3>Напишите нам</h3><p>В WhatsApp, Telegram или на email — как вам удобнее.</p></div>
    <div class="reveal"><h3>Обсудим детали</h3><p>Состав съёмки и стоимость согласуем под ваш день.</p></div>
  </div>
</div></section>
'''
write("index.html","Genius Media Group — премиальная свадебная видеосъёмка",
      "Кинематографичная свадебная видеосъёмка: авторский цвет, многокамерная съёмка, Reels Maker, SDE. Москва и область, Армения, Европа.", home, "index.html")

# ------------------------------------------------------------------ услуги
def panel(art, title, text, chips):
    return f'<div class="sp"><div class="art">{art}</div><div class="txt"><h3>{title}</h3><p>{text}</p><div class="chips">{"".join(f"<i>{c}</i>" for c in chips)}</div></div></div>'
def av(n):
    return '<video class="av" src="/media/svc-%s.mp4" poster="/media/svc-%s.jpg" autoplay muted loop playsinline preload="metadata" aria-hidden="true"></video>' % (n, n)
art_cam = av("cam") + '<b class="lbl a">CAM A</b><b class="lbl b">CAM B</b><b class="lbl c">CAM C</b><span class="rec"><i></i>REC</span>'
art_col = av("color") + '<b class="lbl mid">ДО · ПОСЛЕ</b>'
art_reels = '<div class="phone">' + av("reels") + '<div class="stories"><i></i><i></i><i></i></div></div>'
art_sde = av("sde") + '<div class="tc" id="tc2">00:00:00:00</div><span class="rec"><i></i>SDE</span>'
uslugi = page_hero("Услуги", ["Съёмка под","<em>ваш день</em>"], "Многокамерная съёмка, авторский цвет, Reels Maker и SDE. Состав и стоимость обсуждаем под вашу свадьбу.", video="p2") + f'''
<section class="svc-sec" id="svc"><div class="svc-pin" id="svcPin">
  <div class="wrap"><div class="eyebrow">Основа</div></div>
  <div class="h-track" id="hTrack">
    {panel(art_cam,"Многокамерная съёмка","Несколько операторов одновременно — ни один важный момент не теряется.",["от 1 до 12 операторов"])}
    {panel(art_col,"Авторский цвет","Кинематографичная цветокоррекция — узнаваемый стиль GMG.",["Цвет","Кино"])}
    {panel(art_reels,"Reels Maker","Вертикальный ролик для соцсетей.",["9:16","Соцсети"])}
    {panel(art_sde,"SDE","Монтаж ролика в день свадьбы — гости увидят его на празднике.",["Same Day Edit"])}
  </div>
  <div class="prog" id="prog"><i></i></div>
</div></section>
<section id="packages"><div class="wrap">
  <div class="eyebrow reveal">Пакеты</div>
  <h2 class="reveal">Готовые варианты</h2>
  <p class="lead reveal">Выберите основу — состав можно изменить под ваш день и бюджет.</p>
  <div class="pk-grid" id="packages-grid"></div>
</div></section>
<section class="band"><div class="wrap">
  <div class="eyebrow reveal">Дополнительно</div>
  <h2 class="reveal">Дополнительные услуги</h2>
  <p class="lead reveal">Стоимость каждой услуги уточняется индивидуально.</p>
  <div class="contact-list reveal" id="svc-extra"></div>
  <p class="geo-line" style="margin-top:40px;font:italic 400 clamp(22px,3vw,34px) var(--serif);color:var(--gold-soft)">Москва и Московская область · Армения · Европа</p>
</div></section>
{cta_band()}'''
write("uslugi.html","Услуги — Genius Media Group","Многокамерная свадебная съёмка, авторский цвет, Reels Maker, SDE и дополнительные услуги. Москва, Армения, Европа.", uslugi, "uslugi.html")

# ------------------------------------------------------------------ портфолио
port = page_hero("Портфолио", ["Работы,","<em>которые говорят</em>"], "Свадебные фильмы, ролики и Reels Maker.", video="p7") + '''
<section><div class="wrap"><div class="pgrid" id="portfolio-grid"></div>
<p class="note reveal" style="margin-top:26px" id="portfolio-note"></p></div></section>''' + cta_band("Хотите так же?")
write("portfolio.html","Портфолио — Genius Media Group","Свадебные фильмы и ролики Genius Media Group.", port, "portfolio.html")

# ------------------------------------------------------------------ команда
team = page_hero("О команде", ["Genius","<em>Media Group</em>"], "Команда видеографов, снимающих свадьбы в премиальном кинематографичном стиле.", video="p6") + '''
<section><div class="wrap about">
  <div class="portrait reveal" id="portrait"><div class="shade"></div><span id="portrait-ph">Фото будет добавлено</span></div>
  <div>
    <div class="eyebrow reveal">Автор и руководитель</div>
    <div class="sign reveal" id="author"></div>
    <p class="lead reveal" style="margin-top:22px">Genius Media Group снимает свадьбы как кино: многокамерная съёмка, авторский цвет, Reels Maker и SDE.</p>
    <div class="facts reveal">
      <div><span>География</span><span>Москва и область · Армения · Европа</span></div>
      <div><span>Формат</span><span>Многокамерная съёмка</span></div>
      <div><span>Стиль</span><span>Авторский цвет</span></div>
      <div><span>Instagram</span><span><a data-instagram href="#">@genius_mediagroup</a></span></div>
      <div id="deliv-row" hidden><span>Срок готовности</span><span id="deliv-val"></span></div>
    </div>
  </div>
</div></section>
<section class="band" id="team-gallery-sec" style="padding-top:clamp(50px,7vw,90px)"><div class="wrap">
  <div class="eyebrow reveal">За камерой</div>
  <div class="gallery" id="team-gallery"></div>
</div></section>''' + cta_band("Расскажите о вашем дне")
write("komanda.html","О команде — Genius Media Group","Genius Media Group: автор и руководитель Гера Саакян, премиальная кинематографичная свадебная съёмка.", team, "komanda.html")

# ------------------------------------------------------------------ проверить дату
date = page_hero("Проверить дату", ["Свободна ли","<em>ваша дата?</em>"], "Укажите дату и город — мы подтвердим доступность в мессенджере.", video="p1") + '''
<section><div class="wrap" style="max-width:820px">
  <div class="fields reveal" style="margin-bottom:22px">
    <div><label for="cdDate">Дата свадьбы</label><input id="cdDate" class="ym-disable-keys" type="date"></div>
    <div><label for="cdCity">Город / страна</label><input id="cdCity" class="ym-disable-keys" type="text" placeholder="Например, Москва" autocomplete="off"></div>
  </div>
  <div class="row reveal" data-channels="check_date" data-subject="Проверка даты" data-intro="Здравствуйте! Хочу проверить дату свадьбы."></div>
  <p class="note reveal" style="margin-top:16px">Кнопка откроет чат с готовым сообщением. Это запрос, а не бронирование: дату подтверждает команда. Отправляя сообщение, вы соглашаетесь с <a href="/privacy.html" style="text-decoration:underline">политикой конфиденциальности</a>.</p>
  <div class="steps" style="margin-top:70px">
    <div class="reveal"><h3>Укажите дату</h3><p>И город, где пройдёт свадьба.</p></div>
    <div class="reveal"><h3>Отправьте запрос</h3><p>В WhatsApp, Telegram или на email.</p></div>
    <div class="reveal"><h3>Получите ответ</h3><p>Подтвердим, свободен ли ваш день.</p></div>
  </div>
</div></section>''' + cta_band("Или напишите нам сразу", date=False)
write("proverit-datu.html","Проверить дату — Genius Media Group","Проверьте, свободна ли дата вашей свадьбы для съёмки Genius Media Group.", date, "proverit-datu.html")

# ------------------------------------------------------------------ отзывы
rev = page_hero("Отзывы", ["Слова","<em>пар</em>"], "Только настоящие отзывы наших клиентов.", video="p4") + '''
<section><div class="wrap"><div class="rv" id="reviews-grid"></div></div></section>
<section class="band"><div class="wrap rf-wrap">
  <div class="eyebrow reveal">Поделитесь впечатлениями</div>
  <h2 class="reveal">Оставьте отзыв</h2>
  <p class="note reveal" style="margin-top:12px">Отзыв появится на сайте после проверки командой. Ссылки и контакты в тексте не публикуются.</p>
  <form id="review-form" class="reveal" novalidate autocomplete="off">
    <div class="fields">
      <div><label for="rfName">Ваше имя</label><input id="rfName" class="ym-disable-keys" name="name" type="text" maxlength="60" placeholder="Например, Анна и Иван" required></div>
      <div class="rf-hp" aria-hidden="true"><label for="rfWeb">Сайт</label><input id="rfWeb" name="website" type="text" tabindex="-1" autocomplete="off"></div>
      <div class="full"><label for="rfText">Ваш отзыв</label><textarea id="rfText" class="ym-disable-keys" name="text" rows="6" minlength="20" maxlength="1200" placeholder="Расскажите, как прошла съёмка и что вам запомнилось" required></textarea></div>
    </div>
    <label class="consent"><input id="rfConsent" type="checkbox" required><span>Я согласен(на) на обработку моего имени и текста отзыва и на его публикацию на сайте, согласно <a href="/privacy.html" target="_blank" rel="noopener">политике конфиденциальности</a>.</span></label>
    <div class="rf-msg" id="rfMsg" role="status" aria-live="polite"></div>
    <div class="row" style="margin-top:22px"><button class="btn btn-solid" type="submit" id="rfBtn">Отправить отзыв <span class="arr">→</span></button></div>
  </form>
</div></section>''' + cta_band("Станьте следующей историей")
write("otzyvy.html","Отзывы — Genius Media Group","Отзывы пар о свадебной съёмке Genius Media Group.", rev, "otzyvy.html")

# ------------------------------------------------------------------ контакты
cont = page_hero("Соцсети и контакты", ["Давайте обсудим","<em>ваш день</em>"], "Напишите нам — ответим в мессенджере.", video="p5") + '''
<section><div class="wrap">
  <div class="contact-list reveal" id="contact-list"></div>
  <div class="row reveal" style="margin-top:36px" data-channels="contacts" data-subject="Свадебная съёмка" data-intro="Здравствуйте! Хочу обсудить свадебную съёмку."></div>
  <p class="note reveal" style="margin-top:18px">Автор и руководитель: <span id="author-inline"></span></p>
</div></section>''' + cta_band("Или проверьте дату", contact=False)
write("kontakty.html","Контакты — Genius Media Group","WhatsApp, Telegram, email и Instagram Genius Media Group.", cont, "kontakty.html")

policy = open(ROOT/"src/privacy.html", encoding="utf-8").read()
priv = page_hero("Документ", ["Политика","<em>конфиденциальности</em>"], "Как сайт genius-media.ru обрабатывает персональные данные.") + '<section><div class="wrap legal">' + policy + '</div></section>'
write("privacy.html","Политика конфиденциальности — Genius Media Group","Политика обработки персональных данных сайта genius-media.ru.", priv, None)
print("built")
