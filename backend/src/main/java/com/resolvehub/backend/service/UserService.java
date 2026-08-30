package com.resolvehub.backend.service;

import com.resolvehub.backend.dto.*;
import com.resolvehub.backend.entity.User;
import com.resolvehub.backend.enums.Role;
import com.resolvehub.backend.exception.ResourceNotFoundException;
import com.resolvehub.backend.exception.UnauthorizedException;
import com.resolvehub.backend.repository.TicketRepository;
import com.resolvehub.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class UserService {
    private final UserRepository users;
    private final TicketRepository tickets;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository users, TicketRepository tickets, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.tickets = tickets;
        this.passwordEncoder = passwordEncoder;
    }

    public User current(String email) {
        return users.findByEmail(email).orElseThrow(() -> new ResourceNotFoundException("Current user not found"));
    }

    public User find(Long id) {
        return users.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse response(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(), user.getRole(), user.isEnabled(), user.getCreatedAt(), tickets.findByCreatedByIdOrderByUpdatedAtDesc(user.getId()).size());
    }

    public List<UserResponse> all() {
        return users.findAll().stream().map(this::response).toList();
    }

    public UserResponse createByAdmin(AdminCreateUserRequest request) {
        if (request.role() != Role.USER && request.role() != Role.SUPPORT) {
            throw new IllegalArgumentException("Admin invitations can only create USER or SUPPORT accounts");
        }
        String email = request.email().toLowerCase();
        if (users.existsByEmail(email)) throw new IllegalArgumentException("An account with this email already exists");

        User user = new User();
        user.setName(request.name());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        return response(users.save(user));
    }

    public void changeOwnPassword(String email, PasswordChangeRequest request) {
        User user = current(email);
        if (user.getRole() == Role.ADMIN) {
            throw new UnauthorizedException("Administrator password changes are not available from this page");
        }
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new UnauthorizedException("Your current password is incorrect");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Choose a password different from your current password");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        users.save(user);
    }

    public UserResponse update(Long id, UserUpdateRequest request) {
        User user = find(id);
        if (!user.getEmail().equalsIgnoreCase(request.email()) && users.existsByEmail(request.email().toLowerCase())) {
            throw new IllegalArgumentException("Email already in use");
        }
        user.setName(request.name());
        user.setEmail(request.email());
        return response(users.save(user));
    }

    public UserResponse role(Long id, RoleRequest request) {
        User user = find(id);
        if (user.getRole() == Role.ADMIN || request.role() == Role.ADMIN) {
            throw new IllegalArgumentException("The single bootstrap administrator role cannot be changed or assigned");
        }
        user.setRole(request.role());
        return response(users.save(user));
    }

    public UserResponse enabled(Long id, EnabledRequest request) {
        User user = find(id);
        if (user.getRole() == Role.ADMIN && !request.enabled()) {
            throw new IllegalArgumentException("The bootstrap administrator cannot be disabled");
        }
        user.setEnabled(request.enabled());
        return response(users.save(user));
    }

    public List<UserResponse> supportUsers() {
        return users.findByRoleAndEnabledTrue(Role.SUPPORT).stream().map(this::response).toList();
    }
}


