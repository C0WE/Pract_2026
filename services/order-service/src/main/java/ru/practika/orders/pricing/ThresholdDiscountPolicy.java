package ru.practika.orders.pricing;
import java.math.BigDecimal;
public class ThresholdDiscountPolicy extends AbstractDiscountPolicy {
 private final BigDecimal threshold,rate;
 public ThresholdDiscountPolicy(BigDecimal threshold,BigDecimal rate) {
  if(threshold.signum()<0 || rate.signum()<0 || rate.compareTo(BigDecimal.ONE)>0) throw new IllegalArgumentException();
  this.threshold=threshold;this.rate=rate;
 }
 public BigDecimal apply(BigDecimal subtotal) { return round(subtotal.compareTo(threshold)>=0?subtotal.multiply(BigDecimal.ONE.subtract(rate)):subtotal); }
}
