package com.resolvehub.backend.service;

import com.resolvehub.backend.dto.*;
import com.resolvehub.backend.entity.User;
import com.resolvehub.backend.enums.Role;
import com.resolvehub.backend.exception.*;
import com.resolvehub.backend.repository.UserRepository;
import com.resolvehub.backend.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
    private final UserService userService; private final EmailVerificationService verification;

    public AuthService(UserRepository u, PasswordEncoder e, JwtService j, UserService s, EmailVerificationService v) {
        users = u; encoder = e; jwt = j; userService = s; verification = v;
    }

    public RegistrationResponse register(RegisterRequest request) {
        String email = request.email().toLowerCase();
        if (users.existsByEmail(email)) throw new IllegalArgumentException("An account with this email already exists");
        User user = new User();
        user.setName(request.name()); user.setEmail(email); user.setPassword(encoder.encode(request.password()));
        user.setRole(Role.USER); user.setEmailVerified(false);
        users.save(user); verification.send(user);
        return new RegistrationResponse("Account created. Check your email for the 6-digit verification code.");
    }

    public LoginResponse login(LoginRequest request) {
        User user = users.findByEmail(request.email().toLowerCase()).orElseThrow(() -> new UnauthorizedException("Invalid email or password"));
        if (!user.isEnabled()) throw new UnauthorizedException("This account is disabled");
        if (!encoder.matches(request.password(), user.getPassword())) throw new UnauthorizedException("Invalid email or password");
        if (!user.isEmailVerified()) throw new UnauthorizedException("Verify your email before signing in. You can request a new verification code.");
        return new LoginResponse(jwt.generate(user.getEmail()), userService.response(user));
    }

    public void verifyEmail(VerificationCodeRequest request) {
        User user = users.findByEmail(request.email().toLowerCase()).orElseThrow(() -> new ResourceNotFoundException("No account exists with this email"));
        verification.verify(user, request.code());
    }

    public RegistrationResponse resend(String email) {
        User user = users.findByEmail(email.toLowerCase()).orElseThrow(() -> new ResourceNotFoundException("No account exists with this email"));
        if (user.isEmailVerified()) return new RegistrationResponse("This email address is already verified.");
        verification.send(user);
        return new RegistrationResponse("A new verification code has been sent.");
    }
}

