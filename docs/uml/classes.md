# Диаграмма классов

```mermaid
classDiagram
 class Product {
   long id
   String name
   BigDecimal price
 }
 class CatalogController
 class CatalogService {
   search()
   mergeSort()
 }
 class ProductRepository
 CatalogController --> CatalogService
 CatalogController --> ProductRepository
 CatalogService --> ProductRepository
 ProductRepository --> Product
 class OrderController
 class OrderService {
   checkout()
   status()
   putItem()
 }
 class OrderRepository
 class CatalogClient
 class PricingService {
   total(lines, policy)
 }
 class DiscountPolicy {
   <<interface>>
   apply(subtotal)
 }
 class AbstractDiscountPolicy {
   <<abstract>>
   round(value)
 }
 class NoDiscountPolicy
 class ThresholdDiscountPolicy
 OrderController --> OrderService
 OrderController --> OrderRepository
 OrderService --> OrderRepository
 OrderService --> CatalogClient
 OrderService --> PricingService
 PricingService --> DiscountPolicy
 DiscountPolicy <|.. AbstractDiscountPolicy
 AbstractDiscountPolicy <|-- NoDiscountPolicy
 AbstractDiscountPolicy <|-- ThresholdDiscountPolicy
```

В первой версии заказ и позиции читаются JdbcTemplate как карты полей, без JPA-сущностей и лишнего ORM-слоя. Customer, Cart, Order, Stock представлены таблицами, а не отдельной иерархией классов. DTO Checkout, Item, Stock, Status и ProductInput реализованы Java records. Это осознанное упрощение первой версии; фактическая UML соответствует исходникам.
