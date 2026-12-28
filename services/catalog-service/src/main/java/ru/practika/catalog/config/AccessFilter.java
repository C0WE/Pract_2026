package ru.practika.catalog.config;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class AccessFilter extends OncePerRequestFilter {
 @Value("${ADMIN_USER}") private String user;
 @Value("${ADMIN_PASSWORD}") private String password;
 @Value("${INTERNAL_API_KEY}") private String key;
 private boolean equal(String a, String b) {
  return a != null && MessageDigest.isEqual(a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
 }
 @Override protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
  String path = req.getRequestURI();
  boolean admin = path.contains("/admin/");
  boolean internal = path.startsWith("/internal/");
  String basic = "Basic " + Base64.getEncoder().encodeToString((user + ":" + password).getBytes(StandardCharsets.UTF_8));
  if ((admin && !equal(req.getHeader("Authorization"), basic)) || (internal && !equal(req.getHeader("X-Internal-Key"), key))) {
   res.setStatus(401); res.setContentType("application/json;charset=UTF-8");
   res.getWriter().write("{\"message\":\"Требуется авторизация\"}"); return;
  }
  chain.doFilter(req,res);
 }
}
