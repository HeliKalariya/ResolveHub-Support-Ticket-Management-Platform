package com.resolvehub.ticket;

import com.resolvehub.exception.ResourceNotFoundException;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TicketService {
    private final TicketRepository repository;
    public TicketService(TicketRepository repository) { this.repository = repository; }

    public List<Ticket> findAll(TicketStatus status, TicketPriority priority, String search) {
        Specification<Ticket> spec = Specification.where(null);
        if (status != null) spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        if (priority != null) spec = spec.and((root, query, cb) -> cb.equal(root.get("priority"), priority));
        if (search != null && !search.isBlank()) {
            String pattern = "%" + search.toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.or(cb.like(cb.lower(root.get("title")), pattern), cb.like(cb.lower(root.get("description")), pattern)));
        }
        return repository.findAll(spec, Sort.by(Sort.Direction.DESC, "createdAt"));
    }
    public Ticket findById(Long id) { return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Ticket " + id + " was not found")); }
    public Ticket create(TicketRequest request) {
        Ticket ticket = new Ticket(); ticket.setTitle(request.title()); ticket.setDescription(request.description()); ticket.setRequesterEmail(request.requesterEmail());
        if (request.priority() != null) ticket.setPriority(request.priority());
        return repository.save(ticket);
    }
    public Ticket update(Long id, TicketUpdateRequest request) {
        Ticket ticket = findById(id);
        if (request.title() != null) ticket.setTitle(request.title()); if (request.description() != null) ticket.setDescription(request.description());
        if (request.priority() != null) ticket.setPriority(request.priority()); if (request.status() != null) ticket.setStatus(request.status()); if (request.assignee() != null) ticket.setAssignee(request.assignee());
        return repository.save(ticket);
    }
    public void delete(Long id) { repository.delete(findById(id)); }
}
