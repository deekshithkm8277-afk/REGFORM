FROM php:8.2-apache

# Copy application files into Apache document root
COPY . /var/www/html/

# Ensure Apache listens on the platform-assigned PORT (defaults to 80)
EXPOSE 80
CMD ["sh", "-c", "sed -i \"s/Listen 80/Listen ${PORT:-80}/g\" /etc/apache2/ports.conf && sed -i \"s/:80/:${PORT:-80}/g\" /etc/apache2/sites-available/000-default.conf && apache2-foreground"]
