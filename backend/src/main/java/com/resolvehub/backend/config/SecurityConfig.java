package com.resolvehub.backend.config;

import com.resolvehub.backend.security.GoogleOAuth2FailureHandler;
import com.resolvehub.backend.security.GoogleOAuth2SuccessHandler;
import com.resolvehub.backend.security.JwtAuthenticationFilter;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.util.matcher.AntPathRequestMatcher;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    private final JwtAuthenticationFilter jwt;
    private final GoogleOAuth2SuccessHandler success;
    private final GoogleOAuth2FailureHandler failure;

    public SecurityConfig(JwtAuthenticationFilter jwt, GoogleOAuth2SuccessHandler success, GoogleOAuth2FailureHandler failure) {
        this.jwt = jwt;
        this.success = success;
        this.failure = failure;
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, ObjectProvider<ClientRegistrationRepository> registrations) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .cors(cors -> {})
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(exceptions -> exceptions.defaultAuthenticationEntryPointFor(
                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                new AntPathRequestMatcher("/api/**")
            ))
            .authorizeHttpRequests(requests -> requests
                .requestMatchers("/api/auth/**", "/oauth2/**", "/login/oauth2/**").permitAll()
                .anyRequest().authenticated())
            .addFilterBefore(jwt, UsernamePasswordAuthenticationFilter.class);

        if (registrations.getIfAvailable() != null) {
            http.oauth2Login(oauth -> oauth.successHandler(success).failureHandler(failure));
        }
        return http.build();
    }
}
