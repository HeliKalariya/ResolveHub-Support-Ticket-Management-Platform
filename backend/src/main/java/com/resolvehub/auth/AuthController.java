package com.resolvehub.auth;

import com.resolvehub.user.*;
import java.util.Map;
import org.springframework.http.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
	private final UserRepository users;
	private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

	public AuthController(UserRepository users) {
		this.users = users;
	}

	@PostMapping("/register")
	public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
		if (users.existsByEmail(body.get("email")))
			return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
		User u = new User();
		u.setName(body.get("name"));
		u.setEmail(body.get("email"));
		u.setPassword(encoder.encode(body.get("password")));
		u.setRole(Role.CUSTOMER);
		users.save(u);
		return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("name", u.getName(), "role", u.getRole()));
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
		User u = users.findByEmail(body.get("email")).orElse(null);
		if (u == null || !encoder.matches(body.get("password"), u.getPassword()))
			return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
		return ResponseEntity.ok(Map.of("name", u.getName(), "role", u.getRole()));
	}
}
