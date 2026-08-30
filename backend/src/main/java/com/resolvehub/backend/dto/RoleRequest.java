package com.resolvehub.backend.dto; import com.resolvehub.backend.enums.Role; import jakarta.validation.constraints.NotNull; public record RoleRequest(@NotNull Role role){}
