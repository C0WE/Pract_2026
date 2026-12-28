package ru.practika.catalog;
import ru.practika.catalog.model.Product;
import ru.practika.catalog.service.CatalogService;
import ru.practika.catalog.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.*;
import java.io.InputStream;
import com.fasterxml.jackson.databind.*;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
class AlgorithmsTest {
 @Test void sharedSearchAndSort() throws Exception {
  ObjectMapper mapper=new ObjectMapper();
  try(InputStream stream=getClass().getResourceAsStream("/algorithms.json")) {
   var data=mapper.readTree(stream);List<Product> products=new ArrayList<>();
   for(var p:data.get("products")) products.add(new Product(p.get("id").asLong(),"sku",p.get("name").asText(),p.get("categoryId").asLong(),"Category",p.get("brandId").asLong(),p.get("brand").asText(),new BigDecimal(p.get("price").asText()),"","device",true));
   var repo=mock(ProductRepository.class);when(repo.all(false)).thenReturn(products);
   var service=new CatalogService(repo);
   assertEquals(mapper.convertValue(data.at("/expected/searchIds"),List.class).toString(),service.search("echo",null,null,new BigDecimal("10"),null,"default").stream().map(Product::id).toList().toString());
   assertEquals(mapper.convertValue(data.at("/expected/sortedIds"),List.class).toString(),CatalogService.mergeSort(products).stream().map(Product::id).toList().toString());
   assertTrue(service.search("missing",null,null,null,null,"default").isEmpty());
   assertThrows(IllegalArgumentException.class,()->service.search("",null,null,BigDecimal.TEN,BigDecimal.ONE,"default"));
   assertTrue(CatalogService.mergeSort(List.of()).isEmpty());
   assertEquals(List.of(2L,3L),service.search("",1L,null,new BigDecimal("10"),new BigDecimal("10"),"price_asc").stream().map(Product::id).toList());
  }
 }
}
