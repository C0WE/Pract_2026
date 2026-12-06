package ru.practika.orders.client;
import java.math.BigDecimal;
import java.time.Duration;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;
import org.springframework.web.server.ResponseStatusException;
import java.net.http.HttpClient;

@Component
public class CatalogClient {
 private final RestClient client;
 public record Product(long id,String name,BigDecimal price,String icon) {}
 public record Envelope(Product product,List<Map<String,Object>> characteristics) {}
 public CatalogClient(@Value("${CATALOG_URL}") String url,@Value("${INTERNAL_API_KEY}") String key) {
  var factory=new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build());
  factory.setReadTimeout(Duration.ofSeconds(5));
  client=RestClient.builder().baseUrl(url).defaultHeader("X-Internal-Key",key).requestFactory(factory).build();
 }
 public Product get(long id) {
  try { return Objects.requireNonNull(client.get().uri("/internal/products/{id}",id).retrieve().body(Envelope.class)).product(); }
  catch(HttpClientErrorException.NotFound e) { throw new ResponseStatusException(HttpStatus.CONFLICT,"Товар больше недоступен: " + id); }
  catch(RestClientException e) { throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"Каталог временно недоступен. Попробуйте позже"); }
 }
}
