# syntax=docker/dockerfile:1

# --- Étape 1 : dépendances Composer (production uniquement) ---
FROM php:8.3-cli AS vendor

RUN apt-get update && apt-get install -y --no-install-recommends \
        git unzip libzip-dev libsqlite3-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo_sqlite mbstring zip bcmath \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

WORKDIR /app
COPY . ./
RUN composer install \
        --no-dev \
        --no-interaction \
        --prefer-dist \
        --optimize-autoloader

# --- Étape 2 : image d'exécution ---
FROM php:8.3-cli

RUN apt-get update && apt-get install -y --no-install-recommends \
        libsqlite3-dev libonig-dev \
    && docker-php-ext-install pdo_sqlite mbstring \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=vendor /app /app
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p storage/framework/cache/data \
               storage/framework/sessions \
               storage/framework/views \
               storage/logs \
               bootstrap/cache

ENV PORT=8000 \
    DB_CONNECTION=sqlite \
    DB_DATABASE=/tmp/talenta.sqlite \
    APP_ENV=production \
    APP_DEBUG=false

EXPOSE 8000
ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
