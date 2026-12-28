package ru.practika.catalog.controller;
import ru.practika.catalog.model.Product;
import ru.practika.catalog.repository.ProductRepository;
import ru.practika.catalog.service.CatalogService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;

@RestController
public class CatalogController {
 private final ProductRepository repo; private final CatalogService service;
 public CatalogController(ProductRepository repo,CatalogService service) { this.repo=repo;this.service=service; }
 @GetMapping("/api/catalog/products")
 public List<Product> products(@RequestParam(defaultValue="") String q,@RequestParam(required=false) Long category,@RequestParam(required=false) Long brand,@RequestParam(required=false) BigDecimal min,@RequestParam(required=false) BigDecimal max,@RequestParam(defaultValue="default") String sort) { return service.search(q,category,brand,min,max,sort); }
 @GetMapping({"/api/catalog/products/{id}","/internal/products/{id}"})
 public Map<String,Object> product(@PathVariable long id) { return Map.of("product",repo.get(id,false),"characteristics",repo.characteristics(id)); }
 @GetMapping("/api/catalog/categories") public Object categories() { return repo.lookup("categories"); }
 @GetMapping("/api/catalog/brands") public Object brands() { return repo.lookup("brands"); }
 @GetMapping("/api/catalog/admin/session") public Object session() { return Map.of("authenticated",true); }
 @GetMapping("/api/catalog/admin/products") public Object adminProducts() { return repo.all(true); }
 @GetMapping("/api/catalog/admin/products/{id}/characteristics") public Object adminCharacteristics(@PathVariable long id) { repo.get(id,true); return repo.characteristics(id); }
 public record Characteristic(@NotBlank @Size(max=100) String name,@NotBlank @Size(max=200) String value) {}
 public record ProductInput(@NotBlank @Size(max=50) String sku,@NotBlank @Size(max=200) String name,@Min(1) long categoryId,@Min(1) long brandId,@NotNull @DecimalMin("0.01") @DecimalMax("9999999999.99") @Digits(integer=10,fraction=2) BigDecimal price,@NotNull @Size(max=4000) String description,@NotBlank @Pattern(regexp="tv|speaker|vacuum|coffee|lamp|headphones|kettle|purifier|device") String icon,boolean active,@NotNull @Size(max=30) List<@Valid Characteristic> characteristics) {}
 @PostMapping("/api/catalog/admin/products") @Transactional
 public Object create(@Valid @RequestBody ProductInput p) {
  Long id=repo.db().queryForObject("INSERT INTO products(sku,name,category_id,brand_id,price,description,icon,active) VALUES (?,?,?,?,?,?,?,?) RETURNING id",Long.class,p.sku(),p.name(),p.categoryId(),p.brandId(),p.price(),p.description(),p.icon(),p.active());
  saveCharacteristics(id,p); return repo.get(id,true);
 }
 @PutMapping("/api/catalog/admin/products/{id}") @Transactional
 public Object update(@PathVariable long id,@Valid @RequestBody ProductInput p) {
  repo.get(id,true);
  repo.db().update("UPDATE products SET sku=?,name=?,category_id=?,brand_id=?,price=?,description=?,icon=?,active=? WHERE id=?",p.sku(),p.name(),p.categoryId(),p.brandId(),p.price(),p.description(),p.icon(),p.active(),id);
  repo.db().update("DELETE FROM product_characteristics WHERE product_id=?",id); saveCharacteristics(id,p); return repo.get(id,true);
 }
 private void saveCharacteristics(long id,ProductInput p) { for(var c:p.characteristics()) repo.db().update("INSERT INTO product_characteristics(product_id,name,value) VALUES (?,?,?)",id,c.name(),c.value()); }
}
