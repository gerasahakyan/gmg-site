# Genius Media Group — сайт и калькулятор

Статический сайт (HTML/CSS/JS, без сборки и без серверной части).

```
index.html, uslugi.html, portfolio.html, komanda.html,
proverit-datu.html, otzyvy.html, kontakty.html   страницы сайта
privacy.html            политика конфиденциальности
config.js               ВСЕ настройки: контакты, цены, правила, счётчик
build.py + src/         сборка страниц из общей шапки/подвала: python3 build.py
assets/                 style.css, site.js (анимации), hero-gl.js (WebGL-фон),
                        common.js (Метрика, кнопки связи), vendor/ (GSAP), og.jpg
deploy/genius-media.conf конфиг Nginx (HTTPS, редирект www, UTM)
```
Шапку, меню и подвал правьте в `build.py`, затем запустите `python3 build.py`.

## Локальный запуск
```bash
cd gmg-site && python3 -m http.server 8765   # http://localhost:8765
```

## Размещение на VPS (Ubuntu 24.04 + Nginx)
Перед этим проверьте место (`df -h`) и сделайте копию старого сайта — ничего не удаляйте.
```bash
sudo mkdir -p /var/www/genius-media /var/www/certbot
sudo rsync -av --exclude deploy --exclude src --exclude build.py --exclude README.md ./ /var/www/genius-media/
sudo cp deploy/genius-media.conf /etc/nginx/sites-available/genius-media.conf
```
Сертификат (после того как домен указывает на сервер; конфиг с `ssl_certificate` включайте ПОСЛЕ выпуска):
```bash
sudo apt install -y certbot
sudo certbot certonly --webroot -w /var/www/certbot -d genius-media.ru -d www.genius-media.ru
sudo ln -s /etc/nginx/sites-available/genius-media.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
UTM-метки работают: страница статическая, параметры в адресе игнорируются сервером, их читает Метрика.

## Что заполнить в config.js
| Параметр | Что нужно |
|---|---|
| `contacts.whatsapp / telegram / email` | ваши контакты (пока кнопки неактивны) |
| `metrika.id` | номер счётчика Метрики |
| `legal.*` | оператор данных (ФИО/самозанятый), email для обращений, дата редакции политики |
| `media.*` | видео первого экрана, портфолио, отзывы — только реальные |
| `showSetupBanner` | поставить `false` перед публикацией |

Калькулятор удалён по решению владельца. Адрес `/gmg-calculator.html` в Nginx перенаправляется (301) на `/uslugi.html`, UTM сохраняются.

## Яндекс Метрика
Счётчик подключается из `common.js` с `clickmap`, `trackLinks`, `accurateTrackBounce`, `webvisor`. Создайте JavaScript-цели:

| Цель | Когда | Параметры |
|---|---|---|
| `contact_click` | клик WhatsApp / Telegram / email (это НЕ заявка) | channel, source, has_date |
| `cta_click` | кнопки «Проверить дату», «Написать нам» и др. | cta |

Поля даты и города помечены `ym-disable-keys` (Вебвизор их не записывает). Данные за период с 1 сентября не восстанавливаются и не придумываются.

## Отзывы (форма + модерация)

- Форма на `otzyvy.html` отправляет отзыв в `deploy/reviews.py` (127.0.0.1:8787, Nginx проксирует `/api/`).
- Отзыв виден на сайте только после одобрения на `https://genius-media.ru/moderation.html` (логин `admin`, пароль создаётся при первой установке и хранится на сервере в `/root/gmg-moderation-password.txt`).
- Данные: `/var/lib/gmg-reviews/reviews.json`. IP не сохраняются.
- Цель Метрики `review_submit` (JS-событие) срабатывает при успешной отправке отзыва.
