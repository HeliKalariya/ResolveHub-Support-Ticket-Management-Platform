package com.resolvehub.backend.dto; import java.time.Instant; public record CommentResponse(Long id,String message,Instant createdAt,UserResponse author){}
