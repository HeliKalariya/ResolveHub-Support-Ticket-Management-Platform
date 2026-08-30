package com.resolvehub.backend.controller;

import com.resolvehub.backend.dto.*;
import com.resolvehub.backend.exception.UnauthorizedException;
import com.resolvehub.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    private void admin(Authentication authentication) {
        if (service.current(authentication.getName()).getRole().name().equals("ADMIN")) return;
        throw new UnauthorizedException("Admin access required");
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return service.response(service.current(authentication.getName()));
    }

    @PatchMapping("/me/password")
    public ResponseEntity<Void> changeOwnPassword(
        @Valid @RequestBody PasswordChangeRequest request,
        Authentication authentication
    ) {
        service.changeOwnPassword(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }

    @PostMapping
    public ResponseEntity<UserResponse> create(
        @Valid @RequestBody AdminCreateUserRequest request,
        Authentication authentication
    ) {
        admin(authentication);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createByAdmin(request));
    }

    @GetMapping
    public List<UserResponse> all(Authentication authentication) {
        admin(authentication);
        return service.all();
    }

    @GetMapping("/support")
    public List<UserResponse> support(Authentication authentication) {
        admin(authentication);
        return service.supportUsers();
    }

    @GetMapping("/{id}")
    public UserResponse one(@PathVariable Long id, Authentication authentication) {
        admin(authentication);
        return service.response(service.find(id));
    }

    @PutMapping("/{id}")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request, Authentication authentication) {
        admin(authentication);
        return service.update(id, request);
    }

    @PatchMapping("/{id}/role")
    public UserResponse role(@PathVariable Long id, @Valid @RequestBody RoleRequest request, Authentication authentication) {
        admin(authentication);
        return service.role(id, request);
    }

    @PatchMapping("/{id}/status")
    public UserResponse enabled(@PathVariable Long id, @Valid @RequestBody EnabledRequest request, Authentication authentication) {
        admin(authentication);
        return service.enabled(id, request);
    }
}

