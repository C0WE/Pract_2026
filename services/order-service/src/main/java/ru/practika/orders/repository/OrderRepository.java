package ru.practika.orders.repository;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
@Repository
public class OrderRepository {
 private final JdbcTemplate db;
 public OrderRepository(JdbcTemplate db) { this.db=db; }
 public JdbcTemplate db() { return db; }
 public void lockCart(UUID token) {
  if(db.queryForList("SELECT token FROM carts WHERE token=? FOR UPDATE",token).isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Корзина не найдена");
 }
 public Map<String,Object> order(UUID id,UUID owner,boolean lock) {
  String sql="SELECT o.*,c.name,c.email,c.phone FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.id=?";
  List<Map<String,Object>> rows = owner==null ? db.queryForList(sql+(lock?" FOR UPDATE OF o":""),id) : db.queryForList(sql+" AND o.cart_token=?",id,owner);
  if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.NOT_FOUND,"Заказ не найден");
  var result=new LinkedHashMap<>(rows.getFirst()); result.remove("cart_token"); result.remove("request_key");
  result.put("items",db.queryForList("SELECT product_id,name,price,quantity FROM order_items WHERE order_id=? ORDER BY product_id",id));
  result.put("history",db.queryForList("SELECT status,changed_at FROM order_status_history WHERE order_id=? ORDER BY id",id)); return result;
 }
}
