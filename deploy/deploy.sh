#!/usr/bin/env bash
# =============================================================================
# استقرار وب‌سایت ایوان فرود هنر روی سرور Debian/Ubuntu
# وب‌سایت مؤسسهٔ فرهنگی و هنری ایوان فرود هنر — Next.js standalone + systemd + nginx
#
# اجرا روی سرور (به‌صورت root):
#   curl -Ls https://cdn.jsdelivr.net/gh/Mhabib70/iwan-frood-honar@main/deploy/deploy.sh -o /tmp/d.sh; bash /tmp/d.sh
#
# متغیرهای اختیاری قبل از اجرا:
#   DEPLOY_DIR=/opt/iwan-frood-honar   مسیر نصب
#   DEPLOY_PORT=3000                   پورت داخلی Next.js
#   DEPLOY_ADMIN_PASSWORD=...          رمز پنل مدیریت (پیش‌فرض: تصادفی و چاپ‌شده در پایان)
#   DEPLOY_BRANCH=main                 شاخهٔ گیت
# =============================================================================
set -euo pipefail

REPO_URL="https://github.com/Mhabib70/iwan-frood-honar.git"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/iwan-frood-honar}"
DEPLOY_PORT="${DEPLOY_PORT:-3000}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
SERVICE_NAME="iwan-frood-honar"

log()  { echo -e "\033[1;32m[deploy]\033[0m $*"; }
err()  { echo -e "\033[1;31m[deploy] ERROR:\033[0m $*" >&2; }

[ "$(id -u)" -eq 0 ] || { err "این اسکریپت باید با root اجرا شود (sudo bash deploy.sh)"; exit 1; }

# ---------------------------------------------------------------------------
log "۱/۸ — به‌روزرسانی بسته‌ها و نصب پیش‌نیازها (git, nginx, curl)"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl nginx ca-certificates >/dev/null

# ---------------------------------------------------------------------------
log "۲/۸ — بررسی/نصب Node.js (حداقل ۲۰٫۹)"
if command -v node >/dev/null 2>&1 && node -e 'process.exit(parseInt(process.versions.node) >= 20 ? 0 : 1)'; then
    log "Node.js موجود است: $(node -v)"
else
    log "نصب Node.js از مخزن NodeSource (نسخهٔ ۲۲)…"
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1 \
      || err "NodeSource در دسترس نبود — تلاش با مخزن خود Debian"
    apt-get install -y -qq nodejs >/dev/null || { err "نصب Node.js ناموفق بود"; exit 1; }
    log "Node.js نصب شد: $(node -v)"
fi
command -v npm >/dev/null 2>&1 || { err "npm یافت نشد"; exit 1; }

# ---------------------------------------------------------------------------
log "۳/۸ — دریافت کد پروژه در $DEPLOY_DIR"
CLONE_OK=0
if [ -d "$DEPLOY_DIR/.git" ]; then
    if git -C "$DEPLOY_DIR" fetch --all --quiet; then
        git -C "$DEPLOY_DIR" reset --hard "origin/$DEPLOY_BRANCH" --quiet
        CLONE_OK=1
    fi
fi
if [ "$CLONE_OK" != "1" ]; then
    rm -rf "$DEPLOY_DIR"
    mkdir -p "$DEPLOY_DIR"
    if git clone --depth 1 --branch "$DEPLOY_BRANCH" "$REPO_URL" "$DEPLOY_DIR" --quiet 2>/dev/null; then
        log "کلون گیت موفق بود"
    else
        log "git clone ناموفق بود — دانلود tarball از codeload…"
        curl -fsSL "https://codeload.github.com/Mhabib70/iwan-frood-honar/tar.gz/refs/heads/$DEPLOY_BRANCH" -o /tmp/iwan-src.tar.gz \
          || { err "دریافت سورس ناموفق بود (هم گیت هم tarball)"; exit 1; }
        tar -xzf /tmp/iwan-src.tar.gz -C "$DEPLOY_DIR" --strip-components=1
        rm -f /tmp/iwan-src.tar.gz
    fi
fi
cd "$DEPLOY_DIR"

# ---------------------------------------------------------------------------
log "۴/۸ — ساخت فایل .env"
DB_PATH="$DEPLOY_DIR/db/custom.db"
mkdir -p "$DEPLOY_DIR/db"
if [ ! -f "$DB_PATH" ]; then
    touch "$DB_PATH"
fi
if [ -f .env ]; then
    log ".env از قبل موجود است — دست‌نخورده ماند"
else
    ADMIN_PW="${DEPLOY_ADMIN_PASSWORD:-$(tr -dc 'A-Za-z0-9' </dev/urandom | head -c 14 || true)}"
    SESSION_SECRET="$(tr -dc 'a-f0-9' </dev/urandom | head -c 64 || true)"
    cat > .env <<EOF
# تولیدشده توسط deploy.sh در $(date '+%Y-%m-%d %H:%M:%S')
DATABASE_URL=file:$DB_PATH
ADMIN_PASSWORD=$ADMIN_PW
ADMIN_SESSION_SECRET=$SESSION_SECRET
EOF
    chmod 600 .env
    echo "$ADMIN_PW" > /root/.iwan-admin-password
    chmod 600 /root/.iwan-admin-password
    log "رمز پنل مدیریت در /root/.iwan-admin-password ذخیره شد"
fi

# ---------------------------------------------------------------------------
log "۵/۸ — نصب وابستگی‌ها و ساخت Prisma Client"
if command -v bun >/dev/null 2>&1; then
    bun install --frozen-lockfile
    bunx prisma generate
else
    npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
    npx prisma generate
fi

# ---------------------------------------------------------------------------
log "۶/۸ — همگام‌سازی اسکیما با دیتابیس و بیلد تولیدی"
if command -v bun >/dev/null 2>&1; then
    DATABASE_URL="file:$DB_PATH" bunx prisma db push --skip-generate >/dev/null
    DATABASE_URL="file:$DB_PATH" bun run build
else
    DATABASE_URL="file:$DB_PATH" npx prisma db push --skip-generate >/dev/null
    DATABASE_URL="file:$DB_PATH" npm run build
fi
[ -f "$DEPLOY_DIR/.next/standalone/server.js" ] || { err "خروجی standalone ساخته نشد"; exit 1; }

# ---------------------------------------------------------------------------
log "۷/۸ — ساخت سرویس systemd و پیکربندی nginx"
RUNNER="$(command -v bun || echo node)"
cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=Iwan Forood Honar website (Next.js)
After=network.target

[Service]
Type=simple
WorkingDirectory=$DEPLOY_DIR
ExecStart=$RUNNER $DEPLOY_DIR/.next/standalone/server.js
Environment=NODE_ENV=production
Environment=PORT=$DEPLOY_PORT
Environment=HOSTNAME=127.0.0.1
Environment=DATABASE_URL=file:$DB_PATH
Restart=always
RestartSec=3
User=root

[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload
systemctl enable "$SERVICE_NAME" --quiet
systemctl restart "$SERVICE_NAME"

NGINX_STYLE="debian"
if [ -d /etc/nginx/sites-available ]; then
    NGINX_CONF="/etc/nginx/sites-available/${SERVICE_NAME}.conf"
    ln -sf "$NGINX_CONF" "/etc/nginx/sites-enabled/${SERVICE_NAME}.conf"
    rm -f /etc/nginx/sites-enabled/default
else
    NGINX_CONF="/etc/nginx/conf.d/${SERVICE_NAME}.conf"
fi
cat > "$NGINX_CONF" <<EOF
server {
    listen 80 default_server;
    listen [::]:80 default_server;
    server_name _;

    client_max_body_size 25m;
    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml;

    location / {
        proxy_pass http://127.0.0.1:${DEPLOY_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 60s;
    }
}
EOF
nginx -t && systemctl restart nginx

# ---------------------------------------------------------------------------
log "۸/۸ — بررسی سلامت"
sleep 4
SYSTEMD_OK=$(systemctl is-active "$SERVICE_NAME" || true)
HTTP_3000=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:${DEPLOY_PORT}/" || echo "fail")
HTTP_80=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1/" || echo "fail")
SERVER_IP=$(curl -s --max-time 8 https://api.ipify.org || hostname -I | awk '{print $1}')

echo
echo "============================================================"
log "وضعیت سرویس      : $SYSTEMD_OK"
log "Next.js (:${DEPLOY_PORT}) : HTTP $HTTP_3000"
log "nginx (:80)       : HTTP $HTTP_80"
log "IP عمومی سرور     : $SERVER_IP"
if [ -f /root/.iwan-admin-password ]; then
    log "رمز پنل مدیریت   : $(cat /root/.iwan-admin-password)"
fi
echo "------------------------------------------------------------"
if [ "$HTTP_80" = "200" ] && [ "$SYSTEMD_OK" = "active" ]; then
    log "✅ استقرار موفق بود — سایت: http://$SERVER_IP"
    log "   پنل مدیریت: http://$SERVER_IP/admin"
else
    err "استقرار ناقص است — لاگ‌ها: journalctl -u $SERVICE_NAME -n 50 --no-pager"
fi
echo "============================================================"
