package com.resolvehub.backend.dto; import com.resolvehub.backend.enums.TicketStatus; import jakarta.validation.constraints.NotNull; public record StatusRequest(@NotNull TicketStatus status){}
