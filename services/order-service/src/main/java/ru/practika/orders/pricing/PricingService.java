package ru.practika.orders.pricing;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
@Service
public class PricingService {
 public record Line(BigDecimal price,int quantity) {}
 public BigDecimal total(List<Line> lines,DiscountPolicy policy) {
  BigDecimal sum=BigDecimal.ZERO;
  for(var line:lines) {
   if(line.quantity()<1 || line.price().signum()<0) throw new IllegalArgumentException();
   sum=sum.add(line.price().multiply(BigDecimal.valueOf(line.quantity())));
  }
  return policy.apply(sum);
 }
}
