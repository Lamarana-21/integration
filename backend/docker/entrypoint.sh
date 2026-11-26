#!/bin/sh
set -e

: "${PORT:=8000}"
: "${DB_CONNECTION:=sqlite}"
: "${DB_DATABASE:=/tmp/talenta.sqlite}"

mkdir -p "$(dirname "$DB_DATABASE")" \
         storage/framework/cache/data \
         storage/framework/sessions \
         storage/framework/views \
         storage/logs \
         bootstrap/cache

touch "$DB_DATABASE"

# Render génère APP_KEY via le blueprint. Ce fallback couvre un déploiement manuel.
if [ -z "${APP_KEY:-}" ]; then
    if [ ! -f .env ]; then
        cp .env.example .env
    fi
    php artisan key:generate --force
    APP_KEY=$(grep '^APP_KEY=' .env | cut -d= -f2-)
    export APP_KEY
fi

# Démo : base SQLite recréée et remplie à chaque démarrage du conteneur.
php artisan migrate:fresh --seed --force

php artisan config:clear >/dev/null 2>&1 || true
php artisan config:cache
php artisan view:cache

echo "API Talenta RH prête sur le port ${PORT}"
exec php artisan serve --host=0.0.0.0 --port="$PORT"
