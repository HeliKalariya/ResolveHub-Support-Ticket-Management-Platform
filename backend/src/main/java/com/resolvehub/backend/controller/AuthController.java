package com.resolvehub.backend.controller;

import com.resolvehub.backend.dto.*;
import com.resolvehub.backend.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.validation.annotation.Validated;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@Validated
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    public AuthController(AuthService a) { auth = a; }

    @PostMapping("/register")
    public ResponseEntity<RegistrationResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(auth.register(request));
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) { return auth.login(request); }

    @PostMapping("/verify-email")
    public RegistrationResponse verify(@Valid @RequestBody VerificationCodeRequest request) {
        auth.verifyEmail(request);
        return new RegistrationResponse("Email verified. You can now sign in.");
    }

    @PostMapping("/resend-verification")
    public RegistrationResponse resend(@RequestParam @NotBlank @Email String email) { return auth.resend(email); }
}


