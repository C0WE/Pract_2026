package ru.practika.catalog.repository;
import ru.practika.catalog.model.Product;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Repository
public class ProductRepository {
 private final JdbcTemplate db;
 public ProductRepository(JdbcTemplate db) { this.db=db; }
 public List<Product> all(boolean includeInactive) {
  return db.query("SELECT p.*,c.name category,b.name brand FROM products p JOIN categories c ON c.id=p.category_id JOIN brands b ON b.id=p.brand_id " + (includeInactive ? "" : "WHERE p.active ") + "ORDER BY p.id", (r,n) -> new Product(r.getLong("id"),r.getString("sku"),r.getString("name"),r.getLong("category_id"),r.getString("category"),r.getLong("brand_id"),r.getString("brand"),r.getBigDecimal("price"),r.getString("description"),r.getString("icon"),r.getBoolean("active")));
 }
 public Product get(long id, boolean includeInactive) {
  return all(includeInactive).stream().filter(p->p.id()==id).findFirst().orElseThrow(()-> new ResponseStatusException(HttpStatus.NOT_FOUND,"Товар не найден"));
 }
 public List<Map<String,Object>> lookup(String type) {
  if (!Set.of("categories","brands").contains(type)) throw new IllegalArgumentException();
  return db.queryForList("SELECT id,name FROM " + type + " ORDER BY id");
 }
 public List<Map<String,Object>> characteristics(long id) { return db.queryForList("SELECT name,value FROM product_characteristics WHERE product_id=? ORDER BY id",id); }
 public JdbcTemplate db() { return db; }
}
