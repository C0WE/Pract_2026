package ru.practika.orders;
import ru.practika.orders.pricing.*;
import ru.practika.orders.service.OrderService;
import java.math.BigDecimal;
import java.util.*;
import java.io.InputStream;
import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class AlgorithmsTest {
 @Test void sharedTotalsAndStock() throws Exception {
  ObjectMapper mapper=new ObjectMapper();
  try(InputStream stream=getClass().getResourceAsStream("/algorithms.json")) {
   var data=mapper.readTree(stream);List<PricingService.Line> lines=new ArrayList<>();
   for(var line:data.get("lines")) lines.add(new PricingService.Line(new BigDecimal(line.get("price").asText()),line.get("quantity").asInt()));
   var pricing=new PricingService();
   assertEquals(data.at("/expected/total").asText(),pricing.total(lines,new NoDiscountPolicy()).toPlainString());
   assertEquals(data.at("/expected/discountedTotal").asText(),pricing.total(lines,new ThresholdDiscountPolicy(new BigDecimal("50"),new BigDecimal("0.1"))).toPlainString());
   int i=0;for(var s:data.get("stock")) assertEquals(data.at("/expected/availability/"+(i++)).asBoolean(),OrderService.available(s.get("quantity").asInt(),s.get("reserved").asInt(),s.get("requested").asInt()));
   assertEquals(new BigDecimal("0.05"),pricing.total(List.of(new PricingService.Line(new BigDecimal("0.05"),1)),new ThresholdDiscountPolicy(BigDecimal.ZERO,new BigDecimal("0.1"))));
   assertThrows(IllegalArgumentException.class,()->pricing.total(List.of(new PricingService.Line(BigDecimal.TEN,0)),new NoDiscountPolicy()));
  }
 }
}
