package ru.practika.orders.controller;
import ru.practika.orders.service.OrderService;
import ru.practika.orders.repository.OrderRepository;
import ru.practika.orders.service.StoreMetrics;
import org.springframework.web.server.ResponseStatusException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/orders")
public class OrderController {
 private final OrderService service; private final OrderRepository repo; private final StoreMetrics metrics;
 public OrderController(OrderService service,OrderRepository repo,StoreMetrics metrics) { this.service=service;this.repo=repo;this.metrics=metrics; }
 @PostMapping("/carts") public Object createCart() { return Map.of("token",service.createCart()); }
 @GetMapping("/cart") public Object cart(@RequestHeader("X-Cart-Token") UUID token) { return service.cart(token); }
 public record Item(@Min(0) @Max(99) int quantity) {}
 @PutMapping("/cart/items/{id}") public Object item(@RequestHeader("X-Cart-Token") UUID token,@PathVariable long id,@Valid @RequestBody Item item) { service.putItem(token,id,item.quantity());return Map.of("saved",true); }
 @PostMapping("/checkout") public Object checkout(@RequestHeader("X-Cart-Token") UUID token,@Valid @RequestBody OrderService.Checkout input) {
  try { return service.checkout(token,input); }
  catch(ResponseStatusException e) { metrics.rejected(e.getStatusCode().value()); throw e; }
 }
 @GetMapping("/mine") public Object mine(@RequestHeader("X-Cart-Token") UUID token) { return repo.db().queryForList("SELECT id,status,total,created_at FROM orders WHERE cart_token=? ORDER BY created_at DESC",token); }
 @GetMapping("/mine/{id}") public Object order(@RequestHeader("X-Cart-Token") UUID token,@PathVariable UUID id) { return repo.order(id,token,false); }
 @GetMapping("/availability/{id}") public Object availability(@PathVariable long id) { return Map.of("available",repo.db().queryForObject("SELECT COALESCE((SELECT quantity-reserved FROM stock WHERE product_id=?),0)",Integer.class,id)); }
 @GetMapping("/admin/orders") public Object allOrders() { return repo.db().queryForList("SELECT o.id,o.status,o.total,o.created_at,c.name FROM orders o JOIN customers c ON c.id=o.customer_id ORDER BY o.created_at DESC"); }
 @GetMapping("/admin/orders/{id}") public Object adminOrder(@PathVariable UUID id) { return repo.order(id,null,false); }
 public record Status(@NotBlank String status) {}
 @PatchMapping("/admin/orders/{id}/status") public Object status(@PathVariable UUID id,@Valid @RequestBody Status status) { return service.status(id,status.status()); }
 @GetMapping("/admin/stock") public Object stock() { return repo.db().queryForList("SELECT product_id,quantity,reserved,quantity-reserved available FROM stock ORDER BY product_id"); }
 public record Stock(@Min(0) @Max(1000000) int quantity) {}
 @PutMapping("/admin/stock/{id}") public Object stock(@PathVariable long id,@Valid @RequestBody Stock stock) { service.stock(id,stock.quantity());return Map.of("saved",true); }
}
