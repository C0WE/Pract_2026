package ru.practika.orders.pricing;
import java.math.BigDecimal;
public interface DiscountPolicy { BigDecimal apply(BigDecimal subtotal); }
