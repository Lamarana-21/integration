#!/bin/sh
set -e

: "${PORT:=8000}"

mkdir -p storage/framework/cache/data \
         storage/framework/sessions \
         storage/framework/views \
         storage/logs \
         bootstrap/cache

# APP_KEY doit être fourni par Render (format base64:...). Ce fallback couvre un déploiement manuel.
if [ -z "${APP_KEY:-}" ]; then
    if [ ! -f .env ]; then
        cp .env.example .env
    fi
    php artisan key:generate --force
    APP_KEY=$(grep '^APP_KEY=' .env | cut -d= -f2-)
    export APP_KEY
fi

# Base PostgreSQL persistante : migrations à chaque démarrage, seed uniquement si la base est vide.
php artisan migrate --force
php artisan db:seed --force

php artisan config:clear >/dev/null 2>&1 || true
php artisan config:cache
php artisan view:cache

echo "API Talenta RH prête sur le port ${PORT}"
exec php artisan serve --host=0.0.0.0 --port="$PORT"
