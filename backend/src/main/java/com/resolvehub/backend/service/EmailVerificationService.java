package com.resolvehub.backend.service;

import com.resolvehub.backend.entity.*;
import com.resolvehub.backend.exception.ResourceNotFoundException;
import com.resolvehub.backend.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.*;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.security.SecureRandom;

@Service
public class EmailVerificationService {
    private final EmailVerificationTokenRepository tokens;
    private final UserRepository users;
    private final JavaMailSender mail;
    private final String fromAddress;
    private final long minutes;
    private final SecureRandom random = new SecureRandom();

    public EmailVerificationService(EmailVerificationTokenRepository t, UserRepository u, JavaMailSender m,
        @Value("${spring.mail.username}") String from,
        @Value("${app.verification.expiration-minutes:30}") long x) {
        tokens = t; users = u; mail = m; fromAddress = from; minutes = x;
    }

    @Transactional
    public void send(User user) {
        tokens.deleteByUserId(user.getId());
        EmailVerificationToken token = new EmailVerificationToken();
        token.setUser(user);
        token.setToken(String.format("%06d", random.nextInt(1_000_000)));
        token.setExpiresAt(Instant.now().plusSeconds(minutes * 60));
        tokens.save(token);

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromAddress);
        message.setTo(user.getEmail());
        message.setSubject("Your ResolveHub verification code");
        message.setText("Welcome to ResolveHub. Enter this verification code in the app:\n\n"
            + token.getToken() + "\n\nThis code expires in " + minutes + " minutes.");
        mail.send(message);
    }

    @Transactional
    public void verify(User user, String code) {
        EmailVerificationToken token = tokens.findByUserIdAndToken(user.getId(), code)
            .orElseThrow(() -> new ResourceNotFoundException("Verification code is invalid"));

        if (token.getExpiresAt().isBefore(Instant.now())) {
            tokens.delete(token);
            throw new IllegalArgumentException("This verification code has expired. Request a new one.");
        }

        user.setEmailVerified(true);
        users.save(user);
        tokens.delete(token);
    }
}

