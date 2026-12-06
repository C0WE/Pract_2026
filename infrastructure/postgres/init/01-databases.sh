#!/bin/sh
set -eu
psql -v ON_ERROR_STOP=1 --username postgres --dbname postgres --set=catalog_password="$CATALOG_DB_PASSWORD" --set=orders_password="$ORDERS_DB_PASSWORD" <<'SQL'
CREATE USER catalog_user WITH PASSWORD :'catalog_password';
CREATE USER orders_user WITH PASSWORD :'orders_password';
CREATE DATABASE catalog_db OWNER catalog_user;
CREATE DATABASE orders_db OWNER orders_user;
SQL
