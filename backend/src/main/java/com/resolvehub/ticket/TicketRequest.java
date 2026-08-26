package com.resolvehub.ticket;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TicketRequest(
    @NotBlank @Size(min = 5, max = 150) String title,
    @NotBlank @Size(min = 10, max = 3000) String description,
    @NotBlank @Email @Size(max = 254) String requesterEmail,
    TicketPriority priority
) { }
