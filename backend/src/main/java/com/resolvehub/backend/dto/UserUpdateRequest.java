package com.resolvehub.backend.dto; import jakarta.validation.constraints.*; public record UserUpdateRequest(@NotBlank @Size(max=100) String name,@NotBlank @Email String email){}
