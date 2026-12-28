package ru.practika.orders.pricing;
import java.math.*;
public abstract class AbstractDiscountPolicy implements DiscountPolicy {
 protected BigDecimal round(BigDecimal value) { return value.setScale(2,RoundingMode.HALF_UP); }
}
