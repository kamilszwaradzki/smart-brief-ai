FROM php:8.4-fpm

RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    sqlite3 \
    libsqlite3-dev

RUN apt-get clean && rm -rf /var/lib/apt/lists/*

RUN docker-php-ext-install pdo pdo_sqlite mbstring exif pcntl bcmath gd

COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

WORKDIR /var/www

# Fix git ownership
RUN git config --global --add safe.directory /var/www

COPY . /var/www

COPY --chown=www-data:www-data . /var/www

# Update composer to match PHP version
RUN composer update --no-interaction --no-dev

RUN touch /var/www/database/database.sqlite && \
    chown www-data:www-data /var/www/database/database.sqlite && \
    chmod 664 /var/www/database/database.sqlite

EXPOSE 9000
CMD ["php-fpm"]