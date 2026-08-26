package com.resolvehub.ticket;

import jakarta.validation.constraints.Size;

public record TicketUpdateRequest(
    @Size(min = 5, max = 150) String title,
    @Size(min = 10, max = 3000) String description,
    TicketPriority priority,
    TicketStatus status,
    @Size(max = 120) String assignee
) { }
