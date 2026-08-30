package com.resolvehub.backend.dto;
import com.resolvehub.backend.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
public record AdminCreateUserRequest(@NotBlank @Size(max=100) String name, @NotBlank @Email String email, @NotBlank @Size(min=8,max=100) String password, @NotNull Role role) { }
