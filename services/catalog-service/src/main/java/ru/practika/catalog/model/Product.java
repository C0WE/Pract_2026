package ru.practika.catalog.model;
import java.math.BigDecimal;
public record Product(long id, String sku, String name, long categoryId, String category,
 long brandId, String brand, BigDecimal price, String description, String icon, boolean active) {}
