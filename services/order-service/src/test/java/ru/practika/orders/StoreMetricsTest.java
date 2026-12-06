package ru.practika.orders;
import ru.practika.orders.service.StoreMetrics;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.*;
import org.springframework.transaction.support.*;
import static org.junit.jupiter.api.Assertions.*;

class StoreMetricsTest {
 @AfterEach void clean() { TransactionSynchronizationManager.clear(); }
 @Test void successIsRecordedOnlyAfterCommit() {
  var registry=new SimpleMeterRegistry();var metrics=new StoreMetrics(registry);
  TransactionSynchronizationManager.setActualTransactionActive(true);TransactionSynchronizationManager.initSynchronization();
  metrics.createdAfterCommit();metrics.transitionAfterCommit("CANCELLED");
  assertEquals(0,registry.get("shop.orders.placed").counter().count());
  for(var sync:TransactionSynchronizationManager.getSynchronizations())sync.afterCommit();
  assertEquals(1,registry.get("shop.orders.placed").counter().count());
  assertEquals(1,registry.get("shop.order.transitions").tag("status","CANCELLED").counter().count());
 }
 @Test void rollbackDoesNotRecordSuccess() {
  var registry=new SimpleMeterRegistry();var metrics=new StoreMetrics(registry);
  TransactionSynchronizationManager.setActualTransactionActive(true);TransactionSynchronizationManager.initSynchronization();
  metrics.createdAfterCommit();
  for(var sync:TransactionSynchronizationManager.getSynchronizations())sync.afterCompletion(TransactionSynchronization.STATUS_ROLLED_BACK);
  assertEquals(0,registry.get("shop.orders.placed").counter().count());
  metrics.rejected(409);metrics.rejected(503);
  assertEquals(1,registry.get("shop.checkout.rejected").tag("reason","conflict").counter().count());
  assertEquals(1,registry.get("shop.checkout.rejected").tag("reason","catalog_unavailable").counter().count());
 }
}
