# HTTP API

Все тела запросов и ответов — JSON. Ошибки бизнес-правил содержат message. Списки в первой версии без пагинации.

| Метод | Путь | Доступ и назначение |
|---|---|---|
| GET | /api/catalog/products | Список; параметры q, category, brand, min, max, sort |
| GET | /api/catalog/products/{id} | product и characteristics |
| GET | /api/catalog/categories, /api/catalog/brands | Справочники |
| GET | /api/catalog/admin/session | Проверка Basic авторизации |
| GET, POST | /api/catalog/admin/products | Все товары / создание; Basic |
| PUT | /api/catalog/admin/products/{id} | Редактирование; Basic |
| GET | /api/catalog/admin/products/{id}/characteristics | Характеристики, включая неактивные; Basic |
| POST | /api/orders/carts | Создание гостевой корзины: token |
| GET | /api/orders/cart | Корзина; X-Cart-Token |
| PUT | /api/orders/cart/items/{id} | quantity 0..99; 0 удаляет; X-Cart-Token |
| POST | /api/orders/checkout | name, email, phone, address, requestKey UUID; X-Cart-Token |
| GET | /api/orders/mine | Свои заказы; X-Cart-Token |
| GET | /api/orders/mine/{id} | Свой заказ и история; X-Cart-Token |
| GET | /api/orders/availability/{id} | Доступное количество |
| GET | /api/orders/admin/orders | Все заказы; Basic |
| GET | /api/orders/admin/orders/{id} | Полный заказ; Basic |
| PATCH | /api/orders/admin/orders/{id}/status | status; Basic |
| GET | /api/orders/admin/stock | Остатки и резервы; Basic |
| PUT | /api/orders/admin/stock/{id} | quantity — общий остаток; Basic |

sort: default, price_asc, price_desc. Жизненный цикл: NEW → PROCESSING → SHIPPED → COMPLETED; из NEW и PROCESSING разрешён CANCELLED. Повторное присвоение текущего статуса безопасно.

Создание/редактирование товара: sku, name, categoryId, brandId, price, description, icon, active, characteristics: [{name,value}]. Категория и бренд должны существовать. SKU уникален. Цена положительная, максимум два десятичных знака. Доступные icon: device,tv,speaker,vacuum,coffee,lamp,headphones,kettle,purifier.

Коды: 200 — успешно; 400 — невалидный запрос; 401 — нет реквизитов менеджера/сервиса; 404 — объект отсутствует или заказ принадлежит другой корзине; 409 — недостаток товара, конфликт статуса/данных или неактивный товар при покупке; 503 — каталог недоступен.
