package ru.practika.catalog.exception;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.http.converter.HttpMessageNotReadableException;

@RestControllerAdvice
public class ApiErrors {
 @ExceptionHandler(ResponseStatusException.class)
 ResponseEntity<?> status(ResponseStatusException e) {
  return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", e.getReason() == null ? "Ошибка запроса" : e.getReason()));
 }
 @ExceptionHandler({MethodArgumentNotValidException.class, IllegalArgumentException.class, MethodArgumentTypeMismatchException.class, HttpMessageNotReadableException.class})
 ResponseEntity<?> validation(Exception e) { return ResponseEntity.badRequest().body(Map.of("message","Проверьте данные запроса")); }
 @ExceptionHandler(DataIntegrityViolationException.class)
 ResponseEntity<?> conflict(Exception e) { return ResponseEntity.status(409).body(Map.of("message","Операция противоречит ограничениям данных")); }
}
