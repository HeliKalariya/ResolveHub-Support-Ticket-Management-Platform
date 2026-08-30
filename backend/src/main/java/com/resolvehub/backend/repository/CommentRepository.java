package com.resolvehub.backend.repository; import com.resolvehub.backend.entity.Comment; import org.springframework.data.jpa.repository.JpaRepository; import java.util.*;
public interface CommentRepository extends JpaRepository<Comment,Long>{ List<Comment> findByTicketIdOrderByCreatedAtAsc(Long ticketId); }
