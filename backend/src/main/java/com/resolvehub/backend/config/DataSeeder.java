package com.resolvehub.backend.config;
import com.resolvehub.backend.entity.User;
import com.resolvehub.backend.enums.Role;
import com.resolvehub.backend.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration public class DataSeeder {
 private static final Logger log=LoggerFactory.getLogger(DataSeeder.class);
 @Bean CommandLineRunner bootstrapAdmin(UserRepository users,PasswordEncoder encoder,@Value("${app.bootstrap.admin.name}") String name,@Value("${app.bootstrap.admin.email}") String email,@Value("${app.bootstrap.admin.password}") String password,@Value("${app.bootstrap.admin.reset-password-on-start:false}") boolean resetPassword){return args->{if(password==null||password.isBlank())throw new IllegalStateException("Set ADMIN_PASSWORD before starting ResolveHub.");var existing=users.findFirstByRole(Role.ADMIN);if(existing.isPresent()){if(resetPassword){User admin=existing.get();admin.setPassword(encoder.encode(password));admin.setEnabled(true);admin.setEmailVerified(true);users.save(admin);log.info("Bootstrap admin password reset and account enabled for {}",admin.getEmail());}return;}User admin=new User();admin.setName(name);admin.setEmail(email);admin.setPassword(encoder.encode(password));admin.setRole(Role.ADMIN);admin.setEmailVerified(true);users.save(admin);log.info("Bootstrap admin account created for {}",admin.getEmail());};}
}

