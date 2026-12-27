#!/bin/bash
# Установка и обновление сайта genius-media.ru на Ubuntu 22.04/24.04.
# Запуск от root:  bash <(curl -sL https://raw.githubusercontent.com/gerasahakyan/gmg-site/main/s)
# Скрипт можно запускать повторно: он обновит сайт и, если DNS уже указывает на сервер, выпустит HTTPS.
set -u
DOMAIN=genius-media.ru
SRC=/opt/gmg-src
WEB=/var/www/genius-media
REPO=https://github.com/gerasahakyan/gmg-site

if [ "$(id -u)" != "0" ]; then echo "Запустите от root"; exit 1; fi
export DEBIAN_FRONTEND=noninteractive

echo "== 1/6 Установка программ"
apt-get update -y >/dev/null
apt-get install -y nginx certbot git curl rsync python3 openssl >/dev/null || { echo "Не удалось установить пакеты"; exit 1; }
systemctl enable --now nginx >/dev/null 2>&1

echo "== 2/6 Загрузка сайта"
if [ -d "$SRC/.git" ]; then git -C "$SRC" pull --ff-only; else git clone --depth 1 "$REPO" "$SRC" || { echo "Не удалось скачать сайт"; exit 1; }; fi
mkdir -p "$WEB" /var/www/certbot
rsync -a --delete --exclude .git --exclude deploy --exclude src --exclude build.py --exclude README.md --exclude s --exclude .gitignore "$SRC"/ "$WEB"/

echo "== 3/6 Отзывы (приём и модерация)"
id gmgrev >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin gmgrev
cp "$SRC/deploy/gmg-reviews.service" /etc/systemd/system/gmg-reviews.service
systemctl daemon-reload
systemctl enable gmg-reviews >/dev/null 2>&1
systemctl restart gmg-reviews
HT=/etc/nginx/gmg-moderation.htpasswd
if [ ! -f "$HT" ]; then
  MPASS=$(openssl rand -base64 12 | tr -d '/+=' | cut -c1-14)
  printf 'admin:%s\n' "$(openssl passwd -apr1 "$MPASS")" > "$HT"
  chgrp www-data "$HT" && chmod 640 "$HT"
  printf 'Раздел модерации: https://%s/moderation.html\nЛогин: admin\nПароль: %s\n' "$DOMAIN" "$MPASS" > /root/gmg-moderation-password.txt
  chmod 600 /root/gmg-moderation-password.txt
  echo "!! Создан пароль для модерации отзывов. Логин: admin   Пароль: $MPASS"
  echo "!! Запишите его. Он сохранён на сервере в /root/gmg-moderation-password.txt"
fi

echo "== 4/6 Настройка Nginx"
rm -f /etc/nginx/sites-enabled/default
CONF=/etc/nginx/sites-available/genius-media.conf
ln -sf "$CONF" /etc/nginx/sites-enabled/genius-media.conf
if [ ! -f /etc/letsencrypt/live/$DOMAIN/fullchain.pem ]; then
cat > "$CONF" <<EOF
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name $DOMAIN www.$DOMAIN _;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }
    root $WEB;
    index index.html;
    location / { try_files \$uri \$uri/ =404; }
}
EOF
else
cp "$SRC/deploy/genius-media.conf" "$CONF"
fi
nginx -t && systemctl reload nginx || { echo "Ошибка конфигурации Nginx"; exit 1; }

echo "== 5/6 Сертификат HTTPS"
if [ ! -f /etc/letsencrypt/live/$DOMAIN/fullchain.pem ]; then
  if certbot certonly --webroot -w /var/www/certbot -d $DOMAIN -d www.$DOMAIN --register-unsafely-without-email --agree-tos -n; then
    cp "$SRC/deploy/genius-media.conf" "$CONF"
    nginx -t && systemctl reload nginx
  else
    echo "!! Сертификат не выпущен: вероятно, DNS ещё не указывает на этот сервер."
    echo "!! Сайт пока работает по HTTP. Обновите A-записи и запустите эту команду ещё раз."
  fi
fi
mkdir -p /etc/letsencrypt/renewal-hooks/deploy
printf '#!/bin/sh\nsystemctl reload nginx\n' > /etc/letsencrypt/renewal-hooks/deploy/nginx-reload.sh
chmod +x /etc/letsencrypt/renewal-hooks/deploy/nginx-reload.sh

echo "== 6/6 Файрвол и проверка"
command -v ufw >/dev/null && ufw status | grep -q active && ufw allow 'Nginx Full' >/dev/null
echo "Отзывы (API):  $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8787/api/reviews)"
echo "IP этого сервера: $(curl -4 -s --max-time 8 ifconfig.me)"
echo "Ответ локально:  $(curl -s -o /dev/null -w '%{http_code}' -H 'Host: '$DOMAIN http://127.0.0.1/)"
echo "=== ГОТОВО ==="
