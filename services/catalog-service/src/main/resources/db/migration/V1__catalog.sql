CREATE TABLE categories(id BIGSERIAL PRIMARY KEY, name VARCHAR(100) UNIQUE NOT NULL);
CREATE TABLE brands(id BIGSERIAL PRIMARY KEY, name VARCHAR(100) UNIQUE NOT NULL);
CREATE TABLE products(
 id BIGSERIAL PRIMARY KEY, sku VARCHAR(50) UNIQUE NOT NULL,
 name VARCHAR(200) NOT NULL, category_id BIGINT NOT NULL REFERENCES categories,
 brand_id BIGINT NOT NULL REFERENCES brands, price NUMERIC(12,2) NOT NULL CHECK(price>0),
 description VARCHAR(4000) NOT NULL DEFAULT '', icon VARCHAR(30) NOT NULL DEFAULT 'device',
 active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE product_characteristics(
 id BIGSERIAL PRIMARY KEY, product_id BIGINT NOT NULL REFERENCES products ON DELETE CASCADE,
 name VARCHAR(100) NOT NULL, value VARCHAR(200) NOT NULL
);
CREATE INDEX products_category_idx ON products(category_id);
CREATE INDEX products_brand_idx ON products(brand_id);
INSERT INTO categories(name) VALUES ('Телевизоры'),('Аудиотехника'),('Техника для дома'),('Кухонная техника'),('Умный дом');
INSERT INTO brands(name) VALUES ('Nord'),('Forma'),('Echo'),('Lumen');
INSERT INTO products(sku,name,category_id,brand_id,price,description,icon) VALUES
 ('TV-001','Nord Vision 55',1,1,54990,'Большой экран для кино, спорта и вечеров дома. Разрешение 4K, естественные цвета и удобное подключение устройств.','tv'),
 ('AU-001','Echo Studio',2,3,12990,'Беспроводная акустика с объёмным звучанием. Подойдёт для рабочего стола и любимого плейлиста в гостиной.','speaker'),
 ('HM-001','Forma Air',3,2,18990,'Лёгкий вертикальный пылесос для ежедневной уборки. Съёмный контейнер и несколько режимов мощности.','vacuum'),
 ('KT-001','Forma Brew',4,2,24990,'Кофемашина для неспешного утра. Настройте крепость напитка и приготовьте кофе одним нажатием.','coffee'),
 ('SH-001','Lumen Home',5,4,3990,'Настольный светильник с регулировкой яркости и температуры света. Для чтения, работы и отдыха.','lamp'),
 ('AU-002','Echo Quiet',2,3,8990,'Полноразмерные беспроводные наушники с мягкими амбушюрами и активным шумоподавлением.','headphones'),
 ('KT-002','Nord Heat',4,1,6490,'Электрический чайник с выбором температуры. Удобное управление и лаконичная форма.','kettle'),
 ('HM-002','Lumen Pure',3,4,15990,'Очиститель воздуха для спальни и гостиной. Тихий ночной режим и сменный фильтр.','purifier');
INSERT INTO product_characteristics(product_id,name,value) VALUES
 (1,'Диагональ','55 дюймов'),(1,'Разрешение','3840 × 2160'),(1,'Гарантия','12 месяцев'),
 (2,'Мощность','40 Вт'),(2,'Подключение','Bluetooth'),(3,'Время работы','до 45 минут'),
 (4,'Объём резервуара','1,5 л'),(5,'Мощность','12 Вт'),(6,'Время работы','до 30 часов'),
 (7,'Объём','1,7 л'),(8,'Площадь помещения','до 35 м²');
