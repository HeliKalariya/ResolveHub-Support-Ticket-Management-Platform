package com.resolvehub.backend.repository;
import com.resolvehub.backend.entity.User;
import com.resolvehub.backend.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface UserRepository extends JpaRepository<User,Long>{ Optional<User> findByEmail(String email); Optional<User> findFirstByRole(Role role); boolean existsByEmail(String email); boolean existsByRole(Role role); List<User> findByRoleAndEnabledTrue(Role role); }
