package ru.practika.catalog.service;
import ru.practika.catalog.model.Product;
import ru.practika.catalog.repository.ProductRepository;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.stereotype.Service;
@Service
public class CatalogService {
 private final ProductRepository repository;
 public CatalogService(ProductRepository repository) { this.repository=repository; }
 public List<Product> search(String q, Long category, Long brand, BigDecimal min, BigDecimal max, String sort) {
  if (min!=null && max!=null && min.compareTo(max)>0) throw new IllegalArgumentException();
  String term=q.toLowerCase(Locale.ROOT).strip();
  List<Product> items=repository.all(false).stream().filter(p->(p.name()+" "+p.brand()).toLowerCase(Locale.ROOT).contains(term))
   .filter(p->category==null || p.categoryId()==category).filter(p->brand==null || p.brandId()==brand)
   .filter(p->min==null || p.price().compareTo(min)>=0).filter(p->max==null || p.price().compareTo(max)<=0).toList();
  if (sort.equals("price_asc") || sort.equals("price_desc")) {
   List<Product> sorted=mergeSort(items);
   if(sort.equals("price_desc")) Collections.reverse(sorted);
   return sorted;
  }
  return items;
 }
 public static List<Product> mergeSort(List<Product> input) {
  if(input.size()<2) return new ArrayList<>(input);
  int mid=input.size()/2; var a=mergeSort(input.subList(0,mid)); var b=mergeSort(input.subList(mid,input.size()));
  List<Product> result=new ArrayList<>(); int i=0,j=0;
  while(i<a.size() && j<b.size()) result.add(a.get(i).price().compareTo(b.get(j).price())<=0?a.get(i++):b.get(j++));
  result.addAll(a.subList(i,a.size())); result.addAll(b.subList(j,b.size())); return result;
 }
}
