#!/usr/bin/env python3
"""Приём и модерация отзывов для genius-media.ru.

Слушает только 127.0.0.1:8787, наружу его выставляет Nginx (/api/).
Отзыв сначала попадает в очередь (status = pending) и появляется на сайте
только после одобрения в разделе модерации (/moderation.html, закрыт паролем Nginx).
IP-адреса не сохраняются: счётчик частоты отправок живёт только в памяти.
"""
import json
import os
import re
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST, PORT = "127.0.0.1", 8787
DATA_FILE = os.environ.get("GMG_DATA", "/var/lib/gmg-reviews/reviews.json")
MAX_BODY = 4096
MAX_PENDING = 300            # защита диска от спама
RATE_LIMIT, RATE_WINDOW = 3, 3600  # не более 3 отзывов в час с одного адреса
MIN_FILL_SECONDS = 4         # человек не заполнит форму быстрее
URL_RE = re.compile(r"(https?:|www\.|t\.me/|@\w{3,}|\w+\.(ru|com|net|org|su|рф)\b)", re.I)

_lock = threading.Lock()
_hits = {}  # ip -> [timestamps], только в памяти


def _load():
    try:
        with open(DATA_FILE, encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except (FileNotFoundError, ValueError):
        return []


def _save(items):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    tmp = DATA_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(items, f, ensure_ascii=False, indent=1)
    os.replace(tmp, DATA_FILE)


def _clean(s, multiline=False):
    s = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]", "", s or "")
    s = s.replace("\r", "")
    if multiline:
        s = re.sub(r"\n{3,}", "\n\n", s)
        s = re.sub(r"[ \t]+", " ", s)
    else:
        s = re.sub(r"\s+", " ", s)
    return s.strip()


def _rate_ok(ip):
    now = time.time()
    h = [t for t in _hits.get(ip, []) if now - t < RATE_WINDOW]
    if len(h) >= RATE_LIMIT:
        _hits[ip] = h
        return False
    h.append(now)
    _hits[ip] = h
    if len(_hits) > 5000:  # не даём словарю расти бесконечно
        for k in [k for k, v in _hits.items() if not v or now - v[-1] > RATE_WINDOW]:
            _hits.pop(k, None)
    return True


class H(BaseHTTPRequestHandler):
    server_version = "gmg"
    sys_version = ""

    def log_message(self, *a):  # без персональных данных в журналах
        pass

    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _body(self):
        try:
            n = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None
        if n <= 0 or n > MAX_BODY:
            return None
        try:
            data = json.loads(self.rfile.read(n).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        return data if isinstance(data, dict) else None

    def _is_admin(self):
        # Заголовок ставит только Nginx внутри закрытого паролем location /api/admin/
        return self.headers.get("X-GMG-Admin") == "1"

    # ---------------- GET ----------------
    def do_GET(self):
        if self.path.split("?")[0] == "/api/reviews":
            with _lock:
                items = _load()
            pub = [
                {"author": r["name"], "text": r["text"], "date": r.get("created", "")[:10]}
                for r in sorted(items, key=lambda r: r.get("created", ""), reverse=True)
                if r.get("status") == "approved"
            ]
            return self._send(200, {"reviews": pub})
        if self.path.split("?")[0] == "/api/admin/reviews" and self._is_admin():
            with _lock:
                items = _load()
            items.sort(key=lambda r: r.get("created", ""), reverse=True)
            return self._send(200, {"reviews": items})
        return self._send(404, {"error": "not_found"})

    # ---------------- POST ----------------
    def do_POST(self):
        path = self.path.split("?")[0]
        if not (self.headers.get("Content-Type", "").startswith("application/json")):
            return self._send(415, {"error": "bad_type"})
        data = self._body()
        if data is None:
            return self._send(400, {"error": "bad_request"})

        if path == "/api/review":
            return self._submit(data)
        if path == "/api/admin/action" and self._is_admin():
            return self._action(data)
        return self._send(404, {"error": "not_found"})

    def _submit(self, d):
        ip = self.headers.get("X-Real-IP") or self.client_address[0]
        if d.get("website"):  # ловушка для ботов: настоящий человек поле не видит
            return self._send(200, {"ok": True})
        name = _clean(str(d.get("name", "")))
        text = _clean(str(d.get("text", "")), multiline=True)
        if d.get("consent") is not True:
            return self._send(400, {"error": "consent", "message": "Поставьте галочку согласия."})
        if not (2 <= len(name) <= 60):
            return self._send(400, {"error": "name", "message": "Укажите имя (от 2 до 60 символов)."})
        if not (20 <= len(text) <= 1200):
            return self._send(400, {"error": "text", "message": "Отзыв должен быть от 20 до 1200 символов."})
        if URL_RE.search(text) or URL_RE.search(name):
            return self._send(400, {"error": "links", "message": "В отзыве нельзя оставлять ссылки и контакты."})
        try:
            if float(d.get("elapsed", 0)) < MIN_FILL_SECONDS * 1000:
                return self._send(400, {"error": "fast", "message": "Слишком быстро. Попробуйте ещё раз."})
        except (TypeError, ValueError):
            return self._send(400, {"error": "bad_request"})
        with _lock:
            if not _rate_ok(ip):
                return self._send(429, {"error": "rate", "message": "Вы уже отправляли отзыв. Попробуйте позже."})
            items = _load()
            if sum(1 for r in items if r.get("status") == "pending") >= MAX_PENDING:
                return self._send(503, {"error": "busy", "message": "Сейчас приём отзывов недоступен. Напишите нам в мессенджер."})
            now = time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime())
            items.append({"id": uuid.uuid4().hex[:12], "name": name, "text": text,
                          "status": "pending", "created": now, "consent_at": now})
            _save(items)
        return self._send(200, {"ok": True})

    def _action(self, d):
        rid, act = str(d.get("id", "")), d.get("action")
        if act not in ("approve", "unpublish", "delete"):
            return self._send(400, {"error": "bad_action"})
        with _lock:
            items = _load()
            hit = [r for r in items if r.get("id") == rid]
            if not hit:
                return self._send(404, {"error": "not_found"})
            if act == "delete":
                items = [r for r in items if r.get("id") != rid]
            else:
                hit[0]["status"] = "approved" if act == "approve" else "pending"
            _save(items)
        return self._send(200, {"ok": True})


if __name__ == "__main__":
    ThreadingHTTPServer((HOST, PORT), H).serve_forever()
