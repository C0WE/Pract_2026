package ru.practika.orders.pricing;
import java.math.BigDecimal;
public class NoDiscountPolicy extends AbstractDiscountPolicy {
 public BigDecimal apply(BigDecimal subtotal) { return round(subtotal); }
}
