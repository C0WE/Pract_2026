# Модель данных

```mermaid
erDiagram
 CATEGORIES ||--o{ PRODUCTS : contains
 BRANDS ||--o{ PRODUCTS : manufactures
 PRODUCTS ||--o{ PRODUCT_CHARACTERISTICS : describes
 CARTS ||--o{ CART_ITEMS : contains
 CARTS ||--o{ ORDERS : owns
 CUSTOMERS ||--o{ ORDERS : places
 ORDERS ||--|{ ORDER_ITEMS : contains
 ORDERS ||--|{ ORDER_STATUS_HISTORY : changes
 ORDERS ||--|{ STOCK_RESERVATIONS : reserves
 STOCK ||--o{ STOCK_RESERVATIONS : supplies
```

Первые три связи относятся к catalog_db, остальные — к orders_db. product_id в orders_db — внешний идентификатор каталога без межбазового FK. CartItem содержит ссылку на актуальный товар; OrderItem хранит снимок названия и цены. Цена заказа не изменяется при изменении каталога. Customer — контактная запись заказа, не учётная запись.

Stock.quantity — общее количество, reserved — часть общего количества. Доступно quantity-reserved. При создании заказа увеличивается reserved. При отмене уменьшается reserved. При отгрузке уменьшаются quantity и reserved. StockReservation хранит размер и признак активности резерва. Ограничения БД запрещают отрицательные остатки и превышение резерва над общим количеством.

Физическая модель: `services/*/src/main/resources/db/migration/V1__*.sql`. Изменения схемы оформляются новыми миграциями Flyway; применённые миграции менять нельзя.
