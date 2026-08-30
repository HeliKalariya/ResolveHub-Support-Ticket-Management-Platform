package com.resolvehub.backend.entity;
import jakarta.persistence.*; import java.time.Instant;
@Entity @Table(name="email_verification_tokens") public class EmailVerificationToken {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; @Column(nullable=false,unique=true,length=100) private String token; @Column(nullable=false) private Instant expiresAt; @OneToOne(optional=false,fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false,unique=true) private User user;
 public Long getId(){return id;} public String getToken(){return token;} public void setToken(String v){token=v;} public Instant getExpiresAt(){return expiresAt;} public void setExpiresAt(Instant v){expiresAt=v;} public User getUser(){return user;} public void setUser(User v){user=v;}
}
