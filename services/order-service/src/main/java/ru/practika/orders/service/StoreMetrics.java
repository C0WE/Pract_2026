package ru.practika.orders.service;

import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/** Operational counters, not a replacement for order history in PostgreSQL. */
@Component
public class StoreMetrics {
 private final Counter created;
 private final Map<String,Counter> rejected;
 private final Map<String,Counter> transitions;
 public StoreMetrics(MeterRegistry registry) {
  created=registry.counter("shop.orders.placed");
  rejected=Set.of("conflict","catalog_unavailable","other").stream().collect(Collectors.toMap(s->s,s->registry.counter("shop.checkout.rejected","reason",s)));
  transitions=Set.of("PROCESSING","CANCELLED","SHIPPED","COMPLETED").stream().collect(Collectors.toMap(s->s,s->registry.counter("shop.order.transitions","status",s)));
 }
 public void createdAfterCommit() { afterCommit(created); }
 public void transitionAfterCommit(String status) { afterCommit(transitions.get(status)); }
 public void rejected(int status) { rejected.get(status==409?"conflict":status==503?"catalog_unavailable":"other").increment(); }
 private void afterCommit(Counter counter) {
  if(!TransactionSynchronizationManager.isActualTransactionActive() || !TransactionSynchronizationManager.isSynchronizationActive()) throw new IllegalStateException("Metrics require an active transaction");
  TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
   @Override public void afterCommit() { counter.increment(); }
  });
 }
}
