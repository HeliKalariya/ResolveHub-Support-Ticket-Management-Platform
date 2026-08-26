package com.resolvehub.ticket;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "tickets")
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 150)
    private String title;
    @Column(nullable = false, length = 3000)
    private String description;
    @Column(nullable = false, length = 254)
    private String requesterEmail;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private TicketStatus status = TicketStatus.OPEN;
    @Enumerated(EnumType.STRING) @Column(nullable = false)
    private TicketPriority priority = TicketPriority.MEDIUM;
    @Column(length = 120)
    private String assignee;
    @Column(nullable = false, updatable = false)
    private Instant createdAt;
    @Column(nullable = false)
    private Instant updatedAt;

    @PrePersist void onCreate() { createdAt = Instant.now(); updatedAt = createdAt; }
    @PreUpdate void onUpdate() { updatedAt = Instant.now(); }
    public Long getId() { return id; } public String getTitle() { return title; } public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; } public void setDescription(String description) { this.description = description; }
    public String getRequesterEmail() { return requesterEmail; } public void setRequesterEmail(String requesterEmail) { this.requesterEmail = requesterEmail; }
    public TicketStatus getStatus() { return status; } public void setStatus(TicketStatus status) { this.status = status; }
    public TicketPriority getPriority() { return priority; } public void setPriority(TicketPriority priority) { this.priority = priority; }
    public String getAssignee() { return assignee; } public void setAssignee(String assignee) { this.assignee = assignee; }
    public Instant getCreatedAt() { return createdAt; } public Instant getUpdatedAt() { return updatedAt; }
}
