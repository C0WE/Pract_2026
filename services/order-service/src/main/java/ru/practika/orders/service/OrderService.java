package ru.practika.orders.service;
import ru.practika.orders.client.CatalogClient;
import ru.practika.orders.repository.OrderRepository;
import ru.practika.orders.pricing.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrderService {
 private final OrderRepository repo; private final CatalogClient catalog; private final PricingService pricing; private final StoreMetrics metrics;
 public OrderService(OrderRepository repo,CatalogClient catalog,PricingService pricing,StoreMetrics metrics) { this.repo=repo;this.catalog=catalog;this.pricing=pricing;this.metrics=metrics; }
 public record Checkout(@NotBlank @Size(max=120) String name,@NotBlank @Email @Size(max=200) String email,@NotBlank @Pattern(regexp="[+0-9() \\-]{7,40}") String phone,@NotBlank @Size(max=500) String address,@NotNull UUID requestKey) {}
 public static boolean available(int quantity,int reserved,int requested) { return requested>0 && quantity-reserved>=requested; }
 public UUID createCart() { UUID id=UUID.randomUUID(); repo.db().update("INSERT INTO carts(token) VALUES (?)",id); return id; }
 public Map<String,Object> cart(UUID token) {
  if(repo.db().queryForList("SELECT token FROM carts WHERE token=?",token).isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Корзина не найдена");
  List<Map<String,Object>> items=new ArrayList<>(); List<PricingService.Line> lines=new ArrayList<>();
  for(var row:repo.db().queryForList("SELECT product_id,quantity FROM cart_items WHERE cart_token=? ORDER BY product_id",token)) {
   long id=((Number)row.get("product_id")).longValue(); int qty=((Number)row.get("quantity")).intValue();
   try {
    var p=catalog.get(id); int count=repo.db().queryForObject("SELECT COALESCE((SELECT quantity-reserved FROM stock WHERE product_id=?),0)",Integer.class,id);
    items.add(Map.of("productId",id,"name",p.name(),"price",p.price(),"quantity",qty,"icon",p.icon(),"available",count,"unavailable",false)); lines.add(new PricingService.Line(p.price(),qty));
   } catch(ResponseStatusException e) {
    if(e.getStatusCode().value()!=409) throw e;
    items.add(Map.of("productId",id,"name","Товар снят с продажи","price",0,"quantity",qty,"icon","device","available",0,"unavailable",true));
   }
  }
  return Map.of("items",items,"total",pricing.total(lines,new NoDiscountPolicy()));
 }
 @Transactional public void putItem(UUID token,long productId,int quantity) {
  repo.lockCart(token);
  if(quantity==0) { repo.db().update("DELETE FROM cart_items WHERE cart_token=? AND product_id=?",token,productId);return; }
  if(quantity<1 || quantity>99) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Количество должно быть от 1 до 99");
  catalog.get(productId);
  repo.db().update("INSERT INTO cart_items(cart_token,product_id,quantity) VALUES (?,?,?) ON CONFLICT(cart_token,product_id) DO UPDATE SET quantity=excluded.quantity",token,productId,quantity);
 }
 @Transactional public Map<String,Object> checkout(UUID token,Checkout input) {
  repo.lockCart(token);
  var previous=repo.db().queryForList("SELECT id FROM orders WHERE cart_token=? AND request_key=?",token,input.requestKey());
  if(!previous.isEmpty()) return repo.order((UUID)previous.getFirst().get("id"),token,false);
  var rows=repo.db().queryForList("SELECT product_id,quantity FROM cart_items WHERE cart_token=? ORDER BY product_id",token);
  if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Корзина пуста");
  List<PricingService.Line> lines=new ArrayList<>(); List<CatalogClient.Product> products=new ArrayList<>();
  for(var row:rows) {
   long id=((Number)row.get("product_id")).longValue(); int qty=((Number)row.get("quantity")).intValue();
   var p=catalog.get(id); products.add(p); lines.add(new PricingService.Line(p.price(),qty));
   var stock=repo.db().queryForList("SELECT quantity,reserved FROM stock WHERE product_id=? FOR UPDATE",id);
   if(stock.isEmpty() || !available(((Number)stock.getFirst().get("quantity")).intValue(),((Number)stock.getFirst().get("reserved")).intValue(),qty)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Недостаточно товара: " + p.name());
  }
  UUID id=UUID.randomUUID();
  Long customer=repo.db().queryForObject("INSERT INTO customers(name,email,phone) VALUES (?,?,?) RETURNING id",Long.class,input.name(),input.email(),input.phone());
  BigDecimal total=pricing.total(lines,new NoDiscountPolicy());
  repo.db().update("INSERT INTO orders(id,cart_token,customer_id,request_key,status,total,address) VALUES (?,?,?,?,'NEW',?,?)",id,token,customer,input.requestKey(),total,input.address());
  for(int i=0;i<products.size();i++) {
   var p=products.get(i);int qty=lines.get(i).quantity();
   repo.db().update("INSERT INTO order_items(order_id,product_id,name,price,quantity) VALUES (?,?,?,?,?)",id,p.id(),p.name(),p.price(),qty);
   repo.db().update("UPDATE stock SET reserved=reserved+? WHERE product_id=?",qty,p.id());
   repo.db().update("INSERT INTO stock_reservations(order_id,product_id,quantity) VALUES (?,?,?)",id,p.id(),qty);
  }
  repo.db().update("INSERT INTO order_status_history(order_id,status) VALUES (?,'NEW')",id);
  repo.db().update("DELETE FROM cart_items WHERE cart_token=?",token);
  metrics.createdAfterCommit();
  return repo.order(id,token,false);
 }
 @Transactional public Object status(UUID id,String next) {
  var order=repo.order(id,null,true); String current=(String)order.get("status");
  if(current.equals(next)) return order;
  var transitions=Map.of("NEW",Set.of("PROCESSING","CANCELLED"),"PROCESSING",Set.of("SHIPPED","CANCELLED"),"SHIPPED",Set.of("COMPLETED"),"COMPLETED",Set.of(),"CANCELLED",Set.of());
  if(!transitions.get(current).contains(next)) throw new ResponseStatusException(HttpStatus.CONFLICT,"Недопустимый переход статуса");
  if(next.equals("CANCELLED") || next.equals("SHIPPED")) {
   for(var r:repo.db().queryForList("SELECT product_id,quantity FROM stock_reservations WHERE order_id=? AND active ORDER BY product_id",id)) {
    long pid=((Number)r.get("product_id")).longValue();int qty=((Number)r.get("quantity")).intValue();
    repo.db().queryForList("SELECT product_id FROM stock WHERE product_id=? FOR UPDATE",pid);
    repo.db().update("UPDATE stock SET reserved=reserved-?,quantity=quantity-? WHERE product_id=?",qty,next.equals("SHIPPED")?qty:0,pid);
   }
   repo.db().update("UPDATE stock_reservations SET active=false WHERE order_id=?",id);
  }
  repo.db().update("UPDATE orders SET status=? WHERE id=?",next,id);
  repo.db().update("INSERT INTO order_status_history(order_id,status) VALUES (?,?)",id,next);
  metrics.transitionAfterCommit(next);
  return repo.order(id,null,false);
 }
 @Transactional public void stock(long id,int quantity) {
  catalog.get(id);
  repo.db().update("INSERT INTO stock(product_id,quantity) VALUES (?,0) ON CONFLICT DO NOTHING",id);
  int reserved=repo.db().queryForObject("SELECT reserved FROM stock WHERE product_id=? FOR UPDATE",Integer.class,id);
  if(quantity<reserved || quantity<0 || quantity>1000000) throw new ResponseStatusException(HttpStatus.CONFLICT,"Остаток должен быть не меньше резерва и не больше 1000000");
  repo.db().update("UPDATE stock SET quantity=? WHERE product_id=?",quantity,id);
 }
}
